# Product Requirements Document (PRD): KonekQR

**Document Version:** 1.0  
**Status:** Ready for Development  
**Product Name:** KonekQR — Custom QR Code Studio  
**Platform:** Web Application (Vercel Serverless + Python FastAPI)  

---

## 1. Product Overview

### 1.1 Problem Statement
Most free online QR code generators are cluttered with intrusive ads, lock basic customization (colors, logo overlays, SVG exports) behind paywalls, require user accounts, or silently route scans through third-party tracking redirects that expire later.

### 1.2 Vision & Solution
KonekQR is a fast, open-source, privacy-first web utility that generates static, scannable QR codes entirely in memory (`io.BytesIO`). Zero database, zero tracking, zero ads, and instant downloads in high-resolution PNG or vector SVG.

### 1.3 Goals & Success Metrics
- **Performance:** End-to-end generation latency under 800ms on Vercel Serverless (warm start).
- **Reliability:** Generated QR codes with logo overlays maintain a minimum scan success rate of 99% across iOS Camera and Android Google Lens (enforced via Error Correction Level `H`).
- **Simplicity:** Users can generate and download their first QR code in under 15 seconds without creating an account.
- **Portfolio Value:** Clean modular FastAPI backend, interactive Swagger docs (`/docs`), and a distinct, non-generic UI.

---

## 2. Target Users
1. **Small Business Owners / UMKMs:** Need clean WhatsApp order links, Wi-Fi table cards, or brand-colored QR codes with their logo.
2. **Event Organizers / Students:** Need quick static links for forms, tickets, or campus wifi sharing.
3. **Privacy-Conscious Users & Developers:** Want direct static QR codes (no redirect tracking) and a clean REST API endpoint they can inspect or self-host.

---

## 3. Core Functional Requirements (MVP)

### FR-1: Multi-Mode Payload Generator
Users can switch between three input modes:
- **URL / Plain Text:** Accepts any valid URL or arbitrary text string (max 2,000 characters).
- **Wi-Fi Credentials:** Accepts `SSID` (required), `Password` (optional for `nopass`), and `Encryption` (`WPA`, `WEP`, `nopass`). Encodes using standard `WIFI:T:<enc>;S:<ssid>;P:<pass>;;` format.
- **WhatsApp Direct Link:** Accepts phone number (auto-strips spaces/dashes/leading `+`, converts leading `0` to `62` option or uses user country code) and optional pre-filled message. Encodes into `https://wa.me/<number>?text=<url_encoded_msg>`.

### FR-2: Visual Customization
- **Colors:** Custom Foreground (`fg_color`) and Background (`bg_color`) hex codes with a built-in color picker + manual hex input.
- **Contrast Guardrail:** Frontend displays a non-blocking warning if foreground/background contrast ratio is too low (e.g., light yellow on white), preventing unreadable QR codes.
- **Logo Overlay (Optional):** Users can upload a `.png`, `.jpg`, or `.webp` file (max 2 MB). The backend automatically:
  - Resizes the logo to 20–22% of the QR code width.
  - Adds a clean solid background padding matching `bg_color` around the logo.
  - Forces Error Correction Level to `H` (30% redundancy) whenever a logo is attached.

### FR-3: Export & Output
- **PNG Export:** High-resolution raster image (minimum 1024x1024 px or configurable box size) suitable for print and social media.
- **SVG Export:** Scalable vector graphic for CorelDRAW, Illustrator, or large banner printing. (Note: if a raster logo is uploaded, SVG export gracefully warns the user or embeds base64 cleanly / falls back to PNG-only mode for logos).
- **Instant Preview:** Real-time or debounced preview panel showing the generated QR code directly in the browser before downloading.

### FR-4: Validation & Error Handling
- Reject unsupported logo file types with `400 Bad Request` and clear JSON detail.
- Reject empty required fields (`content` or `ssid`).
- Display friendly inline error states in the UI without losing user input.

---

## 4. Non-Functional Requirements
- **Stateless & Privacy-First:** No files saved to disk. All uploads and image buffers live strictly in RAM (`io.BytesIO`) and are discarded immediately after the HTTP response.
- **Bundle Size:** Keep `requirements.txt` lightweight (well below Vercel's 250 MB unzipped serverless limit).
- **CORS & Security:** Properly sanitize uploaded images using Pillow (`Image.open().convert("RGBA")`) to prevent malformed payload execution. Enforce file size limits on both client and server.
- **Responsive Design:** Fully usable on desktop (split-screen workspace: controls left, live preview right) and mobile (stacked layout).

---

## 5. Out of Scope (v1.0)
- Dynamic QR codes with scan analytics (requires a database).
- User authentication or saved QR history (may be added later via browser `localStorage` only).
- Bulk CSV-to-ZIP QR generation (candidate for v1.1).

---

## 6. Technical Architecture

| Layer | Technology |
| --- | --- |
| Backend Framework | FastAPI (Python 3.11+) |
| QR Engine | `qrcode[pil]` |
| Image Processing | `Pillow` |
| Multipart Upload | `python-multipart` |
| Frontend | Static HTML5, CSS, Vanilla JS (served via `public/`) |
| Deployment | Vercel Serverless Functions (`vercel.json` rewrites) |

---

## 7. Acceptance Criteria
- [ ] All 3 modes (`url`, `wifi`, `whatsapp`) produce valid, scannable QR codes.
- [ ] Custom hex colors apply accurately to both PNG and SVG outputs.
- [ ] Uploading a logo automatically centers it with padding and keeps the QR scannable on real mobile cameras.
- [ ] App runs locally via `uvicorn api.index:app --reload` with zero configuration.
- [ ] Deployed successfully on Vercel with zero environment variables and working `/docs`.