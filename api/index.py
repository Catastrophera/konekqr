import base64
import io
import math
import re
from pathlib import Path
from typing import Literal, Optional
from urllib.parse import quote

import qrcode
import qrcode.constants
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, StreamingResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image, ImageOps, UnidentifiedImageError

MAX_CONTENT_LENGTH = 2000
MAX_LOGO_BYTES = 2 * 1024 * 1024  # 2 MB
ALLOWED_LOGO_FORMATS = {"PNG", "JPEG", "WEBP"}
HEX_COLOR_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")

ERROR_CORRECTION_MAP = {
    "L": qrcode.constants.ERROR_CORRECT_L,
    "M": qrcode.constants.ERROR_CORRECT_M,
    "Q": qrcode.constants.ERROR_CORRECT_Q,
    "H": qrcode.constants.ERROR_CORRECT_H,
}

app = FastAPI(
    title="KonekQR API",
    description=(
        "Stateless, in-memory QR code generator supporting URL/Text, Wi-Fi, and "
        "WhatsApp payloads with custom colors, logo overlays, and PNG/SVG export."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


def _validate_hex_color(value: str, field_name: str) -> str:
    cleaned = value.strip()
    if not HEX_COLOR_RE.match(cleaned):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid {field_name}: '{value}'. Expected 6-digit hex color like #18181B.",
        )
    return cleaned.upper()


def _escape_wifi_field(value: str) -> str:
    # Escape special characters per ZXing Wi-Fi QR specification.
    for ch in ("\\", ";", ",", '"', ":"):
        value = value.replace(ch, f"\\{ch}")
    return value


def _build_payload(
    mode: Literal["url", "wifi", "whatsapp"],
    content: str,
    ssid: str,
    password: str,
    encryption: Literal["WPA", "WEP", "nopass"],
    phone: str,
    message: str,
    convert_local_id: bool,
) -> str:
    if mode == "url":
        text = content.strip()
        if not text:
            raise HTTPException(status_code=400, detail="Content is required for URL / Plain Text mode.")
        if len(text) > MAX_CONTENT_LENGTH:
            raise HTTPException(
                status_code=400,
                detail=f"Content exceeds maximum length of {MAX_CONTENT_LENGTH} characters.",
            )
        return text

    if mode == "wifi":
        clean_ssid = ssid.strip()
        if not clean_ssid:
            raise HTTPException(status_code=400, detail="Network SSID is required for Wi-Fi mode.")
        if len(clean_ssid) > 128:
            raise HTTPException(status_code=400, detail="Network SSID is too long (max 128 characters).")
        escaped_ssid = _escape_wifi_field(clean_ssid)
        if encryption == "nopass":
            return f"WIFI:T:nopass;S:{escaped_ssid};P:;;"
        escaped_pass = _escape_wifi_field(password)
        return f"WIFI:T:{encryption};S:{escaped_ssid};P:{escaped_pass};;"

    if mode == "whatsapp":
        digits = re.sub(r"[\s\-\(\)\.+]", "", phone.strip())
        if not digits:
            raise HTTPException(status_code=400, detail="Phone number is required for WhatsApp mode.")
        if not digits.isdigit():
            raise HTTPException(
                status_code=400,
                detail="Phone number must contain only digits, spaces, dashes, or a leading +.",
            )
        if convert_local_id and digits.startswith("0"):
            digits = "62" + digits[1:]
        if len(digits) < 7 or len(digits) > 15:
            raise HTTPException(
                status_code=400,
                detail="Phone number must be between 7 and 15 digits after formatting.",
            )
        wa_url = f"https://wa.me/{digits}"
        clean_msg = message.strip()
        if clean_msg:
            if len(clean_msg) > 1000:
                raise HTTPException(status_code=400, detail="WhatsApp message exceeds 1000 characters.")
            wa_url = f"{wa_url}?text={quote(clean_msg)}"
        return wa_url

    raise HTTPException(status_code=400, detail=f"Unsupported mode: {mode}")


def _sanitize_logo(raw_bytes: bytes) -> Image.Image:
    if len(raw_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded logo file is empty.")
    if len(raw_bytes) > MAX_LOGO_BYTES:
        raise HTTPException(status_code=400, detail="Logo file exceeds the 2 MB size limit.")
    try:
        with Image.open(io.BytesIO(raw_bytes)) as opened:
            if opened.format not in ALLOWED_LOGO_FORMATS:
                raise HTTPException(
                    status_code=400,
                    detail="Unsupported logo format. Allowed formats: PNG, JPG, WEBP.",
                )
            sanitized = ImageOps.exif_transpose(opened).convert("RGBA")
            sanitized.load()
            return sanitized
    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(status_code=400, detail="Invalid or corrupted image file.") from exc


def _prepare_padded_logo(logo: Image.Image, target_box_px: int, bg_color: str) -> Image.Image:
    pad = max(6, int(target_box_px * 0.10))
    inner_max = max(16, target_box_px - 2 * pad)
    resized = logo.copy()
    resized.thumbnail((inner_max, inner_max), Image.Resampling.LANCZOS)

    canvas_w = resized.width + 2 * pad
    canvas_h = resized.height + 2 * pad
    side = max(canvas_w, canvas_h)
    plate = Image.new("RGBA", (side, side), bg_color)
    offset_x = (side - resized.width) // 2
    offset_y = (side - resized.height) // 2
    plate.paste(resized, (offset_x, offset_y), resized)
    return plate


def _render_png(
    qr: qrcode.QRCode,
    fg_color: str,
    bg_color: str,
    logo: Optional[Image.Image],
) -> bytes:
    img = qr.make_image(fill_color=fg_color, back_color=bg_color).convert("RGBA")
    if logo is not None:
        target_logo_box = int(img.width * 0.21)
        padded_logo = _prepare_padded_logo(logo, target_logo_box, bg_color)
        pos_x = (img.width - padded_logo.width) // 2
        pos_y = (img.height - padded_logo.height) // 2
        img.paste(padded_logo, (pos_x, pos_y), padded_logo)

    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def _render_svg(
    qr: qrcode.QRCode,
    fg_color: str,
    bg_color: str,
    logo: Optional[Image.Image],
) -> str:
    matrix = qr.get_matrix()
    size = len(matrix)
    path_parts = []
    for r_idx, row in enumerate(matrix):
        for c_idx, cell in enumerate(row):
            if cell:
                path_parts.append(f"M{c_idx},{r_idx}h1v1h-1z")
    path_data = "".join(path_parts)

    logo_element = ""
    if logo is not None:
        # Embed sanitized, padded logo as base64 PNG at ~21% of the SVG viewBox.
        padded_logo = _prepare_padded_logo(logo, 256, bg_color)
        png_buf = io.BytesIO()
        padded_logo.save(png_buf, format="PNG", optimize=True)
        b64 = base64.b64encode(png_buf.getvalue()).decode("ascii")
        logo_modules = size * 0.21
        logo_pos = (size - logo_modules) / 2
        logo_element = (
            f'<image x="{logo_pos:.3f}" y="{logo_pos:.3f}" '
            f'width="{logo_modules:.3f}" height="{logo_modules:.3f}" '
            f'href="data:image/png;base64,{b64}" />'
        )

    return (
        f'<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" '
        f'width="1024" height="1024" shape-rendering="crispEdges">\n'
        f'  <rect width="{size}" height="{size}" fill="{bg_color}" />\n'
        f'  <path d="{path_data}" fill="{fg_color}" />\n'
        f'  {logo_element}\n'
        f'</svg>\n'
    )


@app.get("/api/health", tags=["System"])
async def health_check():
    """Health check endpoint confirming the stateless API is running."""
    return {"status": "ok", "service": "KonekQR"}


@app.post("/api/generate", tags=["QR Generator"])
async def generate_qr(
    mode: Literal["url", "wifi", "whatsapp"] = Form("url"),
    content: str = Form(""),
    ssid: str = Form(""),
    password: str = Form(""),
    encryption: Literal["WPA", "WEP", "nopass"] = Form("WPA"),
    phone: str = Form(""),
    message: str = Form(""),
    convert_local_id: bool = Form(True),
    fg_color: str = Form("#18181B"),
    bg_color: str = Form("#FFFFFF"),
    error_correction: Literal["L", "M", "Q", "H"] = Form("M"),
    box_size: int = Form(0),
    output_format: Literal["png", "svg"] = Form("png"),
    download: bool = Form(True),
    logo: Optional[UploadFile] = File(None),
):
    """
    Generate a scannable QR code strictly in memory (PNG or SVG).
    Automatically enforces Error Correction Level H when a logo is attached.
    """
    fg_hex = _validate_hex_color(fg_color, "fg_color")
    bg_hex = _validate_hex_color(bg_color, "bg_color")
    payload = _build_payload(
        mode=mode,
        content=content,
        ssid=ssid,
        password=password,
        encryption=encryption,
        phone=phone,
        message=message,
        convert_local_id=convert_local_id,
    )

    sanitized_logo: Optional[Image.Image] = None
    effective_ec = error_correction
    if logo is not None and logo.filename:
        raw_logo = await logo.read()
        sanitized_logo = _sanitize_logo(raw_logo)
        effective_ec = "H"

    if box_size < 0 or box_size > 60:
        raise HTTPException(
            status_code=400,
            detail="box_size must be 0 (auto >= 1024px) or between 1 and 60.",
        )

    qr = qrcode.QRCode(
        version=None,
        error_correction=ERROR_CORRECTION_MAP[effective_ec],
        box_size=10,
        border=4,
    )
    qr.add_data(payload)
    qr.make(fit=True)

    if box_size == 0:
        module_count = len(qr.get_matrix())
        qr.box_size = max(16, math.ceil(1024 / module_count))
    else:
        qr.box_size = max(4, box_size)

    disposition = "attachment" if download else "inline"
    headers = {
        "X-KonekQR-EC": effective_ec,
        "X-KonekQR-Mode": mode,
        "Cache-Control": "no-store",
    }

    if output_format == "svg":
        svg_text = _render_svg(qr, fg_hex, bg_hex, sanitized_logo)
        headers["Content-Disposition"] = f'{disposition}; filename="konekqr-{mode}.svg"'
        return Response(content=svg_text, media_type="image/svg+xml", headers=headers)

    png_bytes = _render_png(qr, fg_hex, bg_hex, sanitized_logo)
    headers["Content-Disposition"] = f'{disposition}; filename="konekqr-{mode}.png"'
    return StreamingResponse(io.BytesIO(png_bytes), media_type="image/png", headers=headers)


# Serve static frontend locally when running `uvicorn api.index:app --reload`.
PUBLIC_DIR = Path(__file__).resolve().parent.parent / "public"
if PUBLIC_DIR.is_dir():
    app.mount("/", StaticFiles(directory=str(PUBLIC_DIR), html=True), name="public")
