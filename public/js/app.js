(() => {
  "use strict";

  const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
  const MAX_LOGO_BYTES = 2 * 1024 * 1024;
  const LANG_STORAGE_KEY = "konekqr_lang";
  const INTRO_STORAGE_KEY = "konekqr_intro_seen";

  const I18N = {
    en: {
      docTitle: "KonekQR: Custom QR Code Studio",
      brandSubtitle: "In-Memory QR Studio",
      navDocs: "API Docs",
      btnReset: "Reset",
      blockMode: "01 / Payload Mode",
      tabUrl: "URL / Text",
      tabWifi: "Wi-Fi",
      tabWhatsapp: "WhatsApp",
      labelContent: "URL or Plain Text",
      placeholderContent: "https://example.com",
      labelSsid: "Network Name (SSID)",
      placeholderSsid: "Studio_Guest_5G",
      labelEncryption: "Encryption",
      optNoPass: "None (Open)",
      labelWifiPass: "Password",
      placeholderWifiPass: "network-password",
      labelPhone: "Phone Number",
      placeholderPhone: "0812-3456-7890 or +6281234567890",
      labelConvertId: "Convert leading <code>0</code> to <code>62</code> (Indonesia)",
      labelWaMessage: "Pre-filled Message (Optional)",
      placeholderWaMessage: "Hello, I would like to place an order.",
      blockColors: "02 / Color & Contrast",
      btnSwapColors: "Swap Colors",
      labelFg: "Foreground",
      labelBg: "Background",
      labelContrast: "Contrast Ratio:",
      contrastWarning: "Low contrast may prevent mobile cameras from scanning.",
      invalidHex: "Invalid hex",
      blockEcLogo: "03 / Redundancy & Logo",
      labelEc: "Error Correction",
      ecLocked: "Locked to H (Logo active)",
      labelLogo: "Center Logo (Optional, PNG/JPG/WEBP, max 2 MB)",
      btnRemoveLogo: "Remove",
      noLogo: "No logo attached.",
      blockOutput: "04 / Output Stage",
      statusReady: "Ready",
      statusWaiting: "Waiting for input",
      statusLoading: "Generating...",
      statusError: "Error",
      emptyTitle: "No Payload",
      emptyDesc: "Enter a URL, Wi-Fi SSID, or WhatsApp number on the left to generate a preview.",
      loadingTitle: "Rendering Matrix",
      loadingDesc: "Generating in-memory QR output...",
      errorTitle: "Generation Error",
      errorDefault: "Unable to generate QR code.",
      errorInvalidHex: "Enter valid 6-digit hex colors (for example #18181B).",
      errorLogoSize: "Logo file exceeds the 2 MB limit.",
      errorNetwork: "Network error while generating QR code.",
      errorDownloadNetwork: "Network error while downloading file.",
      labelPayload: "Encoded Payload",
      emptyPayload: "(empty)",
      btnCopy: "Copy Payload",
      btnCopied: "Copied",
      btnCopyFailed: "Copy failed",
      optSvg: "SVG Vector",
      btnDownloadPng: "Download PNG",
      btnDownloadSvg: "Download SVG",
      btnPreparing: "Preparing...",
      svgLogoNote: "Note: SVG export embeds your uploaded raster logo as base64. Use PNG for pure raster print.",
      footerNote: "Stateless in-memory generation (io.BytesIO). Zero database, zero tracking.",
      footerDocs: "OpenAPI / Swagger",
      btnGuide: "Guide",
      introEyebrow: "00 / Quick Start",
      introTitle: "Welcome to KonekQR",
      introSummary: "KonekQR is a stateless QR code studio. Every QR code is generated directly in memory with zero database, zero tracking redirects, and zero ads.",
      introHowTitle: "How to Use",
      introStep1: "<strong>Choose a mode:</strong> Encode a URL or plain text, Wi-Fi credentials, or a pre-filled WhatsApp link.",
      introStep2: "<strong>Customize safely:</strong> Pick foreground and background hex colors (checked for camera contrast) and optionally upload a center logo.",
      introStep3: "<strong>Verify and export:</strong> Inspect the live preview and encoded payload on the right, then download as 1024px+ PNG or vector SVG.",
      introCloseLabel: "Close guide",
      introStartBtn: "Start Creating",
    },
    id: {
      docTitle: "KonekQR: Studio Kode QR Kustom",
      brandSubtitle: "Studio QR Dalam Memori",
      navDocs: "Dokumen API",
      btnReset: "Atur Ulang",
      blockMode: "01 / Mode Payload",
      tabUrl: "URL / Teks",
      tabWifi: "Wi-Fi",
      tabWhatsapp: "WhatsApp",
      labelContent: "URL atau Teks Biasa",
      placeholderContent: "https://contoh.id",
      labelSsid: "Nama Jaringan (SSID)",
      placeholderSsid: "WiFi_Tamu_5G",
      labelEncryption: "Enkripsi",
      optNoPass: "Tanpa Sandi (Terbuka)",
      labelWifiPass: "Kata Sandi",
      placeholderWifiPass: "kata-sandi-wifi",
      labelPhone: "Nomor Telepon",
      placeholderPhone: "0812-3456-7890 atau +6281234567890",
      labelConvertId: "Ubah awalan <code>0</code> menjadi <code>62</code> (Indonesia)",
      labelWaMessage: "Pesan Awal (Opsional)",
      placeholderWaMessage: "Halo, saya ingin memesan produk ini.",
      blockColors: "02 / Warna & Kontras",
      btnSwapColors: "Tukar Warna",
      labelFg: "Warna Depan",
      labelBg: "Latar Belakang",
      labelContrast: "Rasio Kontras:",
      contrastWarning: "Kontras rendah dapat menyulitkan kamera ponsel memindai QR.",
      invalidHex: "Hex tidak valid",
      blockEcLogo: "03 / Koreksi Galat & Logo",
      labelEc: "Tingkat Koreksi Galat",
      ecLocked: "Terkunci ke H (Logo aktif)",
      labelLogo: "Logo Tengah (Opsional, PNG/JPG/WEBP, maks 2 MB)",
      btnRemoveLogo: "Hapus",
      noLogo: "Belum ada logo.",
      blockOutput: "04 / Tahap Keluaran",
      statusReady: "Siap",
      statusWaiting: "Menunggu masukan",
      statusLoading: "Membuat QR...",
      statusError: "Galat",
      emptyTitle: "Belum Ada Payload",
      emptyDesc: "Masukkan URL, SSID Wi-Fi, atau nomor WhatsApp di sebelah kiri untuk melihat pratinjau.",
      loadingTitle: "Merender Matriks",
      loadingDesc: "Membuat keluaran QR langsung di memori...",
      errorTitle: "Galat Pembuatan QR",
      errorDefault: "Gagal membuat kode QR.",
      errorInvalidHex: "Masukkan kode warna hex 6 digit yang valid (contoh #18181B).",
      errorLogoSize: "Ukuran file logo melebihi batas 2 MB.",
      errorNetwork: "Terjadi kesalahan jaringan saat membuat kode QR.",
      errorDownloadNetwork: "Terjadi kesalahan jaringan saat mengunduh file.",
      labelPayload: "Payload Terkode",
      emptyPayload: "(kosong)",
      btnCopy: "Salin Payload",
      btnCopied: "Tersalin",
      btnCopyFailed: "Gagal menyalin",
      optSvg: "Vektor SVG",
      btnDownloadPng: "Unduh PNG",
      btnDownloadSvg: "Unduh SVG",
      btnPreparing: "Menyiapkan...",
      svgLogoNote: "Catatan: Ekspor SVG menyematkan logo raster sebagai base64. Gunakan PNG untuk cetak raster murni.",
      footerNote: "Pembuatan stateless di memori (io.BytesIO). Tanpa database, tanpa pelacakan.",
      footerDocs: "OpenAPI / Swagger",
      btnGuide: "Panduan",
      introEyebrow: "00 / Panduan Singkat",
      introTitle: "Selamat Datang di KonekQR",
      introSummary: "KonekQR adalah studio kode QR stateless. Setiap kode QR dibuat langsung di memori tanpa database, tanpa tautan pelacakan, dan tanpa iklan.",
      introHowTitle: "Cara Menggunakan",
      introStep1: "<strong>Pilih mode:</strong> Buat QR untuk URL atau teks biasa, kredensial Wi-Fi, atau tautan WhatsApp dengan pesan otomatis.",
      introStep2: "<strong>Kustomisasi aman:</strong> Atur warna hex depan dan latar (dengan pengecekan kontras kamera) serta unggah logo tengah secara opsional.",
      introStep3: "<strong>Periksa dan unduh:</strong> Cek pratinjau langsung dan payload di sebelah kanan, lalu unduh sebagai PNG 1024px+ atau vektor SVG.",
      introCloseLabel: "Tutup panduan",
      introStartBtn: "Mulai Membuat",
    },
  };

  const state = {
    lang: "en",
    mode: "url",
    stageKind: "ready",
    objectUrl: null,
    debounceTimer: null,
    activeController: null,
    hasValidPreview: false,
  };

  // Elements
  const langEnBtn = document.getElementById("lang-en");
  const langIdBtn = document.getElementById("lang-id");
  const tabs = Array.from(document.querySelectorAll(".mode-tab"));
  const panels = {
    url: document.getElementById("panel-url"),
    wifi: document.getElementById("panel-wifi"),
    whatsapp: document.getElementById("panel-whatsapp"),
  };

  const inputContent = document.getElementById("input-content");
  const charCount = document.getElementById("char-count");
  const inputSsid = document.getElementById("input-ssid");
  const inputEncryption = document.getElementById("input-encryption");
  const inputWifiPass = document.getElementById("input-wifi-pass");
  const inputPhone = document.getElementById("input-phone");
  const inputConvertId = document.getElementById("input-convert-id");
  const inputWaMessage = document.getElementById("input-wa-message");

  const fgPicker = document.getElementById("input-fg-picker");
  const fgHex = document.getElementById("input-fg-hex");
  const bgPicker = document.getElementById("input-bg-picker");
  const bgHex = document.getElementById("input-bg-hex");
  const btnSwapColors = document.getElementById("btn-swap-colors");
  const contrastRatioEl = document.getElementById("contrast-ratio");
  const contrastWarningEl = document.getElementById("contrast-warning");

  const ecRadios = Array.from(document.querySelectorAll('input[name="error_correction"]'));
  const ecLockNote = document.getElementById("ec-lock-note");
  const inputLogo = document.getElementById("input-logo");
  const btnClearLogo = document.getElementById("btn-clear-logo");
  const logoMeta = document.getElementById("logo-meta");

  const formatRadios = Array.from(document.querySelectorAll('input[name="output_format"]'));
  const svgLogoNote = document.getElementById("svg-logo-note");

  const previewStatus = document.getElementById("preview-status");
  const stateEmpty = document.getElementById("state-empty");
  const stateLoading = document.getElementById("state-loading");
  const stateError = document.getElementById("state-error");
  const stateReady = document.getElementById("state-ready");
  const errorMessageEl = document.getElementById("error-message");
  const qrPreviewImg = document.getElementById("qr-preview-img");

  const payloadReadout = document.getElementById("payload-readout");
  const btnCopyPayload = document.getElementById("btn-copy-payload");
  const btnDownload = document.getElementById("btn-download");
  const btnReset = document.getElementById("btn-reset");
  const btnHelp = document.getElementById("btn-help");
  const introModal = document.getElementById("intro-modal");
  const introCloseBtn = document.getElementById("intro-close");
  const introStartBtn = document.getElementById("intro-start");

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }

  function getSelectedFormat() {
    const checked = formatRadios.find((r) => r.checked);
    return checked ? checked.value : "png";
  }

  function getSelectedEC() {
    const checked = ecRadios.find((r) => r.checked);
    return checked ? checked.value : "M";
  }

  function updateDownloadButtonLabel() {
    btnDownload.textContent = getSelectedFormat() === "svg" ? t("btnDownloadSvg") : t("btnDownloadPng");
  }

  function setLanguage(lang) {
    state.lang = lang === "id" ? "id" : "en";
    document.documentElement.lang = state.lang;
    document.title = t("docTitle");

    try {
      localStorage.setItem(LANG_STORAGE_KEY, state.lang);
    } catch (_) {}

    const isEn = state.lang === "en";
    langEnBtn.classList.toggle("is-active", isEn);
    langEnBtn.setAttribute("aria-pressed", String(isEn));
    langIdBtn.classList.toggle("is-active", !isEn);
    langIdBtn.setAttribute("aria-pressed", String(!isEn));

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
      el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel));
    });

    updateDownloadButtonLabel();
    syncLogoUI();
    updateContrastGuardrail();
    updatePayloadReadout();

    if (state.stageKind === "ready") previewStatus.textContent = t("statusReady");
    if (state.stageKind === "empty") previewStatus.textContent = t("statusWaiting");
    if (state.stageKind === "loading") previewStatus.textContent = t("statusLoading");
    if (state.stageKind === "error") previewStatus.textContent = t("statusError");
  }

  function setStageState(kind, message = "") {
    state.stageKind = kind;
    stateEmpty.hidden = kind !== "empty";
    stateLoading.hidden = kind !== "loading";
    stateError.hidden = kind !== "error";
    stateReady.hidden = kind !== "ready";

    if (kind === "error") {
      errorMessageEl.textContent = message || t("errorDefault");
      previewStatus.textContent = t("statusError");
      state.hasValidPreview = false;
    } else if (kind === "empty") {
      previewStatus.textContent = t("statusWaiting");
      state.hasValidPreview = false;
    } else if (kind === "loading") {
      previewStatus.textContent = t("statusLoading");
    } else if (kind === "ready") {
      previewStatus.textContent = t("statusReady");
      state.hasValidPreview = true;
    }

    btnDownload.disabled = !state.hasValidPreview;
  }

  function computePayloadPreview() {
    if (state.mode === "url") {
      return inputContent.value.trim();
    }
    if (state.mode === "wifi") {
      const ssid = inputSsid.value.trim();
      if (!ssid) return "";
      const enc = inputEncryption.value;
      const esc = (s) => s.replace(/([\\;,":])/g, "\\$1");
      if (enc === "nopass") return `WIFI:T:nopass;S:${esc(ssid)};P:;;`;
      return `WIFI:T:${enc};S:${esc(ssid)};P:${esc(inputWifiPass.value)};;`;
    }
    if (state.mode === "whatsapp") {
      let digits = inputPhone.value.trim().replace(/[\s\-\(\)\.+]/g, "");
      if (!digits) return "";
      if (inputConvertId.checked && digits.startsWith("0")) {
        digits = "62" + digits.slice(1);
      }
      const base = `https://wa.me/${digits}`;
      const msg = inputWaMessage.value.trim();
      return msg ? `${base}?text=${encodeURIComponent(msg)}` : base;
    }
    return "";
  }

  function updatePayloadReadout() {
    const payload = computePayloadPreview();
    payloadReadout.textContent = payload || t("emptyPayload");
    btnCopyPayload.disabled = !payload;
  }

  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    return [
      parseInt(clean.slice(0, 2), 16) / 255,
      parseInt(clean.slice(2, 4), 16) / 255,
      parseInt(clean.slice(4, 6), 16) / 255,
    ];
  }

  function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map((c) =>
      c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
    );
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function updateContrastGuardrail() {
    const fg = fgHex.value.trim();
    const bg = bgHex.value.trim();
    if (!HEX_RE.test(fg) || !HEX_RE.test(bg)) {
      contrastRatioEl.textContent = t("invalidHex");
      contrastWarningEl.hidden = true;
      return;
    }
    const l1 = luminance(fg);
    const l2 = luminance(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    contrastRatioEl.textContent = `${ratio.toFixed(1)}:1`;
    contrastWarningEl.hidden = ratio >= 3.0;
  }

  function syncLogoUI() {
    const file = inputLogo.files && inputLogo.files[0];
    const hasLogo = Boolean(file);
    btnClearLogo.hidden = !hasLogo;
    ecLockNote.hidden = !hasLogo;

    ecRadios.forEach((radio) => {
      if (hasLogo) {
        if (radio.value === "H") radio.checked = true;
        radio.disabled = true;
      } else {
        radio.disabled = false;
      }
    });

    if (hasLogo) {
      const kb = (file.size / 1024).toFixed(1);
      logoMeta.textContent = `${file.name} (${kb} KB)`;
    } else {
      logoMeta.textContent = t("noLogo");
    }

    svgLogoNote.hidden = !(hasLogo && getSelectedFormat() === "svg");
  }

  function buildFormData({ outputFormat, download }) {
    const fd = new FormData();
    fd.append("mode", state.mode);
    fd.append("content", inputContent.value);
    fd.append("ssid", inputSsid.value);
    fd.append("password", inputWifiPass.value);
    fd.append("encryption", inputEncryption.value);
    fd.append("phone", inputPhone.value);
    fd.append("message", inputWaMessage.value);
    fd.append("convert_local_id", String(inputConvertId.checked));
    fd.append("fg_color", HEX_RE.test(fgHex.value.trim()) ? fgHex.value.trim() : "#18181B");
    fd.append("bg_color", HEX_RE.test(bgHex.value.trim()) ? bgHex.value.trim() : "#FFFFFF");
    fd.append("error_correction", getSelectedEC());
    fd.append("output_format", outputFormat);
    fd.append("download", String(download));

    const file = inputLogo.files && inputLogo.files[0];
    if (file) {
      fd.append("logo", file);
    }
    return fd;
  }

  async function refreshPreview() {
    updatePayloadReadout();

    const payload = computePayloadPreview();
    if (!payload) {
      setStageState("empty");
      return;
    }

    const fg = fgHex.value.trim();
    const bg = bgHex.value.trim();
    if (!HEX_RE.test(fg) || !HEX_RE.test(bg)) {
      setStageState("error", t("errorInvalidHex"));
      return;
    }

    const file = inputLogo.files && inputLogo.files[0];
    if (file && file.size > MAX_LOGO_BYTES) {
      setStageState("error", t("errorLogoSize"));
      return;
    }

    if (state.activeController) {
      state.activeController.abort();
    }
    state.activeController = new AbortController();
    setStageState("loading");

    try {
      const fd = buildFormData({ outputFormat: getSelectedFormat(), download: false });
      const res = await fetch("/api/generate", {
        method: "POST",
        body: fd,
        signal: state.activeController.signal,
      });

      if (!res.ok) {
        let detail = `Request failed (${res.status})`;
        try {
          const errJson = await res.json();
          if (errJson && errJson.detail) detail = errJson.detail;
        } catch (_) {}
        setStageState("error", detail);
        return;
      }

      const blob = await res.blob();
      if (state.objectUrl) {
        URL.revokeObjectURL(state.objectUrl);
      }
      state.objectUrl = URL.createObjectURL(blob);
      qrPreviewImg.src = state.objectUrl;
      qrPreviewImg.alt = `QR code for ${state.mode} payload`;
      setStageState("ready");
    } catch (err) {
      if (err && err.name === "AbortError") return;
      setStageState("error", t("errorNetwork"));
    }
  }

  function schedulePreview() {
    clearTimeout(state.debounceTimer);
    state.debounceTimer = setTimeout(refreshPreview, 220);
  }

  function switchMode(newMode) {
    state.mode = newMode;
    tabs.forEach((tab) => {
      const active = tab.dataset.mode === newMode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    Object.entries(panels).forEach(([key, panel]) => {
      panel.hidden = key !== newMode;
    });
    refreshPreview();
  }

  // Language switcher
  langEnBtn.addEventListener("click", () => setLanguage("en"));
  langIdBtn.addEventListener("click", () => setLanguage("id"));

  // Mode Tabs + Keyboard Arrow Navigation
  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => switchMode(tab.dataset.mode));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = tabs[(idx + 1) % tabs.length];
        next.focus();
        switchMode(next.dataset.mode);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
        prev.focus();
        switchMode(prev.dataset.mode);
      }
    });
  });

  // URL char counter
  inputContent.addEventListener("input", () => {
    charCount.textContent = `${inputContent.value.length} / 2000`;
    schedulePreview();
  });

  // Wi-Fi encryption toggle
  inputEncryption.addEventListener("change", () => {
    const isNoPass = inputEncryption.value === "nopass";
    inputWifiPass.disabled = isNoPass;
    if (isNoPass) inputWifiPass.value = "";
    schedulePreview();
  });

  [inputSsid, inputWifiPass, inputPhone, inputWaMessage].forEach((el) => {
    el.addEventListener("input", schedulePreview);
  });
  inputConvertId.addEventListener("change", schedulePreview);

  // Color pickers & hex inputs
  fgPicker.addEventListener("input", () => {
    fgHex.value = fgPicker.value.toUpperCase();
    updateContrastGuardrail();
    schedulePreview();
  });
  fgHex.addEventListener("input", () => {
    if (HEX_RE.test(fgHex.value.trim())) {
      fgPicker.value = fgHex.value.trim();
    }
    updateContrastGuardrail();
    schedulePreview();
  });

  bgPicker.addEventListener("input", () => {
    bgHex.value = bgPicker.value.toUpperCase();
    updateContrastGuardrail();
    schedulePreview();
  });
  bgHex.addEventListener("input", () => {
    if (HEX_RE.test(bgHex.value.trim())) {
      bgPicker.value = bgHex.value.trim();
    }
    updateContrastGuardrail();
    schedulePreview();
  });

  btnSwapColors.addEventListener("click", () => {
    const prevFg = fgHex.value;
    const prevBg = bgHex.value;
    fgHex.value = prevBg;
    bgHex.value = prevFg;
    if (HEX_RE.test(fgHex.value.trim())) fgPicker.value = fgHex.value.trim();
    if (HEX_RE.test(bgHex.value.trim())) bgPicker.value = bgHex.value.trim();
    updateContrastGuardrail();
    refreshPreview();
  });

  ecRadios.forEach((radio) => radio.addEventListener("change", refreshPreview));

  inputLogo.addEventListener("change", () => {
    syncLogoUI();
    refreshPreview();
  });

  btnClearLogo.addEventListener("click", () => {
    inputLogo.value = "";
    syncLogoUI();
    refreshPreview();
  });

  formatRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      updateDownloadButtonLabel();
      syncLogoUI();
      refreshPreview();
    });
  });

  btnCopyPayload.addEventListener("click", async () => {
    const text = computePayloadPreview();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      btnCopyPayload.textContent = t("btnCopied");
      setTimeout(() => {
        btnCopyPayload.textContent = t("btnCopy");
      }, 1400);
    } catch (_) {
      btnCopyPayload.textContent = t("btnCopyFailed");
    }
  });

  btnDownload.addEventListener("click", async () => {
    if (!state.hasValidPreview) return;
    const fmt = getSelectedFormat();
    btnDownload.disabled = true;
    btnDownload.textContent = t("btnPreparing");

    try {
      const fd = buildFormData({ outputFormat: fmt, download: true });
      const res = await fetch("/api/generate", { method: "POST", body: fd });
      if (!res.ok) {
        let detail = `Download failed (${res.status})`;
        try {
          const errJson = await res.json();
          if (errJson && errJson.detail) detail = errJson.detail;
        } catch (_) {}
        setStageState("error", detail);
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `konekqr-${state.mode}.${fmt}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (_) {
      setStageState("error", t("errorDownloadNetwork"));
    } finally {
      updateDownloadButtonLabel();
      btnDownload.disabled = !state.hasValidPreview;
    }
  });

  btnReset.addEventListener("click", () => {
    inputContent.value = "https://konekqr.vercel.app";
    charCount.textContent = `${inputContent.value.length} / 2000`;
    inputSsid.value = "";
    inputEncryption.value = "WPA";
    inputWifiPass.disabled = false;
    inputWifiPass.value = "";
    inputPhone.value = "";
    inputConvertId.checked = true;
    inputWaMessage.value = "";

    fgHex.value = "#18181B";
    fgPicker.value = "#18181B";
    bgHex.value = "#FFFFFF";
    bgPicker.value = "#FFFFFF";
    ecRadios.find((r) => r.value === "M").checked = true;
    inputLogo.value = "";
    formatRadios.find((r) => r.value === "png").checked = true;
    updateDownloadButtonLabel();

    syncLogoUI();
    updateContrastGuardrail();
    switchMode("url");
  });

  function openIntroModal() {
    introModal.hidden = false;
    introStartBtn.focus();
  }

  function closeIntroModal() {
    introModal.hidden = true;
    try {
      localStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch (_) {}
    btnHelp.focus();
  }

  btnHelp.addEventListener("click", openIntroModal);
  introCloseBtn.addEventListener("click", closeIntroModal);
  introStartBtn.addEventListener("click", closeIntroModal);
  introModal.addEventListener("click", (e) => {
    if (e.target === introModal) closeIntroModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !introModal.hidden) {
      closeIntroModal();
    }
  });

  // Initial boot
  let savedLang = "en";
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === "id" || stored === "en") savedLang = stored;
  } catch (_) {}

  charCount.textContent = `${inputContent.value.length} / 2000`;
  setLanguage(savedLang);
  refreshPreview();

  let introSeen = false;
  try {
    introSeen = localStorage.getItem(INTRO_STORAGE_KEY) === "1";
  } catch (_) {}
  if (!introSeen) {
    openIntroModal();
  }
})();
