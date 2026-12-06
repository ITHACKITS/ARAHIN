#!/usr/bin/env python3
"""
ARAHIN GSM Studio-Grade Wireframe Renderer v56 (Playwright Chromium 300 DPI)
Menghasilkan dua lembar mockup 2960 x 1520 px dalam SATU sistem desain editorial
ARAHIN yang kohesif lintas seluruh 8 layar (kanvas hangat #F6F2E9, peta hangat
#EFEAE0, motif folder-tab Kunyit #FBE8B6, sorotan gelap Biru Malam #121F3D,
navbar kapsul gelap minimalis v49), serta presisi jalur rute 100% bebas tabrak dinding:
  1. docs/assets/wireframes/wireframe-01-alur-pengunjung.png       (Layar 1..4)
  2. docs/assets/wireframes/wireframe-02-pengelola-dan-darurat.png (Layar 5..8)
"""

from __future__ import annotations

import base64
import html
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

DELIVERABLES_DIR = Path(__file__).resolve().parent
DOCS_DIR = DELIVERABLES_DIR.parent
ASSETS_DIR = DOCS_DIR / "assets"
FONTS_DIR = ASSETS_DIR / "fonts"
GSM_DIR = ASSETS_DIR / "gsm"
BANDS_DIR = GSM_DIR / "bands"
LOGOS_DIR = ASSETS_DIR / "logos"
WIREFRAMES_DIR = ASSETS_DIR / "wireframes"

W_PX = 2960
H_PX = 1520

# =============================================================================
# OFFICIAL ARAHIN GSM + UNIFIED EDITORIAL WAYFINDING SYSTEM (v56)
# =============================================================================
KERTAS = "#F4EDE0"
KERTAS_200 = "#E8DECB"
KERTAS_50 = "#FAF7F0"

# Unified Studio Light Surfaces (ONE warm paper family across Layar 1..7)
CANVAS_BG = "#F6F2E9"
MAP_BG = "#EFEAE0"
SURFACE_TILE = "#F3EEE3"
TONAL_BLUE = "#EAEFF7"
TONAL_GOLD = "#FDF4DF"
TONAL_GOLD_CARD = "#FBE8B6"
FOLDER_TAB_MUTED = "#F1DEB0"
TONAL_GREEN = "#E6F3EB"
TONAL_CORAL = "#FCECE5"

BIRU = "#22468C"
BIRU_LIT = "#3562B8"
BIRU_900 = "#121F3D"
BIRU_700 = "#1A3770"
BIRU_100 = "#DCE4F2"

BATA = "#D2532B"
BATA_LIT = "#E5673F"
BATA_700 = "#A63A17"
BATA_100 = "#F8DED1"

KUNYIT = "#F0B232"
KUNYIT_LIT = "#F7C34E"
KUNYIT_700 = "#855A04"
KUNYIT_100 = "#FBEBC4"

DAUN = "#1F6E4A"
DAUN_GSM = "#276B3B"
DAUN_LIGHT = "#3B8751"
DAUN_100 = "#DCEEE1"

LANGIT = "#A9C9E8"
LANGIT_MID = "#7EA6D4"
LANGIT_PALE = "#CEE1F2"
HDR_RIBBON = "#EEF3FA"

JAMBU = "#E58A9B"
BETON = "#5E687C"
MUTED = "#7C869A"
NAVY_HDR = "#151B3C"
WHITE = "#FFFFFF"

GS_FONT = "'Google Sans', 'Plus Jakarta Sans', sans-serif"


def b64_file(path: Path) -> str:
    ext = path.suffix.lower().lstrip(".")
    mime = {
        "png": "image/png",
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "svg": "image/svg+xml",
        "woff2": "font/woff2",
    }.get(ext, f"application/{ext}")
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode('ascii')}"


def build_font_css() -> str:
    hubot = b64_file(FONTS_DIR / "hubot-sans.woff2")
    jakarta = b64_file(FONTS_DIR / "plus-jakarta-sans.woff2")
    atkinson = b64_file(FONTS_DIR / "atkinson-hyperlegible-mono.woff2")
    gs400 = b64_file(FONTS_DIR / "google-sans-400.woff2")
    gs500 = b64_file(FONTS_DIR / "google-sans-500.woff2")
    gs600 = b64_file(FONTS_DIR / "google-sans-600.woff2")
    gs700 = b64_file(FONTS_DIR / "google-sans-700.woff2")
    return f"""
    @font-face {{
      font-family: "Google Sans";
      src: url("{gs400}") format("woff2");
      font-weight: 400;
      font-style: normal;
    }}
    @font-face {{
      font-family: "Google Sans";
      src: url("{gs500}") format("woff2");
      font-weight: 500;
      font-style: normal;
    }}
    @font-face {{
      font-family: "Google Sans";
      src: url("{gs600}") format("woff2");
      font-weight: 600;
      font-style: normal;
    }}
    @font-face {{
      font-family: "Google Sans";
      src: url("{gs700}") format("woff2");
      font-weight: 700;
      font-style: normal;
    }}
    @font-face {{
      font-family: "Hubot Sans";
      src: url("{hubot}") format("woff2");
      font-weight: 600 900;
      font-stretch: 75% 100%;
      font-style: normal;
    }}
    @font-face {{
      font-family: "Plus Jakarta Sans";
      src: url("{jakarta}") format("woff2");
      font-weight: 400 800;
      font-style: normal;
    }}
    @font-face {{
      font-family: "Atkinson Hyperlegible Mono";
      src: url("{atkinson}") format("woff2");
      font-weight: 400 700;
      font-style: normal;
    }}
    """


def logo_tumpuk_svg(size_px: int) -> str:
    raw = (GSM_DIR / "logo-tumpuk-light.svg").read_text(encoding="utf-8")
    inner = raw.split(">", 1)[1].rsplit("</svg>", 1)[0]
    return (
        f'<svg width="{size_px}" height="{size_px}" viewBox="0 0 120 120" '
        f'fill="none" style="flex-shrink:0; display:block;">{inner}</svg>'
    )


# =============================================================================
# REFINED STUDIO VECTOR ICONS
# =============================================================================
def ico_back(color: str = BIRU_900, size: int = 18) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M15 6l-6 6 6 6" stroke="{color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
        f"</svg>"
    )


def ico_chevron(color: str = BETON, size: int = 16) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="m9.5 6.5 5.5 5.5-5.5 5.5" stroke="{color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
        f"</svg>"
    )


def ico_pin(color: str = BIRU_900, size: int = 16) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M12 21s-6-5.2-6-10.5a6 6 0 1 1 12 0C18 15.8 12 21 12 21Z" stroke="{color}" stroke-width="2"/>'
        f'<circle cx="12" cy="10.5" r="2.2" fill="{color}"/>'
        f"</svg>"
    )


def ico_mic(color: str = WHITE, size: int = 20) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<rect x="9" y="3" width="6" height="11" rx="3" stroke="{color}" stroke-width="2.1"/>'
        f'<path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" stroke="{color}" stroke-width="2.1" stroke-linecap="round"/>'
        f"</svg>"
    )


def ico_search(color: str = MUTED, size: int = 18) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<circle cx="11" cy="11" r="6.5" stroke="{color}" stroke-width="2.1"/>'
        f'<path d="m16 16 4.2 4.2" stroke="{color}" stroke-width="2.2" stroke-linecap="round"/>'
        f"</svg>"
    )


def ico_check(color: str = WHITE, size: int = 16) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M5 12.5 9.8 17 19 7.5" stroke="{color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'
        f"</svg>"
    )


def ico_share(color: str = BIRU_900, size: int = 16) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<circle cx="18" cy="5.5" r="2.4" stroke="{color}" stroke-width="2"/>'
        f'<circle cx="6" cy="12" r="2.4" stroke="{color}" stroke-width="2"/>'
        f'<circle cx="18" cy="18.5" r="2.4" stroke="{color}" stroke-width="2"/>'
        f'<path d="m8.3 10.9 7.4-4.2M8.3 13.1l7.4 4.2" stroke="{color}" stroke-width="2"/>'
        f"</svg>"
    )


def ico_compass(color: str = LANGIT, size: int = 15) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<circle cx="12" cy="12" r="9" stroke="{color}" stroke-width="2"/>'
        f'<polygon points="15.5,8.5 13.3,13.3 8.5,15.5 10.7,10.7" fill="{color}"/>'
        f"</svg>"
    )


def ico_camera(color: str = WHITE, size: int = 17) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H9l1.4-2h3.2L15 6h2.5A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5v-9Z" stroke="{color}" stroke-width="2"/>'
        f'<circle cx="12" cy="12.8" r="3.1" stroke="{color}" stroke-width="2"/>'
        f"</svg>"
    )


def ico_alert(color: str = WHITE, size: int = 15) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M12 3.8 20.6 19.2H3.4L12 3.8Z" stroke="{color}" stroke-width="2.1" stroke-linejoin="round"/>'
        f'<path d="M12 9.5v4.2M12 16.6v.4" stroke="{color}" stroke-width="2.2" stroke-linecap="round"/>'
        f"</svg>"
    )


def ico_upload(color: str = BIRU_900, size: int = 15) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M7.5 18.5h9.2a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 6.8 9.2a3.8 3.8 0 0 0 .7 9.3Z" stroke="{color}" stroke-width="2" stroke-linejoin="round"/>'
        f'<path d="M12 15.5V9.8m0 0-2.5 2.5M12 9.8l2.5 2.5" stroke="{color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>'
        f"</svg>"
    )


def ico_copy(color: str = BIRU_900, size: int = 14) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<rect x="9" y="9" width="11" height="11" rx="2" stroke="{color}" stroke-width="2"/>'
        f'<path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" stroke="{color}" stroke-width="2" stroke-linecap="round"/>'
        f"</svg>"
    )


def ico_download(color: str = WHITE, size: int = 14) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M12 4v11m0 0-4-4m4 4 4-4M4.5 19.5h15" stroke="{color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>'
        f"</svg>"
    )


def ico_qr_scan(color: str = BIRU_900, size: int = 18) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M4 16v2.5A1.5 1.5 0 0 0 5.5 20H8M16 20h2.5a1.5 1.5 0 0 0 1.5-1.5V16" stroke="{color}" stroke-width="2.1" stroke-linecap="round"/>'
        f'<rect x="7.5" y="7.5" width="3.8" height="3.8" rx="0.8" fill="{color}"/>'
        f'<rect x="12.7" y="7.5" width="3.8" height="3.8" rx="0.8" fill="{color}"/>'
        f'<rect x="7.5" y="12.7" width="3.8" height="3.8" rx="0.8" fill="{color}"/>'
        f'<rect x="13" y="13" width="3.5" height="3.5" rx="0.8" fill="{BATA}"/>'
        f"</svg>"
    )


def ico_keyboard(color: str = BIRU_900, size: int = 17) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<rect x="3" y="6" width="18" height="12" rx="2.5" stroke="{color}" stroke-width="2"/>'
        f'<path d="M6.5 10h2M10.5 10h3M15.5 10h2M7.5 14h9" stroke="{color}" stroke-width="2" stroke-linecap="round"/>'
        f"</svg>"
    )


def ico_bell(color: str = BIRU_900, size: int = 18) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.4 2H5.1l1.4-2Z" stroke="{color}" stroke-width="2" stroke-linejoin="round"/>'
        f'<path d="M10 18.8a2 2 0 0 0 4 0" stroke="{color}" stroke-width="2" stroke-linecap="round"/>'
        f"</svg>"
    )


def ico_home(color: str = WHITE, size: int = 20) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1v-9.5Z" stroke="{color}" stroke-width="2" stroke-linejoin="round"/>'
        f"</svg>"
    )


def ico_map(color: str = WHITE, size: int = 20) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M3.5 6.2 9 4l6 2.2L20.5 4v13.8L15 20l-6-2.2L3.5 20V6.2Z" stroke="{color}" stroke-width="2" stroke-linejoin="round"/>'
        f'<line x1="9" y1="4" x2="9" y2="17.8" stroke="{color}" stroke-width="1.8"/>'
        f'<line x1="15" y1="6.2" x2="15" y2="20" stroke="{color}" stroke-width="1.8"/>'
        f"</svg>"
    )


def route_chevron(
    x: float,
    y: float,
    angle_deg: float,
    color: str = WHITE,
    size: float = 4.4,
    sw: float = 2.1,
) -> str:
    return (
        f'<g transform="translate({x:.1f},{y:.1f}) rotate({angle_deg:.1f})">'
        f'<path d="M{-size * 0.55:.2f},{-size:.2f} L{size * 0.65:.2f},0 L{-size * 0.55:.2f},{size:.2f}" '
        f'fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'
        f"</g>"
    )


def ico_list(color: str = WHITE, size: int = 20) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<rect x="5" y="4" width="14" height="16" rx="2.5" stroke="{color}" stroke-width="2"/>'
        f'<line x1="8.5" y1="9" x2="15.5" y2="9" stroke="{color}" stroke-width="2" stroke-linecap="round"/>'
        f'<line x1="8.5" y1="13" x2="15.5" y2="13" stroke="{color}" stroke-width="2" stroke-linecap="round"/>'
        f'<line x1="8.5" y1="17" x2="12.5" y2="17" stroke="{color}" stroke-width="2" stroke-linecap="round"/>'
        f"</svg>"
    )


def ico_user(color: str = WHITE, size: int = 20) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<circle cx="12" cy="8.5" r="3.5" stroke="{color}" stroke-width="2"/>'
        f'<path d="M5.5 20a6.5 6.5 0 0 1 13 0" stroke="{color}" stroke-width="2" stroke-linecap="round"/>'
        f"</svg>"
    )


def ico_mosque(color: str = DAUN, size: int = 19) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M12 4c-3.5 2.4-5 5-5 8v8h10v-8c0-3-1.5-5.6-5-8Z" stroke="{color}" stroke-width="1.9" stroke-linejoin="round"/>'
        f'<path d="M10 20v-4.2a2 2 0 0 1 4 0V20" stroke="{color}" stroke-width="1.8"/>'
        f'<line x1="4" y1="20" x2="20" y2="20" stroke="{color}" stroke-width="1.9" stroke-linecap="round"/>'
        f"</svg>"
    )


def ico_washroom(color: str = BIRU, size: int = 19) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<circle cx="9.5" cy="6.2" r="2" stroke="{color}" stroke-width="1.9"/>'
        f'<path d="M9.5 9.2v5h5l1.5 4.5M9.5 12.8h3.8" stroke="{color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<path d="M6.5 13a4.5 4.5 0 1 0 5.5 5.6" stroke="{color}" stroke-width="1.9" stroke-linecap="round"/>'
        f"</svg>"
    )


def ico_stairs(color: str = BATA_700, size: int = 19) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M4 19h4v-4h4v-4h4V7h4" stroke="{color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<path d="M4 12l5-5m0 0H6m3 0v3" stroke="{BATA}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'
        f"</svg>"
    )


def ico_lift_box(color: str = BIRU, size: int = 18) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<rect x="4" y="4" width="16" height="16" rx="3.2" stroke="{color}" stroke-width="1.9"/>'
        f'<line x1="12" y1="4" x2="12" y2="20" stroke="{color}" stroke-width="1.5"/>'
        f'<path d="M7.3 11 9.3 8.6 11.3 11M12.8 13l2 2.4 2-2.4" stroke="{color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'
        f"</svg>"
    )


def ico_clock(color: str = BIRU, size: int = 16) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<circle cx="12" cy="12" r="8.5" stroke="{color}" stroke-width="1.9"/>'
        f'<path d="M12 7.5v4.8l3.2 1.8" stroke="{color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'
        f"</svg>"
    )


def ico_route(color: str = BIRU, size: int = 16) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<circle cx="6.5" cy="17.5" r="2.5" stroke="{color}" stroke-width="1.9"/>'
        f'<circle cx="17.5" cy="6.5" r="2.5" stroke="{color}" stroke-width="1.9"/>'
        f'<path d="M9 17.5h4.5a3 3 0 0 0 0-6H10.5a3 3 0 0 1 0-6H15" stroke="{color}" stroke-width="1.9" stroke-linecap="round"/>'
        f"</svg>"
    )


def ico_battery_eco(color: str = KUNYIT_700, size: int = 18) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<rect x="3" y="7" width="16" height="10" rx="2.4" stroke="{color}" stroke-width="2"/>'
        f'<path d="M21 10.2v3.6" stroke="{color}" stroke-width="2.2" stroke-linecap="round"/>'
        f'<path d="M11.6 9.2 9.4 12.2h3.2l-2.2 2.8" stroke="{color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
        f"</svg>"
    )


def ico_arrow_right(color: str = WHITE, size: int = 16) -> str:
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">'
        f'<path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="{color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
        f"</svg>"
    )


def bottom_capsule_navbar(active_tab: str = "home", dark_screen: bool = False, on_white: bool = False) -> str:
    """Preserved v49 dark notched capsule bottom navbar with center Kuning-Kunyit pin FAB across all 8 screens."""
    bg_fill = "#1C2F5C" if dark_screen else BIRU_900
    stroke_attr = f' stroke="{KERTAS_50}" stroke-width="1.4" stroke-opacity="0.35"' if dark_screen else ""
    if active_tab == "fab":
        fab_cls = "s1-nav-fab s1-nav-fab-active"
    elif dark_screen:
        fab_cls = "s1-nav-fab s1-nav-fab-dark"
    elif on_white:
        fab_cls = "s1-nav-fab s1-nav-fab-white"
    else:
        fab_cls = "s1-nav-fab"

    def slot(tab_id: str, icon_html: str) -> str:
        if active_tab == tab_id:
            return f'<div class="s1-nav-slot s1-nav-slot-active">{icon_html}<span class="s1-nav-active-bar"></span></div>'
        return f'<div class="s1-nav-slot">{icon_html}</div>'

    return f"""
      <div class="s1-nav-wrap">
        <svg class="s1-nav-svg" width="520" height="86" viewBox="0 0 520 86" fill="none">
          <path d="M30,26 H212.305 A14,14 0 0,1 225.916,36.723 A33,33 0 0,0 290.084,36.723 A14,14 0 0,1 303.695,26 H490 A28,28 0 0,1 518,54 V56 A28,28 0 0,1 490,84 H30 A28,28 0 0,1 2,56 V54 A28,28 0 0,1 30,26 Z" fill="{bg_fill}"{stroke_attr}/>
        </svg>
        <div class="{fab_cls}">
          {ico_pin(BIRU_900, 23)}
        </div>
        <div class="s1-nav-slots">
          {slot("home", ico_home(WHITE, 20))}
          {slot("map", ico_map(WHITE, 20))}
          <div class="s1-nav-spacer"></div>
          {slot("voice", ico_mic(WHITE, 20))}
          {slot("user", ico_user(WHITE, 20))}
        </div>
      </div>
    """


# =============================================================================
# LAYAR 3: WARM EDITORIAL ISOMETRIC 30-DEG 3D FLOORPLAN ENGINE (EXACT GEOMETRY)
# =============================================================================
def iso_3d_floorplan_svg() -> str:
    """Full-bleed 30-degree Isometric 3D floorplan of Lantai 4 on warm limestone map paper (#EFEAE0).
    Lift L4 sits at the south end of the central corridor (x=3.88..6.12, y=9.10..11.36) with open double
    sliding doors facing north. The solid terracotta route ribbon runs STRAIGHT NORTH 26 m along x=5.00
    passing Musala L4 & R.401 on the left and Tangga EXIT & Toilet L4 on the right, then makes EXACTLY ONE
    90-degree RIGHT turn at (5.00, 2.65) through the open left-wall doorway of R. 402 (hinged at far/north
    jamb swinging 65 deg inward) onto the unobstructed oak floor at (7.45, 2.65)."""
    cos30 = 0.8660254
    sin30 = 0.5
    scale = 27.4
    z_scale = 25.0
    cx = 286.0
    cy = 232.0

    def proj(x: float, y: float, z: float = 0.0) -> tuple[float, float]:
        sx = cx + (x - y) * scale * cos30
        sy = cy + (x + y) * scale * sin30 - z * z_scale
        return (sx, sy)

    def pts(coords: list[tuple[float, float, float]]) -> str:
        return " ".join(f"{proj(x, y, z)[0]:.1f},{proj(x, y, z)[1]:.1f}" for x, y, z in coords)

    def poly(
        coords: list[tuple[float, float, float]],
        fill: str,
        stroke: str = "rgba(18,31,61,0.14)",
        sw: float = 0.85,
        op: float = 1.0,
    ) -> str:
        op_attr = f' fill-opacity="{op}"' if op < 1.0 else ""
        st_attr = f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"' if stroke != "none" else ""
        return f'<polygon points="{pts(coords)}" fill="{fill}"{op_attr}{st_attr}/>'

    parts: list[str] = [
        f"""<defs>
          <linearGradient id="s3-bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ECE6DA"/>
            <stop offset="52%" stop-color="#F3EEE4"/>
            <stop offset="100%" stop-color="#E7DFD1"/>
          </linearGradient>
          <filter id="s3-pill-shadow" x="-20%" y="-25%" width="140%" height="170%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#121F3D" flood-opacity="0.14"/>
          </filter>
          <filter id="s3-slab-shadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#121F3D" flood-opacity="0.12"/>
          </filter>
          <filter id="s3-route-shadow" x="-15%" y="-15%" width="130%" height="145%">
            <feDropShadow dx="0" dy="3.2" stdDeviation="2.4" flood-color="#121F3D" flood-opacity="0.22"/>
          </filter>
        </defs>
        <rect x="0" y="0" width="564" height="720" fill="url(#s3-bg-grad)"/>"""
    ]

    # Warm surrounding architectural footprints (harmonized with Kertas #F6F2E9)
    parts.append(poly([(-4.6, 0.5, -0.5), (-1.2, 0.5, -0.5), (-1.2, 5.2, -0.5), (-4.6, 5.2, -0.5)], "#E5DEC9", "rgba(18,31,61,0.07)", 0.9))
    parts.append(poly([(-4.2, 6.2, -0.5), (-1.0, 6.2, -0.5), (-1.0, 11.4, -0.5), (-4.2, 11.4, -0.5)], "#E8E2D4", "rgba(18,31,61,0.07)", 0.9))
    parts.append(poly([(11.2, 1.0, -0.5), (14.8, 1.0, -0.5), (14.8, 7.6, -0.5), (11.2, 7.6, -0.5)], "#E5DEC9", "rgba(18,31,61,0.07)", 0.9))
    parts.append(poly([(1.0, -3.8, -0.5), (8.6, -3.8, -0.5), (8.6, -1.0, -0.5), (1.0, -1.0, -0.5)], "#E8E2D4", "rgba(18,31,61,0.07)", 0.9))
    parts.append(poly([(1.8, 12.6, -0.5), (9.2, 12.6, -0.5), (9.2, 15.6, -0.5), (1.8, 15.6, -0.5)], "#E5DEC9", "rgba(18,31,61,0.07)", 0.9))

    # Subtle warm site axis guides
    for p_start, p_end in [
        ((-5, 4.6), (15, 4.6)),
        ((5.0, -5), (5.0, 16)),
        ((-5, 12.1), (15, 12.1)),
    ]:
        a = proj(p_start[0], p_start[1], -0.48)
        b = proj(p_end[0], p_end[1], -0.48)
        parts.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#D3C9B6" stroke-width="1.2" stroke-dasharray="6 6"/>')

    # 1. Base continuous warm architectural floor slab
    parts.append(f'<g filter="url(#s3-slab-shadow)">{poly([(0, 0, -0.42), (10, 0, -0.42), (10, 11.6, -0.42), (0, 11.6, -0.42)], "#C9BFA9", "none")}</g>')
    parts.append(poly([(0, 11.6, 0), (10, 11.6, 0), (10, 11.6, -0.46), (0, 11.6, -0.46)], "#D4CBB9", "rgba(18,31,61,0.12)", 0.8))
    parts.append(poly([(10, 0, 0), (10, 11.6, 0), (10, 11.6, -0.46), (10, 0, -0.46)], "#BCB19C", "rgba(18,31,61,0.14)", 0.8))
    parts.append(poly([(0, 0, 0), (10, 0, 0), (10, 11.6, 0), (0, 11.6, 0)], "#FAF7F0", "rgba(18,31,61,0.16)", 1.0))

    # Harmonized semantic room floor fills (Central corridor: x in [4.12..5.88], y in [0.24..9.10])
    parts.append(poly([(0.24, 0.24, 0.01), (3.94, 0.24, 0.01), (3.94, 4.46, 0.01), (0.24, 4.46, 0.01)], "#F2EFE8", "none"))        # R.401 (North-West)
    parts.append(poly([(6.06, 0.24, 0.01), (9.76, 0.24, 0.01), (9.76, 4.46, 0.01), (6.06, 4.46, 0.01)], "#FBEBC3", "none"))        # R.402 Target (North-East, Warm Oak/Kunyit)
    parts.append(poly([(0.24, 4.68, 0.01), (3.94, 4.68, 0.01), (3.94, 11.36, 0.01), (0.24, 11.36, 0.01)], "#E6F3EB", "none"))      # Musala L4 (South-West)
    parts.append(poly([(3.94, 9.10, 0.01), (6.06, 9.10, 0.01), (6.06, 11.36, 0.01), (3.94, 11.36, 0.01)], "#FBF1D4", "none"))      # Lift L4 (South Corridor End)
    parts.append(poly([(6.06, 4.68, 0.01), (9.76, 4.68, 0.01), (9.76, 8.32, 0.01), (6.06, 8.32, 0.01)], "#F3F0E9", "none"))        # Toilet L4 (Middle-East)
    parts.append(poly([(6.06, 8.54, 0.01), (9.76, 8.54, 0.01), (9.76, 11.36, 0.01), (6.06, 11.36, 0.01)], "#E2F1E8", "none"))      # Tangga EXIT (South-East)

    # Subtle oak parquet grain inside R. 402 matching Layar 4 & Layar 6
    for oy in (0.95, 1.65, 2.35, 3.05, 3.75):
        a = proj(6.12, oy, 0.014)
        b = proj(9.72, oy, 0.014)
        parts.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#DFC086" stroke-opacity="0.45" stroke-width="0.9"/>')

    # Crisp open doorway floor thresholds (Lift L4 north sliding opening & R.402 west open entry)
    parts.append(poly([(4.26, 9.04, 0.015), (5.74, 9.04, 0.015), (5.74, 9.36, 0.015), (4.26, 9.36, 0.015)], "#EBD5A0", "rgba(133,90,4,0.22)", 0.7))
    parts.append(poly([(5.86, 1.85, 0.015), (6.14, 1.85, 0.015), (6.14, 3.45, 0.015), (5.86, 3.45, 0.015)], "#F2D194", "rgba(166,58,23,0.24)", 0.7))

    # Delicate architectural floor grid lines
    for gx in range(1, 10):
        p1 = proj(gx, 0.24, 0.01)
        p2 = proj(gx, 11.36, 0.01)
        parts.append(f'<line x1="{p1[0]:.1f}" y1="{p1[1]:.1f}" x2="{p2[0]:.1f}" y2="{p2[1]:.1f}" stroke="rgba(18,31,61,0.045)" stroke-width="0.8"/>')
    for gy in range(1, 12):
        p1 = proj(0.24, gy, 0.01)
        p2 = proj(9.76, gy, 0.01)
        parts.append(f'<line x1="{p1[0]:.1f}" y1="{p1[1]:.1f}" x2="{p2[0]:.1f}" y2="{p2[1]:.1f}" stroke="rgba(18,31,61,0.045)" stroke-width="0.8"/>')

    # Subtle floor swing arc inside R.402 for inward-swung 65-deg door leaf hinged at far/north jamb (6.10, 1.85)
    arc_p0 = proj(7.05, 2.29, 0.018)
    arc_pm = proj(6.62, 2.75, 0.018)
    arc_p1 = proj(6.10, 2.90, 0.018)
    parts.append(
        f'<path d="M{arc_p0[0]:.1f},{arc_p0[1]:.1f} Q{arc_pm[0]:.1f},{arc_pm[1]:.1f} {arc_p1[0]:.1f},{arc_p1[1]:.1f}" '
        f'fill="none" stroke="#B68B4C" stroke-opacity="0.52" stroke-width="1.0" stroke-dasharray="3 3"/>'
    )

    prisms: list[tuple[float, str]] = []

    def add_prism(
        x0: float,
        y0: float,
        x1: float,
        y1: float,
        z0: float,
        z1: float,
        top_col: str = "#FFFDF9",
        left_col: str = "#E6DFD2",
        right_col: str = "#C9C0AE",
        edge_col: str = "rgba(18,31,61,0.14)",
        sw: float = 0.75,
        depth_bias: float = 0.0,
    ) -> None:
        s = (
            poly([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], left_col, edge_col, sw)
            + poly([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], right_col, edge_col, sw)
            + poly([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], top_col, edge_col, sw)
        )
        depth = ((x0 + x1) * 0.5 + (y0 + y1) * 0.5) + depth_bias
        prisms.append((depth, s))

    def add_angled_door(
        hx: float,
        hy: float,
        tx: float,
        ty: float,
        thickness: float,
        z0: float,
        z1: float,
        top_col: str = "#F6CA62",
        front_col: str = "#E2A634",
        edge_col_fill: str = "#B87E18",
        stroke: str = "rgba(133,90,4,0.34)",
    ) -> None:
        """Extruded 3D door leaf hinged at (hx, hy) extending to tip (tx, ty) at any angle."""
        import math as _m
        dx = tx - hx
        dy = ty - hy
        length = _m.hypot(dx, dy)
        nx = (-dy / length) * thickness
        ny = (dx / length) * thickness
        # Four floor corners in CCW order so front (+y-facing) & tip (+x-facing) faces are visible
        p0 = (hx, hy)
        p1 = (tx, ty)
        p2 = (tx - nx, ty - ny)
        p3 = (hx - nx, hy - ny)
        s = (
            poly([(p0[0], p0[1], z0), (p1[0], p1[1], z0), (p1[0], p1[1], z1), (p0[0], p0[1], z1)], front_col, stroke, 0.8)
            + poly([(p1[0], p1[1], z0), (p2[0], p2[1], z0), (p2[0], p2[1], z1), (p1[0], p1[1], z1)], edge_col_fill, stroke, 0.8)
            + poly([(p0[0], p0[1], z1), (p1[0], p1[1], z1), (p2[0], p2[1], z1), (p3[0], p3[1], z1)], top_col, stroke, 0.8)
        )
        depth = ((hx + tx) * 0.5 + (hy + ty) * 0.5)
        prisms.append((depth, s))

    # --- Back Outer Structural Walls (warm limestone + room-coded accents) ---
    add_prism(0.0, 0.0, 4.12, 0.24, 0, 1.22)
    add_prism(4.12, 0.0, 5.88, 0.24, 0, 0.96)
    add_prism(5.88, 0.0, 10.0, 0.24, 0, 1.32, "#FFFDF9", "#F7DBAD", "#DF9866", "rgba(166,58,23,0.18)")
    add_prism(0.0, 0.24, 0.24, 4.68, 0, 1.22)
    add_prism(0.0, 4.68, 0.24, 11.6, 0, 1.04, "#FFFDF9", "#D3E9DC", "#9BC5AE")

    # --- Architectural Micro-Furniture ---
    # R.401 Meeting Table & 4 Chairs
    add_prism(1.35, 1.75, 2.45, 2.85, 0.02, 0.38, WHITE, "#E3DCD0", "#C5BCA9")
    add_prism(0.95, 2.10, 1.25, 2.50, 0.02, 0.24, "#2B4678", "#1E345D", "#121F3D")
    add_prism(2.55, 2.10, 2.85, 2.50, 0.02, 0.24, "#2B4678", "#1E345D", "#121F3D")
    add_prism(1.70, 1.35, 2.10, 1.65, 0.02, 0.24, "#2B4678", "#1E345D", "#121F3D")
    add_prism(1.70, 2.95, 2.10, 3.25, 0.02, 0.24, "#2B4678", "#1E345D", "#121F3D")

    # R.402 Conference Table & Chairs on RIGHT side (x=8.32..9.26) leaving wide open oak arrival zone x=6.10..7.85!
    add_prism(8.32, 1.05, 9.26, 3.35, 0.02, 0.42, "#FFFDF9", "#F3D3BE", "#DF9D78")
    for cy_ch in (1.28, 2.02, 2.76):
        add_prism(7.96, cy_ch, 8.24, cy_ch + 0.30, 0.02, 0.26, "#DF6A45", "#C44E2B", "#9E391B")
        add_prism(9.34, cy_ch, 9.62, cy_ch + 0.30, 0.02, 0.26, "#DF6A45", "#C44E2B", "#9E391B")

    # Musala L4 Prayer Mats (cleanly aligned in west room)
    for my in (5.65, 6.65, 7.65, 8.65):
        add_prism(0.85, my, 2.85, my + 0.48, 0.02, 0.11, "#4EA076", "#318058", "#1F6E4A")

    # Lift L4 Cabin Platform at South End of Central Corridor (low cutaway z=0.44 so zero route occlusion!)
    add_prism(4.24, 10.18, 5.76, 11.16, 0.02, 0.44, "#F6CA62", "#EAB034", "#C78B1A")
    add_prism(4.56, 10.42, 5.44, 10.92, 0.44, 0.48, "#FFFDF9", "#E6DFD2", "#C9C0AE")

    # Toilet L4 Partitions & Vanity
    add_prism(7.48, 5.15, 9.42, 5.31, 0.02, 0.44)
    add_prism(7.48, 6.25, 9.42, 6.41, 0.02, 0.44)
    add_prism(6.48, 7.35, 7.62, 7.88, 0.02, 0.32, "#EFEAE0", "#DED6C7", "#C2B8A5")

    # Tangga EXIT 6 Extruded Steps (South-East)
    for st in range(6):
        sx0 = 6.58 + st * 0.44
        sz1 = 0.14 + st * 0.12
        add_prism(sx0, 9.18, sx0 + 0.44, 10.82, 0.02, sz1, "#D6EFE1", "#8AC9A6", "#4B966E")

    # --- Contiguous Interior Partition Walls (Cutaway heights calibrated for 0% corridor occlusion!) ---
    # R.401 interior walls (door gap on east wall y: 2.15..3.20)
    add_prism(3.90, 0.24, 4.12, 2.15, 0, 0.86)
    add_prism(3.90, 3.20, 4.12, 4.68, 0, 0.86)
    add_prism(0.24, 4.46, 3.90, 4.68, 0, 0.78)

    # R.402 interior walls (WIDE OPEN DOORWAY GAP on WEST/LEFT wall x=5.88..6.10, y=1.85..3.45!)
    # Far/north jamb (behind route in iso depth)
    add_prism(5.88, 0.24, 6.10, 1.85, 0, 0.94, "#FFFDF9", "#F7DBAD", "#DF9665", "rgba(166,58,23,0.16)")
    # Inward-swung 65-deg oak door leaf hinged at far/north jamb (6.10, 1.85) -> tip (7.05, 2.29)
    add_angled_door(6.10, 1.85, 7.05, 2.29, 0.12, 0.02, 0.62)
    # Near/south jamb lowered to cutaway z=0.44 (>11px clear below route!)
    add_prism(5.88, 3.45, 6.10, 4.68, 0, 0.44, "#FFFDF9", "#F7DBAD", "#DF9665", "rgba(166,58,23,0.16)")
    # Shared wall between R.402 and Toilet L4 (cutaway z=0.46)
    add_prism(6.10, 4.46, 9.76, 4.68, 0, 0.46, "#FFFDF9", "#F7DBAD", "#DF9665", "rgba(166,58,23,0.16)")

    # Musala L4 corridor wall (door gap y: 6.40..7.40) + shared wall with Lift L4
    add_prism(3.90, 4.68, 4.12, 6.40, 0, 0.68, "#FFFDF9", "#D3E9DC", "#9BC5AE")
    add_prism(3.90, 7.40, 4.12, 9.10, 0, 0.68, "#FFFDF9", "#D3E9DC", "#9BC5AE")
    add_prism(3.90, 9.10, 4.12, 11.36, 0, 0.56, "#FFFDF9", "#F6E0AF", "#DBB158")

    # Lift L4 north corridor wall with WIDE OPEN DOUBLE-LEAF SLIDING DOORWAY (y=9.10..9.32, gap x=4.26..5.74!)
    add_prism(4.12, 9.10, 4.26, 9.32, 0, 0.52, "#FFFDF9", "#F6E0AF", "#DBB158")
    add_prism(4.26, 9.15, 4.48, 9.27, 0.02, 0.46, "#D9E1EC", "#98A9C2", "#6F82A0")  # Left retracted sliding leaf
    add_prism(5.52, 9.15, 5.74, 9.27, 0.02, 0.46, "#D9E1EC", "#98A9C2", "#6F82A0")  # Right retracted sliding leaf
    add_prism(5.74, 9.10, 5.88, 9.32, 0, 0.44, "#FFFDF9", "#F6E0AF", "#DBB158")

    # Toilet L4 foreground cutaway walls (z=0.44 => >12px clear of corridor route!)
    add_prism(5.88, 4.68, 6.10, 5.75, 0, 0.44)
    add_prism(5.88, 6.75, 6.10, 8.32, 0, 0.44)
    add_prism(5.88, 8.32, 9.76, 8.54, 0, 0.44, "#FFFDF9", "#D3E9DC", "#8FC2A6")

    # Tangga EXIT foreground cutaway walls (door gap y=8.54..9.08 facing corridor!)
    add_prism(5.88, 9.10, 6.10, 11.36, 0, 0.44, "#FFFDF9", "#D3E9DC", "#8FC2A6")

    # --- Front Cutaway Perimeter Walls ---
    add_prism(9.76, 0.24, 10.0, 4.68, 0, 0.44, "#FFFDF9", "#F7DBAD", "#DF9665")
    add_prism(9.76, 4.68, 10.0, 8.54, 0, 0.40)
    add_prism(9.76, 8.54, 10.0, 11.6, 0, 0.40, "#FFFDF9", "#D3E9DC", "#8FC2A6")
    add_prism(0.24, 11.36, 3.90, 11.6, 0, 0.40, "#FFFDF9", "#D3E9DC", "#9BC5AE")
    add_prism(3.90, 11.36, 6.10, 11.6, 0, 0.36, "#FFFDF9", "#F6E0AF", "#DBB158")
    add_prism(6.10, 11.36, 9.76, 11.6, 0, 0.40, "#FFFDF9", "#D3E9DC", "#8FC2A6")

    prisms.sort(key=lambda item: item[0])
    parts.extend(s for _, s in prisms)

    # --- Unified Solid Route Ribbon (#D2532B + White Casing + Soft Shadow + White Chevrons) ---
    # EXACTLY ONE 90-DEG RIGHT TURN: Lift L4 (5.00, 9.45) -> Straight North (5.00, 2.65) -> Right into R.402 (7.45, 2.65)
    rp = [
        proj(5.00, 9.45, 0.16),
        proj(5.00, 2.65, 0.16),
        proj(7.45, 2.65, 0.16),
    ]
    rp_str = " ".join(f"{x:.1f},{y:.1f}" for x, y in rp)
    parts.append(f'<g filter="url(#s3-route-shadow)">')
    parts.append(f'<polyline points="{rp_str}" fill="none" stroke="{WHITE}" stroke-width="14.2" stroke-linecap="round" stroke-linejoin="round"/>')
    parts.append(f'<polyline points="{rp_str}" fill="none" stroke="{BATA}" stroke-width="8.6" stroke-linecap="round" stroke-linejoin="round"/>')
    parts.append("</g>")

    # Crisp white directional chevrons along straight corridor (angle=-30 deg iso north) & post-turn into R.402 (+30 deg iso east)
    for cy_v in (8.35, 7.25, 4.75, 3.65):
        chx, chy = proj(5.00, cy_v, 0.16)
        parts.append(route_chevron(chx, chy, -30.0, WHITE, 3.8, 2.1))
    for cx_v in (6.12, 6.82):
        chx, chy = proj(cx_v, 2.65, 0.16)
        parts.append(route_chevron(chx, chy, 30.0, WHITE, 3.8, 2.1))

    # Origin user pin cleanly at Lift L4 open sliding doorway entrance (5.00, 9.45)
    ux, uy = proj(5.00, 9.45, 0.20)
    parts.append(f'<circle cx="{ux:.1f}" cy="{uy:.1f}" r="14" fill="{BIRU_900}" fill-opacity="0.16"/>')
    parts.append(f'<circle cx="{ux:.1f}" cy="{uy:.1f}" r="7.8" fill="{BIRU_900}" stroke="{WHITE}" stroke-width="2.6"/>')

    # Single 90-deg right-turn waypoint node at corridor intersection (5.00, 2.65)
    tx, ty = proj(5.00, 2.65, 0.20)
    parts.append(f'<circle cx="{tx:.1f}" cy="{ty:.1f}" r="7.2" fill="{KUNYIT}" stroke="{WHITE}" stroke-width="2.4"/>')

    # Target arrival ring cleanly on unobstructed oak floor inside R.402 (7.45, 2.65)
    ex, ey = proj(7.45, 2.65, 0.20)
    parts.append(f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="14" fill="{BATA}" fill-opacity="0.20"/>')
    parts.append(f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="8.2" fill="{BATA}" stroke="{WHITE}" stroke-width="2.6"/>')

    # Floating Studio Callout Pills (zero overlap verified in screen space)
    def tag_3d(x: float, y: float, z: float, title: str, bg: str = WHITE, fg: str = BIRU_900, w: int = 82) -> str:
        px, py = proj(x, y, z)
        return (
            f'<g transform="translate({px - w/2:.1f}, {py - 13:.1f})" filter="url(#s3-pill-shadow)">'
            f'<rect x="0" y="0" width="{w}" height="25" rx="12.5" fill="{bg}"/>'
            f'<text x="{w/2}" y="16.5" text-anchor="middle" font-family="{GS_FONT}" font-size="11.5" font-weight="700" fill="{fg}">{title}</text>'
            f"</g>"
        )

    parts.append(tag_3d(1.9, 2.2, 1.48, "R. 401", WHITE, BIRU_900, 64))
    parts.append(tag_3d(8.15, 0.90, 1.88, "R. 402 · Tujuan", BATA, WHITE, 108))
    parts.append(tag_3d(1.8, 7.2, 1.38, "Musala L4", TONAL_GREEN, DAUN, 80))
    parts.append(tag_3d(4.60, 11.95, 0.08, "Lift L4", KUNYIT, BIRU_900, 64))
    parts.append(tag_3d(8.2, 6.4, 1.18, "Toilet L4", WHITE, BIRU_900, 72))
    parts.append(tag_3d(8.1, 10.3, 0.90, "Tangga EXIT", TONAL_GREEN, DAUN, 88))

    # Distance pill ("26 m") cleanly centered over open 26 m straight corridor (ZERO wall overlap!)
    dx, dy = proj(5.00, 6.00, 0.42)
    parts.append(
        f'<g filter="url(#s3-pill-shadow)">'
        f'<rect x="{dx - 25:.1f}" y="{dy - 11.5:.1f}" width="50" height="22" rx="11" fill="{BIRU_900}" stroke="{WHITE}" stroke-width="1.6"/>'
        f'<text x="{dx:.1f}" y="{dy + 3.5:.1f}" text-anchor="middle" font-family="{GS_FONT}" font-size="11" font-weight="700" fill="{KUNYIT_LIT}">26 m</text>'
        f"</g>"
    )

    return f'<svg class="s3-map-svg" viewBox="0 0 564 720" preserveAspectRatio="xMidYMid slice">{"".join(parts)}</svg>'


# =============================================================================
# LAYAR 4, 5, 8: WARM EDITORIAL ARCHITECTURAL 2D FLOORPLANS (EXACT DOORWAYS)
# =============================================================================
def contiguous_2d_floor4_minimap_svg() -> str:
    """Heading-up vertical warm CAD 2D mini-map for Layar 4 — 100% spatially synced with AR camera above:
    Lift L4 at bottom center opens upward into vertical corridor (x=218..306, center x=262);
    left side has Musala L4 & R. 401, right side has Tangga EXIT, Toilet L4, & R. 402 · Tujuan Anda;
    yellow view cone points STRAIGHT UP and solid terracotta chevron route makes ONE 90-deg RIGHT turn into R. 402."""
    stair_treads = "".join(
        f'<line x1="{332 + i * 10}" y1="302" x2="{332 + i * 10}" y2="342" stroke="{DAUN}" stroke-width="1.8" stroke-opacity="0.72"/>'
        for i in range(6)
    )
    chevrons = (
        route_chevron(262, 264, -90, WHITE, 4.0, 2.0)
        + route_chevron(262, 232, -90, WHITE, 4.0, 2.0)
        + route_chevron(262, 152, -90, WHITE, 4.0, 2.0)
        + route_chevron(262, 124, -90, WHITE, 4.0, 2.0)
        + route_chevron(296, 98, 0, WHITE, 4.0, 2.0)
        + route_chevron(330, 98, 0, WHITE, 4.0, 2.0)
    )
    return f"""
    <svg width="100%" height="100%" viewBox="0 0 524 374" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="s4-cone-up" x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stop-color="{KUNYIT}" stop-opacity="0.46"/>
          <stop offset="68%" stop-color="{KUNYIT}" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="{KUNYIT}" stop-opacity="0"/>
        </linearGradient>
        <filter id="s4-route-shadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" flood-color="#121F3D" flood-opacity="0.18"/>
        </filter>
      </defs>

      <!-- Warm editorial map background matching Layar 1..7 -->
      <rect x="0" y="0" width="524" height="374" fill="{MAP_BG}"/>
      <rect x="10" y="10" width="504" height="354" rx="12" fill="#FAF7F0" stroke="#2F3F5C" stroke-width="2.6"/>

      <!-- Seamless Vertical Central Corridor (x: 218..306, center x=262) -->
      <rect x="218" y="12" width="88" height="276" fill="#FAF7F0"/>
      <line x1="262" y1="24" x2="262" y2="282" stroke="#DFD8C9" stroke-width="1.2" stroke-dasharray="6 8"/>

      <!-- Top Left: R. 401 (on LEFT wall of corridor — matches AR camera!) -->
      <rect x="12" y="12" width="206" height="160" fill="{WHITE}"/>
      <circle cx="72" cy="92" r="22" fill="#F3EEE3" stroke="#C8BEA9" stroke-width="1.3"/>
      <circle cx="72" cy="61" r="5" fill="#D8CFBD"/>
      <circle cx="72" cy="123" r="5" fill="#D8CFBD"/>
      <circle cx="41" cy="92" r="5" fill="#D8CFBD"/>
      <circle cx="103" cy="92" r="5" fill="#D8CFBD"/>
      <text x="156" y="97" text-anchor="middle" font-family="{GS_FONT}" font-size="16" font-weight="700" fill="{BIRU_900}">R. 401</text>

      <!-- Top Right: R. 402 Target (on RIGHT wall of corridor — matches AR camera!) -->
      <rect x="306" y="12" width="206" height="160" fill="#FDF3D9"/>
      <line x1="312" y1="42" x2="506" y2="42" stroke="#ECD49A" stroke-width="0.9"/>
      <line x1="312" y1="84" x2="506" y2="84" stroke="#ECD49A" stroke-width="0.9"/>
      <line x1="312" y1="126" x2="506" y2="126" stroke="#ECD49A" stroke-width="0.9"/>
      <!-- Conference table neatly on right side so doorway & arrival floor x=306..412 are completely open -->
      <rect x="432" y="76" width="58" height="76" rx="8" fill="{WHITE}" stroke="#DFAF54" stroke-width="1.3"/>
      <rect x="418" y="88" width="8" height="16" rx="3" fill="#E6BE6C"/>
      <rect x="418" y="122" width="8" height="16" rx="3" fill="#E6BE6C"/>
      <rect x="496" y="88" width="8" height="16" rx="3" fill="#E6BE6C"/>
      <rect x="496" y="122" width="8" height="16" rx="3" fill="#E6BE6C"/>
      <text x="418" y="40" text-anchor="middle" font-family="{GS_FONT}" font-size="15.5" font-weight="700" fill="{BIRU_900}">R. 402</text>
      <text x="418" y="57" text-anchor="middle" font-family="{GS_FONT}" font-size="11.5" font-weight="700" fill="{BATA}">Tujuan Anda</text>

      <!-- Bottom Left: Musala L4 (facing central corridor) -->
      <rect x="12" y="172" width="206" height="190" fill="{TONAL_GREEN}"/>
      <rect x="34" y="212" width="54" height="16" rx="3" fill="#BFE4CE"/>
      <rect x="34" y="240" width="54" height="16" rx="3" fill="#BFE4CE"/>
      <rect x="34" y="268" width="54" height="16" rx="3" fill="#BFE4CE"/>
      <rect x="34" y="296" width="54" height="16" rx="3" fill="#BFE4CE"/>
      <text x="148" y="274" text-anchor="middle" font-family="{GS_FONT}" font-size="15" font-weight="700" fill="{DAUN}">Musala L4</text>

      <!-- Bottom Center: Lift L4 (aligned with corridor center x=262, open sliding door on TOP wall y=288!) -->
      <rect x="218" y="288" width="88" height="74" fill="#FBF5E6"/>
      <rect x="234" y="302" width="56" height="40" rx="6" fill="#F7D88B" stroke="#C98D19" stroke-width="1.3"/>
      <line x1="239" y1="307" x2="285" y2="337" stroke="#B67A0D" stroke-width="1.1" stroke-opacity="0.52"/>
      <line x1="285" y1="307" x2="239" y2="337" stroke="#B67A0D" stroke-width="1.1" stroke-opacity="0.52"/>
      <text x="262" y="357" text-anchor="middle" font-family="{GS_FONT}" font-size="12.5" font-weight="700" fill="{BIRU_900}">Lift L4</text>

      <!-- Middle Right: Toilet L4 -->
      <rect x="306" y="172" width="206" height="106" fill="#F3F0E9"/>
      <line x1="452" y1="192" x2="500" y2="192" stroke="#C8BEA9" stroke-width="1.6"/>
      <line x1="452" y1="224" x2="500" y2="224" stroke="#C8BEA9" stroke-width="1.6"/>
      <rect x="452" y="246" width="44" height="16" rx="4" fill="{WHITE}" stroke="#C8BEA9" stroke-width="1.1"/>
      <text x="384" y="230" text-anchor="middle" font-family="{GS_FONT}" font-size="14.5" font-weight="700" fill="{BIRU_900}">Toilet L4</text>

      <!-- Bottom Right: Tangga EXIT (matching Layar 3 South-East corner!) -->
      <rect x="306" y="278" width="206" height="84" fill="#E2F1E8"/>
      <rect x="326" y="298" width="66" height="48" rx="5" fill="{WHITE}" stroke="#7CC09D" stroke-width="1.3"/>
      {stair_treads}
      <rect x="406" y="302" width="46" height="21" rx="6" fill="{DAUN}"/>
      <text x="429" y="316" text-anchor="middle" font-family="{GS_FONT}" font-size="10" font-weight="700" fill="{WHITE}">EXIT</text>
      <text x="444" y="344" text-anchor="middle" font-family="{GS_FONT}" font-size="12.5" font-weight="700" fill="{DAUN}">Tangga Timur</text>

      <!-- Open Doorway Thresholds (Lift L4 top sliding door & R.402 left open doorway) -->
      <rect x="236" y="284" width="52" height="8" fill="#FAF7F0"/>
      <rect x="302" y="66" width="8" height="52" fill="#FAF7F0"/>

      <!-- Contiguous Structural Shared Interior Walls -->
      <!-- Horizontal room dividers -->
      <line x1="10" y1="172" x2="218" y2="172" stroke="#2F3F5C" stroke-width="2.6"/>
      <line x1="306" y1="172" x2="514" y2="172" stroke="#2F3F5C" stroke-width="2.6"/>
      <line x1="306" y1="278" x2="514" y2="278" stroke="#2F3F5C" stroke-width="2.6"/>
      <!-- Left vertical corridor wall (R.401 door gap 78..112, Musala door gap 214..250) -->
      <line x1="218" y1="10" x2="218" y2="78" stroke="#2F3F5C" stroke-width="2.6"/>
      <line x1="218" y1="112" x2="218" y2="214" stroke="#2F3F5C" stroke-width="2.6"/>
      <line x1="218" y1="250" x2="218" y2="364" stroke="#2F3F5C" stroke-width="2.6"/>
      <!-- Right vertical corridor wall (R.402 WIDE OPEN gap 66..118, Toilet gap 208..242) -->
      <line x1="306" y1="10" x2="306" y2="66" stroke="#2F3F5C" stroke-width="2.6"/>
      <line x1="306" y1="118" x2="306" y2="208" stroke="#2F3F5C" stroke-width="2.6"/>
      <line x1="306" y1="242" x2="306" y2="364" stroke="#2F3F5C" stroke-width="2.6"/>
      <!-- Lift L4 north wall with double sliding opening x=236..288 -->
      <line x1="218" y1="288" x2="236" y2="288" stroke="#2F3F5C" stroke-width="2.6"/>
      <line x1="288" y1="288" x2="306" y2="288" stroke="#2F3F5C" stroke-width="2.6"/>

      <!-- Real Double-Leaf Retracted Sliding Elevator Doors on Lift L4 (x=236..288, y=288) -->
      <line x1="236" y1="288" x2="288" y2="288" stroke="#D5C8AE" stroke-width="1" stroke-dasharray="3 3"/>
      <rect x="236" y="285" width="12" height="6" rx="1.5" fill="#C98D19" stroke="#2F3F5C" stroke-width="1.1"/>
      <rect x="276" y="285" width="12" height="6" rx="1.5" fill="#C98D19" stroke="#2F3F5C" stroke-width="1.1"/>

      <!-- Architectural Door Leaves & Swing Arcs (ZERO collision with route!) -->
      <!-- R.401 door hinged at far/north jamb (218, 78) swinging inward left -->
      <line x1="218" y1="78" x2="188" y2="78" stroke="#6E84A8" stroke-width="2" stroke-linecap="round"/>
      <path d="M188,78 A30,30 0 0,0 218,108" fill="none" stroke="#8CA0BF" stroke-width="1.1" stroke-dasharray="3 3"/>
      <!-- R.402 door hinged at FAR/NORTH jamb (306, 66) swinging 65-deg INWARD right to (337, 80) — matches Layar 3, 4 atas, 6! -->
      <line x1="306" y1="66" x2="337" y2="80" stroke="{DAUN}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M337,80 A34,34 0 0,1 306,100" fill="none" stroke="{DAUN}" stroke-opacity="0.48" stroke-width="1.1" stroke-dasharray="3 3"/>
      <!-- Musala L4 door -->
      <line x1="218" y1="214" x2="188" y2="214" stroke="#5E9E7B" stroke-width="2" stroke-linecap="round"/>
      <path d="M188,214 A30,30 0 0,0 218,244" fill="none" stroke="#7EB899" stroke-width="1.1" stroke-dasharray="3 3"/>
      <!-- Toilet L4 door -->
      <line x1="306" y1="208" x2="334" y2="208" stroke="#8C99AE" stroke-width="2" stroke-linecap="round"/>
      <path d="M334,208 A28,28 0 0,1 306,236" fill="none" stroke="#A6B2C4" stroke-width="1.1" stroke-dasharray="3 3"/>

      <!-- Heading-Up View Cone pointing STRAIGHT UP corridor between R.401 (left) and R.402 (right)! -->
      <polygon points="262,188 224,96 300,96" fill="url(#s4-cone-up)"/>

      <!-- Unified Solid Route Ribbon (#D2532B + White Casing + Soft Shadow + White Chevrons): Straight UP -> ONE 90-deg RIGHT Turn! -->
      <g filter="url(#s4-route-shadow)">
        <polyline points="262,312 262,98 362,98" fill="none" stroke="{WHITE}" stroke-width="13.5" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline points="262,312 262,98 362,98" fill="none" stroke="{BATA}" stroke-width="7.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      {chevrons}

      <!-- Turn waypoint node -->
      <circle cx="262" cy="98" r="6.2" fill="{KUNYIT}" stroke="{WHITE}" stroke-width="2.2"/>
      <!-- User live heading dot centered in corridor looking STRAIGHT UP -->
      <circle cx="262" cy="188" r="14" fill="{BIRU_900}" fill-opacity="0.16"/>
      <circle cx="262" cy="188" r="8.2" fill="{BIRU_900}" stroke="{WHITE}" stroke-width="2.8"/>
      <!-- Destination dot cleanly inside open R.402 oak floor -->
      <circle cx="362" cy="98" r="13.5" fill="{BATA}" fill-opacity="0.20"/>
      <circle cx="362" cy="98" r="8.2" fill="{BATA}" stroke="{WHITE}" stroke-width="2.8"/>
    </svg>
    """


def contiguous_2d_floor1_svg() -> str:
    """Full-bleed warm architectural 2D floorplan of Lantai 1 for Layar 5.
    Lift Utama L1 features a realistic double-leaf sliding door on its LEFT corridor-facing wall (x=300),
    allowing ONE clean 90-degree right turn straight from Pintu Utama L1 into the open lift."""
    stair_treads = "".join(
        f'<line x1="{38 + i * 12}" y1="354" x2="{38 + i * 12}" y2="412" stroke="{DAUN}" stroke-width="2" stroke-opacity="0.78"/>'
        for i in range(8)
    )
    chevrons = (
        route_chevron(250, 586, -90, WHITE, 4.2, 2.1)
        + route_chevron(250, 536, -90, WHITE, 4.2, 2.1)
        + route_chevron(250, 434, -90, WHITE, 4.2, 2.1)
        + route_chevron(284, 386, 0, WHITE, 4.2, 2.1)
        + route_chevron(318, 386, 0, WHITE, 4.2, 2.1)
    )
    return f"""
    <svg class="s5-map-svg" viewBox="0 0 524 708" preserveAspectRatio="xMidYMid meet">
      <defs>
        <filter id="s5-route-shadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.4" flood-color="#121F3D" flood-opacity="0.18"/>
        </filter>
      </defs>
      <rect x="0" y="0" width="524" height="708" fill="{MAP_BG}"/>
      <!-- Warm architectural floorplate matching Layar 1..7 -->
      <rect x="10" y="10" width="504" height="688" rx="14" fill="#FAF7F0" stroke="#2F3F5C" stroke-width="2.8"/>

      <!-- Seamless T-Corridor & Entry Vestibule Floor -->
      <rect x="12" y="218" width="500" height="78" fill="#FAF7F0"/>
      <rect x="200" y="218" width="100" height="478" fill="#FAF7F0"/>
      <rect x="12" y="514" width="500" height="182" fill="#FAF7F0"/>
      <line x1="250" y1="254" x2="250" y2="620" stroke="#E5DEC9" stroke-width="1.2" stroke-dasharray="6 8"/>

      <!-- Top Left: Resepsionis -->
      <rect x="12" y="12" width="238" height="206" fill="#F2EFE8"/>
      <path d="M46,174 Q132,126 218,174" fill="none" stroke="{BIRU_900}" stroke-width="12" stroke-linecap="round"/>
      <circle cx="132" cy="138" r="6.8" fill="{KUNYIT}" stroke="{WHITE}" stroke-width="2.2"/>
      <text x="132" y="96" text-anchor="middle" font-family="{GS_FONT}" font-size="16.5" font-weight="700" fill="{BIRU_900}">Resepsionis</text>
      <text x="132" y="116" text-anchor="middle" font-family="{GS_FONT}" font-size="12" font-weight="600" fill="{BETON}">Meja Informasi L1</text>

      <!-- Top Right: Ruang Tunggu -->
      <rect x="250" y="12" width="262" height="206" fill="{WHITE}"/>
      <rect x="278" y="128" width="90" height="20" rx="6" fill="#EFEAE0"/>
      <rect x="384" y="128" width="90" height="20" rx="6" fill="#EFEAE0"/>
      <rect x="278" y="160" width="90" height="20" rx="6" fill="#EFEAE0"/>
      <rect x="384" y="160" width="90" height="20" rx="6" fill="#EFEAE0"/>
      <text x="381" y="96" text-anchor="middle" font-family="{GS_FONT}" font-size="16.5" font-weight="700" fill="{BIRU_900}">Ruang Tunggu</text>

      <!-- Lower Left: Tangga Darurat -->
      <rect x="12" y="296" width="188" height="218" fill="{TONAL_GREEN}"/>
      <rect x="30" y="352" width="102" height="62" rx="6" fill="{WHITE}" stroke="#7CC09D" stroke-width="1.5"/>
      {stair_treads}
      <rect x="140" y="352" width="46" height="24" rx="6" fill="{DAUN}"/>
      <text x="163" y="368" text-anchor="middle" font-family="{GS_FONT}" font-size="10.5" font-weight="700" fill="{WHITE}">EXIT</text>
      <text x="106" y="458" text-anchor="middle" font-family="{GS_FONT}" font-size="14.5" font-weight="700" fill="{DAUN}">Tangga Darurat</text>

      <!-- Lower Right: Lift Utama L1 (Sliding Door on LEFT wall x=300 facing main corridor!) -->
      <rect x="300" y="296" width="212" height="218" fill="#FDF3D9"/>
      <!-- Elevator Cabin aligned symmetrically with left sliding door center y=386 -->
      <rect x="366" y="344" width="94" height="84" rx="10" fill="{KUNYIT}" stroke="#C98D19" stroke-width="1.4"/>
      <line x1="374" y1="352" x2="452" y2="420" stroke="#B67A0D" stroke-width="1.3" stroke-opacity="0.48"/>
      <line x1="452" y1="352" x2="374" y2="420" stroke="#B67A0D" stroke-width="1.3" stroke-opacity="0.48"/>
      <rect x="396" y="367" width="34" height="38" rx="6" fill="{WHITE}"/>
      <polygon points="413,374 405,383 421,383" fill="{BIRU_900}"/>
      <polygon points="413,398 405,389 421,389" fill="{BIRU_900}"/>
      <text x="412" y="464" text-anchor="middle" font-family="{GS_FONT}" font-size="15.5" font-weight="700" fill="{BIRU_900}">Lift Utama L1</text>
      <text x="412" y="482" text-anchor="middle" font-family="{GS_FONT}" font-size="11.5" font-weight="600" fill="{KUNYIT_700}">Akses L1 ke L5</text>

      <!-- Contiguous Structural Shared Interior Walls -->
      <line x1="250" y1="12" x2="250" y2="218" stroke="#2F3F5C" stroke-width="2.8"/>
      <line x1="12" y1="218" x2="158" y2="218" stroke="#2F3F5C" stroke-width="2.8"/>
      <line x1="202" y1="218" x2="288" y2="218" stroke="#2F3F5C" stroke-width="2.8"/>
      <line x1="332" y1="218" x2="512" y2="218" stroke="#2F3F5C" stroke-width="2.8"/>

      <line x1="12" y1="296" x2="200" y2="296" stroke="#2F3F5C" stroke-width="2.8"/>
      <line x1="200" y1="296" x2="200" y2="316" stroke="#2F3F5C" stroke-width="2.8"/>
      <line x1="200" y1="358" x2="200" y2="514" stroke="#2F3F5C" stroke-width="2.8"/>
      <line x1="12" y1="514" x2="200" y2="514" stroke="#2F3F5C" stroke-width="2.8"/>

      <!-- Lift Utama L1 Walls: SOLID top wall, OPEN double-leaf sliding door on LEFT wall y=354..418! -->
      <line x1="300" y1="296" x2="512" y2="296" stroke="#2F3F5C" stroke-width="2.8"/>
      <line x1="300" y1="296" x2="300" y2="354" stroke="#2F3F5C" stroke-width="2.8"/>
      <line x1="300" y1="418" x2="300" y2="514" stroke="#2F3F5C" stroke-width="2.8"/>
      <line x1="300" y1="514" x2="512" y2="514" stroke="#2F3F5C" stroke-width="2.8"/>

      <!-- Real Double-Leaf Sliding Elevator Doors on LEFT wall of Lift Utama L1 (x=300, y=354..418) -->
      <rect x="296" y="354" width="8" height="64" fill="#FAF7F0"/>
      <line x1="300" y1="354" x2="300" y2="418" stroke="#D5C8AE" stroke-width="1.1" stroke-dasharray="3 3"/>
      <rect x="297" y="354" width="6" height="14" rx="1.5" fill="#C98D19" stroke="#2F3F5C" stroke-width="1.1"/>
      <rect x="297" y="404" width="6" height="14" rx="1.5" fill="#C98D19" stroke="#2F3F5C" stroke-width="1.1"/>

      <!-- Top Room Doorway Swing Arcs (NO wooden swing door on Lift!) -->
      <line x1="158" y1="218" x2="158" y2="184" stroke="#6E84A8" stroke-width="2" stroke-linecap="round"/>
      <path d="M158,184 A34,34 0 0,1 192,218" fill="none" stroke="#8CA0BF" stroke-width="1.2" stroke-dasharray="3 3"/>
      <line x1="288" y1="218" x2="288" y2="184" stroke="#6E84A8" stroke-width="2" stroke-linecap="round"/>
      <path d="M288,184 A34,34 0 0,1 322,218" fill="none" stroke="#8CA0BF" stroke-width="1.2" stroke-dasharray="3 3"/>

      <!-- Gerbang Akses Turnstiles (open central passage x=210..290) -->
      <rect x="12" y="556" width="110" height="9" rx="3" fill="#4C5E7E"/>
      <rect x="378" y="556" width="70" height="9" rx="3" fill="#4C5E7E"/>
      <rect x="138" y="554" width="24" height="12" rx="4" fill="#4C5E7E"/>
      <rect x="186" y="554" width="24" height="12" rx="4" fill="#4C5E7E"/>
      <rect x="290" y="554" width="24" height="12" rx="4" fill="#4C5E7E"/>
      <rect x="338" y="554" width="24" height="12" rx="4" fill="#4C5E7E"/>
      <text x="26" y="544" font-family="{GS_FONT}" font-size="12" font-weight="600" fill="{BETON}">Gerbang Utama</text>

      <!-- Pintu Utama L1 Entrance Pill -->
      <rect x="162" y="630" width="176" height="44" rx="22" fill="{BIRU_900}"/>
      <text x="250" y="657" text-anchor="middle" font-family="{GS_FONT}" font-size="14.5" font-weight="700" fill="{WHITE}">Pintu Utama L1</text>

      <!-- Unified Solid Route Ribbon (#D2532B + White Casing + Chevrons): Straight North -> ONE 90-deg Right Turn -> Direct into Lift Utama L1! -->
      <g filter="url(#s5-route-shadow)">
        <polyline points="250,628 250,386 350,386" fill="none" stroke="{WHITE}" stroke-width="14.5" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline points="250,628 250,386 350,386" fill="none" stroke="{BATA}" stroke-width="8.6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      {chevrons}
      <!-- Origin dot -->
      <circle cx="250" cy="628" r="9" fill="{BIRU_900}" stroke="{WHITE}" stroke-width="2.8"/>
      <!-- Single clean 90-deg turn waypoint -->
      <circle cx="250" cy="386" r="7.2" fill="{KUNYIT}" stroke="{WHITE}" stroke-width="2.4"/>
      <!-- Destination arrival ring right inside Lift Utama L1 sliding entrance -->
      <circle cx="350" cy="386" r="14" fill="{BATA}" fill-opacity="0.22"/>
      <circle cx="350" cy="386" r="9" fill="{BATA}" stroke="{WHITE}" stroke-width="2.8"/>

      <!-- Distance badge cleanly centered inside the open central corridor (24px clear from both walls!) -->
      <rect x="224" y="468" width="52" height="23" rx="11.5" fill="{BIRU_900}" stroke="{WHITE}" stroke-width="2"/>
      <text x="250" y="483.5" text-anchor="middle" font-family="{GS_FONT}" font-size="11.5" font-weight="700" fill="{KUNYIT_LIT}">22 m</text>
    </svg>
    """


def contiguous_2d_emergency_svg() -> str:
    """High-contrast dark vector architectural floor plan for Layar 8 Real-App Dark Wayfinding HUD.
    User dot sits cleanly at the start of Koridor Selatan (148, 316) with yellow heading cone pointing
    STRAIGHT EAST (+x) aligned with the active 14 m corridor chevron route toward Tangga Timur."""
    treads = "".join(
        f'<line x1="300" y1="{392 + i * 9}" x2="346" y2="{392 + i * 9}" stroke="#6EE7B7" stroke-width="1.8" stroke-opacity="0.76"/>'
        for i in range(9)
    )
    chevrons = (
        '<path d="M192,311.5 l5.5,4.5 -5.5,4.5" stroke="#121F3D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
        '<path d="M220,311.5 l5.5,4.5 -5.5,4.5" stroke="#121F3D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
        '<path d="M298,311.5 l5.5,4.5 -5.5,4.5" stroke="#121F3D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
        '<path d="M332,311.5 l5.5,4.5 -5.5,4.5" stroke="#121F3D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
        '<path d="M367.5,356 l4.5,5.5 4.5,-5.5" stroke="#121F3D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
    )
    return f"""
    <svg class="s8-map-svg" viewBox="0 0 516 580" preserveAspectRatio="xMidYMid slice" fill="none">
      <defs>
        <pattern id="s8-blocked-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="12" stroke="{BATA}" stroke-width="2.2" stroke-opacity="0.22"/>
        </pattern>
        <linearGradient id="s8-heading-cone" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stop-color="{KUNYIT}" stop-opacity="0.62"/>
          <stop offset="65%" stop-color="{KUNYIT}" stop-opacity="0.24"/>
          <stop offset="100%" stop-color="{KUNYIT}" stop-opacity="0"/>
        </linearGradient>
        <radialGradient id="s8-exit-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#1F6E4A" stop-opacity="0.46"/>
          <stop offset="100%" stop-color="#1F6E4A" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="516" height="580" fill="#0B142B"/>
      <rect x="20" y="16" width="476" height="492" rx="8" fill="#0F1C3A" stroke="#243C6E" stroke-width="3"/>

      <rect x="22" y="18" width="218" height="114" fill="#122144"/>
      <rect x="240" y="18" width="254" height="114" fill="#111F40"/>
      <rect x="64" y="54" width="66" height="42" rx="4" fill="#162952" stroke="#1E3568" stroke-width="1.2"/>
      <rect x="320" y="48" width="96" height="48" rx="4" fill="#162952" stroke="#1E3568" stroke-width="1.2"/>
      <text x="152" y="120" text-anchor="middle" font-family="{GS_FONT}" font-size="12" font-weight="600" fill="#4B6699">R. 401</text>

      <rect x="22" y="278" width="472" height="76" fill="#172952"/>
      <line x1="48" y1="316" x2="468" y2="316" stroke="#263F76" stroke-width="1.2" stroke-dasharray="6 8"/>

      <rect x="22" y="132" width="248" height="146" fill="#132349"/>
      <rect x="64" y="168" width="84" height="50" rx="6" fill="#1A2F5E" stroke="#28447E" stroke-width="1.3"/>
      <rect x="76" y="156" width="18" height="7" rx="3" fill="#213A70"/>
      <rect x="114" y="156" width="18" height="7" rx="3" fill="#213A70"/>
      <rect x="76" y="224" width="18" height="7" rx="3" fill="#213A70"/>
      <rect x="114" y="224" width="18" height="7" rx="3" fill="#213A70"/>
      <text x="206" y="196" text-anchor="middle" font-family="{GS_FONT}" font-size="17" font-weight="700" fill="{KERTAS_50}">R. 402</text>
      <text x="206" y="216" text-anchor="middle" font-family="{GS_FONT}" font-size="11.5" font-weight="500" fill="#89A5D1">Ruang Rapat</text>

      <rect x="270" y="132" width="224" height="146" fill="#1A192D"/>
      <rect x="270" y="132" width="224" height="146" fill="url(#s8-blocked-hatch)"/>
      <rect x="328" y="150" width="90" height="78" rx="6" fill="#15182B" stroke="{BATA}" stroke-opacity="0.58" stroke-width="1.6"/>
      <line x1="363" y1="179" x2="383" y2="199" stroke="{BATA}" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="383" y1="179" x2="363" y2="199" stroke="{BATA}" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="316" y="236" width="114" height="24" rx="12" fill="#221728" stroke="{BATA}" stroke-opacity="0.72" stroke-width="1.2"/>
      <text x="373" y="252" text-anchor="middle" font-family="{GS_FONT}" font-size="11.5" font-weight="700" fill="{BATA_100}">Lift Diblokir</text>

      <rect x="22" y="354" width="254" height="152" fill="#122144"/>
      <rect x="62" y="388" width="58" height="15" rx="3" fill="#192D5A" stroke="#243E74" stroke-width="1.1"/>
      <rect x="62" y="412" width="58" height="15" rx="3" fill="#192D5A" stroke="#243E74" stroke-width="1.1"/>
      <rect x="62" y="436" width="58" height="15" rx="3" fill="#192D5A" stroke="#243E74" stroke-width="1.1"/>
      <text x="192" y="428" text-anchor="middle" font-family="{GS_FONT}" font-size="15.5" font-weight="600" fill="#89A5D1">Musala</text>
      <text x="192" y="446" text-anchor="middle" font-family="{GS_FONT}" font-size="11.5" font-weight="500" fill="#5D78A8">Lantai 4</text>

      <rect x="276" y="354" width="218" height="152" fill="#112A2F"/>
      <ellipse cx="376" cy="430" rx="92" ry="68" fill="url(#s8-exit-glow)"/>
      <rect x="276" y="354" width="218" height="152" fill="#1F6E4A" fill-opacity="0.18" stroke="#2FA36B" stroke-width="2"/>
      <rect x="294" y="380" width="58" height="92" rx="5" fill="#0D1E26" stroke="#2FA36B" stroke-width="1.5"/>
      {treads}
      <rect x="364" y="422" width="84" height="28" rx="8" fill="#1F6E4A" stroke="#6EE7B7" stroke-width="1.2"/>
      <path d="M375,430 h8.5 v12 h-8.5 M380.5,436 h6.5 m0,0 -2.4,-2.4 m2.4,2.4 -2.4,2.4" stroke="{KERTAS_50}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="418" y="441" text-anchor="middle" font-family="{GS_FONT}" font-size="12.5" font-weight="700" fill="{KERTAS_50}">EXIT</text>
      <text x="406" y="470" text-anchor="middle" font-family="{GS_FONT}" font-size="13" font-weight="700" fill="#A7F3D0">Tangga Timur</text>

      <line x1="240" y1="18" x2="240" y2="132" stroke="#2E4A84" stroke-width="2.6"/>
      <line x1="22" y1="132" x2="494" y2="132" stroke="#2E4A84" stroke-width="2.8"/>
      <line x1="270" y1="132" x2="270" y2="278" stroke="#2E4A84" stroke-width="3"/>
      <line x1="276" y1="354" x2="276" y2="506" stroke="#2FA36B" stroke-width="2.8"/>

      <line x1="20" y1="278" x2="120" y2="278" stroke="#365594" stroke-width="3.2"/>
      <line x1="162" y1="278" x2="496" y2="278" stroke="#365594" stroke-width="3.2"/>
      <!-- Subtle architectural slate door leaf on R.402 (does NOT mimic yellow heading cone!) -->
      <line x1="120" y1="278" x2="120" y2="246" stroke="#4D6CA8" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M120,246 A32,32 0 0,1 152,278" fill="none" stroke="#4D6CA8" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="3 3"/>

      <line x1="20" y1="354" x2="176" y2="354" stroke="#365594" stroke-width="3.2"/>
      <line x1="210" y1="354" x2="348" y2="354" stroke="#365594" stroke-width="3.2"/>
      <line x1="396" y1="354" x2="496" y2="354" stroke="#2FA36B" stroke-width="3.2"/>
      <line x1="396" y1="354" x2="396" y2="386" stroke="#6EE7B7" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M396,386 A32,32 0 0,1 364,354" fill="none" stroke="#6EE7B7" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="3 3"/>

      <text x="64" y="345" font-family="{GS_FONT}" font-size="11.5" font-weight="600" fill="#7D9AC9">Koridor Selatan</text>

      <line x1="64" y1="508" x2="170" y2="508" stroke="#4D6CA8" stroke-width="4"/>
      <line x1="206" y1="508" x2="312" y2="508" stroke="#4D6CA8" stroke-width="4"/>
      <line x1="348" y1="508" x2="452" y2="508" stroke="#2FA36B" stroke-width="4"/>

      <!-- Faded traversed exit trail from R.402 doorway into start of Koridor Selatan -->
      <path d="M141,264 L141,308 Q141,316 148,316" fill="none" stroke="{KUNYIT}" stroke-opacity="0.34" stroke-width="6" stroke-dasharray="6 5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="141" cy="264" r="3.8" fill="{KUNYIT}" fill-opacity="0.48"/>

      <!-- East-Facing Yellow Heading Cone underneath active corridor ribbon -->
      <g transform="translate(148, 316)">
        <path d="M0,0 L62,-25 A68,68 0 0,1 62,25 Z" fill="url(#s8-heading-cone)"/>
      </g>

      <!-- Active Glowing Evacuation Path straight EAST 14 m -> Right turn 6 m into Tangga Timur -->
      <path d="M148,316 L362,316 Q372,316 372,326 L372,396" fill="none" stroke="{KUNYIT}" stroke-opacity="0.24" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M148,316 L362,316 Q372,316 372,326 L372,396" fill="none" stroke="{KUNYIT}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      {chevrons}

      <rect x="236" y="294" width="46" height="20" rx="10" fill="#0E1A36" stroke="{KUNYIT}" stroke-width="1.3"/>
      <text x="259" y="308" text-anchor="middle" font-family="{GS_FONT}" font-size="11" font-weight="700" fill="{KUNYIT}">14 m</text>

      <rect x="394" y="366" width="38" height="20" rx="10" fill="#0D2421" stroke="#6EE7B7" stroke-width="1.2"/>
      <text x="413" y="380" text-anchor="middle" font-family="{GS_FONT}" font-size="11" font-weight="700" fill="#A7F3D0">6 m</text>

      <!-- Live User Position cleanly at start of Koridor Selatan (148, 316) -->
      <g transform="translate(148, 316)">
        <circle cx="0" cy="0" r="14" fill="{BATA}" fill-opacity="0.26"/>
        <circle cx="0" cy="0" r="8.5" fill="{BATA}" stroke="{KERTAS_50}" stroke-width="2.8"/>
      </g>

      <circle cx="372" cy="396" r="10.5" fill="#1F6E4A" stroke="{KERTAS_50}" stroke-width="2.6"/>
      <path d="M368,396 l3,3 5.5,-6" stroke="{KERTAS_50}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    """


def qr_matrix_svg(size_px: int = 90) -> str:
    """Crisp 21x21 Version-1 QR matrix SVG on soft studio backing."""
    n = 21
    grid = [[0] * n for _ in range(n)]

    def set_finder(r0: int, c0: int) -> None:
        for r in range(7):
            for c in range(7):
                on = (r in (0, 6) or c in (0, 6)) or (2 <= r <= 4 and 2 <= c <= 4)
                grid[r0 + r][c0 + c] = 1 if on else 0

    set_finder(0, 0)
    set_finder(0, n - 7)
    set_finder(n - 7, 0)

    for i in range(8, n - 8):
        val = 1 if i % 2 == 0 else 0
        grid[6][i] = val
        grid[i][6] = val

    for r in range(-2, 3):
        for c in range(-2, 3):
            on = (abs(r) == 2 or abs(c) == 2) or (r == 0 and c == 0)
            grid[14 + r][14 + c] = 1 if on else 0

    for r in range(n):
        for c in range(n):
            in_tl = r < 8 and c < 8
            in_tr = r < 8 and c >= n - 8
            in_bl = r >= n - 8 and c < 8
            in_al = 12 <= r <= 16 and 12 <= c <= 16
            in_ctr = 8 <= r <= 12 and 8 <= c <= 12
            if in_tl or in_tr or in_bl or in_al or in_ctr or r == 6 or c == 6:
                continue
            h = (r * 37 + c * 17 + (r ^ c) * 13) % 11
            grid[r][c] = 1 if h in (0, 2, 3, 5, 7, 9) else 0

    pad = 9.0
    cell = (104.0 - 2 * pad) / n
    rects = [f'<rect x="0" y="0" width="104" height="104" rx="14" fill="{CANVAS_BG}"/>']
    for r in range(n):
        for c in range(n):
            if grid[r][c]:
                col = BATA if (r < 7 and c >= n - 7) else BIRU_900
                x = pad + c * cell
                y = pad + r * cell
                rects.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{cell * 0.90:.2f}" height="{cell * 0.90:.2f}" rx="0.7" fill="{col}"/>')
    rects.append(f'<rect x="41" y="41" width="22" height="22" rx="6" fill="{WHITE}"/>')
    rects.append(f'<rect x="46" y="46" width="12" height="12" rx="3.2" fill="{BIRU}"/>')
    rects.append(f'<circle cx="52" cy="52" r="2.8" fill="{KUNYIT}"/>')
    return f'<svg width="{size_px}" height="{size_px}" viewBox="0 0 104 104" fill="none" style="flex-shrink:0; display:block;">{"".join(rects)}</svg>'


# =============================================================================
# OFFICIAL ARAHIN GSM HEADER BAND & UNCLIPPED POP-OUT BALLOON FOOTER BAND
# =============================================================================
def gsm_header_band(title: str, subtitle: str, badge_label: str) -> str:
    crane_b64 = b64_file(LOGOS_DIR / "logo-hackvidia-crane.png")
    return f"""
    <header class="gsm-hdr">
      <svg class="hdr-bg-svg" viewBox="0 0 2960 144" preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="2960" height="144" fill="{KERTAS}"/>
        <polygon points="0,0 1320,0 1380,72 1320,144 0,144" fill="{HDR_RIBBON}"/>
        <polygon points="1548,144 1548,26 1612,26 1612,144" fill="{BIRU_900}"/>
        <polygon points="1612,26 1644,16 1644,144 1612,144" fill="#0B1328"/>
        <rect x="1564" y="42" width="14" height="14" fill="{LANGIT_PALE}" fill-opacity="0.7"/>
        <rect x="1586" y="42" width="14" height="14" fill="{LANGIT_PALE}" fill-opacity="0.7"/>
        <rect x="1564" y="68" width="14" height="14" fill="{KUNYIT}" fill-opacity="0.75"/>
        <rect x="1586" y="68" width="14" height="14" fill="{LANGIT_PALE}" fill-opacity="0.5"/>
        <polygon points="1450,144 1450,42 1508,42 1508,144" fill="{LANGIT}"/>
        <polygon points="1508,42 1536,52 1536,144 1508,144" fill="{LANGIT_MID}"/>
        <polygon points="1450,42 1478,32 1536,52 1508,42" fill="{KERTAS_50}"/>
        <rect x="1464" y="60" width="11" height="14" fill="{WHITE}" fill-opacity="0.8"/>
        <rect x="1484" y="60" width="11" height="14" fill="{WHITE}" fill-opacity="0.8"/>
        <rect x="1464" y="84" width="11" height="14" fill="{WHITE}" fill-opacity="0.8"/>
        <rect x="1484" y="84" width="11" height="14" fill="{WHITE}" fill-opacity="0.8"/>
        <rect x="1418" y="114" width="6" height="30" fill="{BIRU_900}"/>
        <circle cx="1421" cy="96" r="24" fill="{DAUN_LIGHT}"/>
        <path d="M1421,72 A24,24 0 0,1 1421,120 Z" fill="{DAUN_GSM}"/>
        <polygon points="1632,144 1632,56 1692,56 1692,144" fill="{BATA}"/>
        <polygon points="1692,56 1718,66 1718,144 1692,144" fill="{BATA_700}"/>
        <rect x="1646" y="72" width="13" height="13" fill="{KUNYIT_100}"/>
        <rect x="1666" y="72" width="13" height="13" fill="{KUNYIT_100}"/>
        <rect x="1646" y="96" width="13" height="13" fill="{KUNYIT_100}"/>
        <rect x="1666" y="96" width="13" height="13" fill="{KUNYIT_100}"/>
        <polygon points="1712,144 1712,48 1762,48 1762,144" fill="{JAMBU}"/>
        <polygon points="1768,144 1768,62 1824,62 1824,144" fill="{KUNYIT}"/>
        <polygon points="1824,62 1848,72 1848,144 1824,144" fill="{KUNYIT_700}"/>
        <rect x="1782" y="80" width="11" height="13" fill="{KERTAS_50}"/>
        <rect x="1800" y="80" width="11" height="13" fill="{KERTAS_50}"/>
        <rect x="1844" y="86" width="44" height="58" fill="{BIRU}"/>
        <polygon points="1912,0 1966,0 2022,72 1966,144 1912,144 1968,72" fill="{KUNYIT}"/>
        <polygon points="1966,0 2020,0 2076,72 2020,144 1966,144 2022,72" fill="{BATA}"/>
        <polygon points="2020,0 2960,0 2960,144 2020,144 2076,72" fill="{NAVY_HDR}"/>
        <rect x="0" y="140" width="2960" height="4" fill="{KERTAS_200}"/>
      </svg>

      <div class="hdr-overlay">
        <div class="hdr-left">
          {logo_tumpuk_svg(82)}
          <div>
            <div class="hdr-brand-line">
              <span class="hdr-arahin"><span style="color:{BIRU};">ARAH</span><span style="color:{BATA};">IN</span></span>
              <span class="hdr-sep">·</span>
              <span class="hdr-sheet-title">{html.escape(title)}</span>
            </div>
            <div class="hdr-sub">{html.escape(subtitle)}</div>
          </div>
        </div>

        <div class="hdr-right">
          <span class="hdr-mono">{html.escape(badge_label)}</span>
          <div class="hdr-crane-medallion">
            <img src="{crane_b64}" alt="Hackvidia" />
          </div>
        </div>
      </div>
    </header>
    """


def gsm_footer_band(balloon_file: str = "balloon-0.png") -> str:
    balloon_b64 = b64_file(BANDS_DIR / balloon_file)
    return f"""
    <footer class="gsm-ftr">
      <svg width="2960" height="84" viewBox="0 0 2960 84" preserveAspectRatio="xMidYMid slice" style="overflow:visible; display:block;">
        <rect x="0" y="0" width="2960" height="4" fill="{KERTAS_200}"/>
        <rect x="0" y="4" width="2960" height="80" fill="{KERTAS_50}"/>

        <rect x="0" y="4" width="80" height="80" fill="{BIRU_900}"/>
        <path d="M80,84 L0,84 A80,80 0 0,1 80,4 Z" fill="{WHITE}"/>
        <circle cx="20" cy="24" r="10" fill="{KUNYIT}"/>

        <rect x="80" y="4" width="80" height="80" fill="{BATA}"/>
        <circle cx="120" cy="44" r="24" fill="{KUNYIT}"/>

        <rect x="160" y="4" width="80" height="80" fill="{BIRU}"/>
        <path d="M160,4 L240,4 A80,80 0 0,1 160,84 Z" fill="{LANGIT}"/>

        <rect x="240" y="4" width="80" height="80" fill="{DAUN_GSM}"/>
        <circle cx="280" cy="44" r="18" fill="{KERTAS}"/>

        <text x="358" y="53" font-family="Hubot Sans, sans-serif" font-size="28" font-weight="800" fill="{BIRU_900}">
          Tim MBOYZ · Institut Teknologi Sepuluh Nopember
        </text>

        <polygon points="1340,84 1430,38 1560,38 1560,22 1700,22 1700,32 1840,32 1840,16 1980,16 1980,30 2120,30 2120,14 2270,14 2270,28 2420,28 2420,16 2570,16 2570,28 2740,28 2740,18 2960,18 2960,84" fill="{LANGIT}" fill-opacity="0.72"/>
        <rect x="1620" y="24" width="66" height="60" fill="{KUNYIT}"/>
        <rect x="1880" y="20" width="74" height="64" fill="{BATA}"/>
        <rect x="2160" y="20" width="72" height="64" fill="{DAUN_GSM}"/>
        <rect x="2470" y="22" width="68" height="62" fill="{KUNYIT}"/>

        <polygon points="1450,84 1560,46 1690,46 1690,34 1840,34 1840,46 2000,46 2000,30 2160,30 2160,44 2340,44 2340,30 2520,30 2520,40 2720,40 2720,28 2960,28 2960,84" fill="{BIRU}"/>
        <polygon points="1580,84 1720,56 1900,56 1900,42 2140,42 2140,36 2520,36 2520,32 2960,32 2960,84" fill="{BIRU_900}"/>

        <rect x="1775" y="54" width="10" height="10" fill="{KERTAS}"/>
        <rect x="1793" y="54" width="10" height="10" fill="{KUNYIT}"/>
        <rect x="2050" y="48" width="10" height="10" fill="{KERTAS}"/>
        <rect x="2068" y="48" width="10" height="10" fill="{KERTAS}"/>

        <text x="2752" y="65" text-anchor="end" font-family="Atkinson Hyperlegible Mono, monospace" font-size="18.5" font-weight="700" letter-spacing="1.5" fill="{KERTAS}">
          ARAHIN · HACKVIDIA 11.0 · AI FOR INCLUSIVE ACCESS
        </text>

        <g transform="translate(2798, 18)">
          <line x1="28" y1="-12" x2="26" y2="26" stroke="{BIRU_900}" stroke-width="3.2" stroke-linecap="round"/>
          <line x1="60" y1="-12" x2="62" y2="26" stroke="{BIRU_900}" stroke-width="3.2" stroke-linecap="round"/>
          <line x1="28" y1="0" x2="26.5" y2="26" stroke="{KERTAS}" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="60" y1="0" x2="61.5" y2="26" stroke="{KERTAS}" stroke-width="2.2" stroke-linecap="round"/>
          <rect x="4" y="24" width="80" height="8" rx="4" fill="{KUNYIT}"/>
          <polygon points="8,32 80,32 74,60 14,60" fill="{KERTAS}"/>
          <line x1="16" y1="42" x2="72" y2="42" stroke="{KERTAS_200}" stroke-width="2"/>
          <line x1="18" y1="51" x2="70" y2="51" stroke="{KERTAS_200}" stroke-width="2"/>
        </g>
      </svg>
      <img class="ftr-balloon-img" src="{balloon_b64}" alt="Balon Origami GSM" />
    </footer>
    """


# =============================================================================
# IPHONE 15/16 HARDWARE SHELL WITH DYNAMIC ISLAND & METALLIC CHAMFER RIM
# =============================================================================
def phone_shell(inner_html: str, label_title: str, label_sub: str, dark_screen: bool = False, light_status_text: bool = False) -> str:
    scr_cls = "phone-screen dark-screen" if dark_screen else "phone-screen"
    ink = KERTAS_50 if (dark_screen or light_status_text) else BIRU_900
    home_col = "rgba(250,247,240,0.45)" if dark_screen else "rgba(18,31,61,0.22)"
    return f"""
    <div class="phone-col">
      <div class="phone-frame">
        <div class="{scr_cls}">
          <div class="status-overlay" style="color:{ink};">
            <span class="sb-time">09:41</span>
            <div class="dynamic-island">
              <span class="di-lens"></span>
            </div>
            <div class="sb-icons">
              <svg width="18" height="12" viewBox="0 0 18 12" fill="none">
                <rect x="0" y="7.5" width="3" height="4.5" rx="0.8" fill="{ink}"/>
                <rect x="4.5" y="5" width="3" height="7" rx="0.8" fill="{ink}"/>
                <rect x="9" y="2.5" width="3" height="9.5" rx="0.8" fill="{ink}"/>
                <rect x="13.5" y="0" width="3" height="12" rx="0.8" fill="{ink}"/>
              </svg>
              <svg width="15" height="12" viewBox="0 0 16 12" fill="none">
                <path d="M1.5 4.2a9.8 9.8 0 0 1 13 0M4.2 7a6 6 0 0 1 7.6 0M6.9 9.7a2.2 2.2 0 0 1 2.2 0" stroke="{ink}" stroke-width="1.6" stroke-linecap="round"/>
                <circle cx="8" cy="11.2" r="1" fill="{ink}"/>
              </svg>
              <svg width="24" height="12" viewBox="0 0 24 12" fill="none">
                <rect x="1" y="1" width="19" height="10" rx="2.5" stroke="{ink}" stroke-width="1.6"/>
                <rect x="3.2" y="3.2" width="14.5" height="5.6" rx="1" fill="{ink}"/>
                <rect x="21" y="3.8" width="2" height="4.4" rx="0.8" fill="{ink}"/>
              </svg>
            </div>
          </div>

          <div class="screen-canvas">
            {inner_html}
          </div>

          <div class="home-pill-wrap">
            <div class="home-pill" style="background:{home_col};"></div>
          </div>
        </div>
      </div>
      <div class="phone-caption">
        <div class="cap-title">{html.escape(label_title)}</div>
        <div class="cap-sub">{html.escape(label_sub)}</div>
      </div>
    </div>
    """


def flow_arrow() -> str:
    return f"""
    <div class="conn-col">
      <svg width="42" height="32" viewBox="0 0 42 32" fill="none">
        <line x1="2" y1="16" x2="27" y2="16" stroke="{BIRU}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M23 7l11 9-11 9" stroke="{BATA}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
    """


def pipe_dots() -> str:
    return f"""
    <div class="conn-col">
      <div class="pipe-col">
        <span class="pipe-dot" style="background:{KUNYIT};"></span>
        <span class="pipe-stem"></span>
        <span class="pipe-dot" style="background:{BIRU};"></span>
      </div>
    </div>
    """


# =============================================================================
# SHEET 1: LAYAR 1..4 (UNIFIED ARAHIN EDITORIAL WAYFINDING SYSTEM v55)
# =============================================================================
def screen_01_akses_tautan() -> str:
    """Layar 1: Instant web link destination wrapped in ARAHIN's signature warm Kunyit folder-tab card
    (#FBE8B6) with warm-palette 2.5D Tower Sains art, layered white info strip, origin card, and shortcuts."""
    center_glass = "".join(
        f'<rect x="{207 + c * 28}" y="{66 + r * 26}" width="21" height="17" rx="3" fill="url(#s1-glass-main)"/>'
        f'<polygon points="{207 + c * 28},{66 + r * 26} {221 + c * 28},{66 + r * 26} {207 + c * 28},{80 + r * 26}" fill="#FFFFFF" fill-opacity="0.28"/>'
        for r in range(4) for c in range(3)
    )
    left_glass = "".join(
        f'<rect x="108" y="{114 + r * 22}" width="64" height="12" rx="2.5" fill="url(#s1-glass-cool)"/>'
        for r in range(4)
    )
    right_glass = "".join(
        f'<rect x="{338 + c * 30}" y="{104 + r * 25}" width="22" height="15" rx="2.5" fill="{"#FDE8B4" if (r==0 and c==1) else "url(#s1-glass-warm)"}"/>'
        for r in range(4) for c in range(2)
    )

    inner = f"""
    <div class="studio-page s1-page">
      <!-- Uniform ARAHIN Top Header -->
      <div class="s1-header">
        <div class="s1-brand-left">
          <div class="s1-logo-box">{logo_tumpuk_svg(26)}</div>
          <div>
            <div class="s1-loc-title">Tower Sains · Lobi L1</div>
            <div class="s1-status-row">
              <span class="s1-live-dot"></span>
              <span class="s1-live-txt">Luring Siap</span>
              <span class="s1-status-sep">·</span>
              <span class="s1-status-muted">Web Instan</span>
            </div>
          </div>
        </div>
        <div class="studio-icon-btn">
          {ico_bell(BIRU_900, 17)}
          <span class="s1-notif-dot"></span>
        </div>
      </div>

      <!-- Crisp White Search Bar with Warm Kunyit Voice Chip -->
      <div class="s1-search-bar">
        {ico_search(MUTED, 17)}
        <span class="s1-search-placeholder">Cari ruang, musala, atau lift...</span>
        <div class="s1-mic-chip">{ico_mic(BIRU_900, 15)}</div>
      </div>

      <!-- Signature ARAHIN Folder-Tab Hero Destination Card (#FBE8B6) -->
      <div class="folder-wrap s1-folder-wrap">
        <div class="folder-tabs">
          <div class="ftab ftab-active">Tujuan Tautan · L4</div>
          <div class="ftab">Cache 320 KB</div>
          <div class="ftab-right-pill">
            <span class="s1-dot-green"></span>
            <span>Tautan Aktif</span>
          </div>
        </div>

        <div class="folder-body s1-folder-body">
          <!-- Warm-Palette 2.5D Architectural Tower Sains Illustration -->
          <div class="s1-hero-art">
            <svg width="100%" height="100%" viewBox="0 -26 524 276" preserveAspectRatio="xMidYMid slice">
              <defs>
                <linearGradient id="s1-sky" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#FBF3DF"/>
                  <stop offset="52%" stop-color="#F4E9D2"/>
                  <stop offset="100%" stop-color="#ECE3CE"/>
                </linearGradient>
                <linearGradient id="s1-glass-main" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#223F78"/>
                  <stop offset="100%" stop-color="#5882BE"/>
                </linearGradient>
                <linearGradient id="s1-glass-cool" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#5A83BA"/>
                  <stop offset="100%" stop-color="#96B8E0"/>
                </linearGradient>
                <linearGradient id="s1-glass-warm" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#7E2F1A"/>
                  <stop offset="100%" stop-color="#B95838"/>
                </linearGradient>
                <linearGradient id="s1-lawn" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#C8DEC9"/>
                  <stop offset="100%" stop-color="#B4D0B8"/>
                </linearGradient>
                <filter id="s1-pin-drop" x="-30%" y="-20%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#121F3D" flood-opacity="0.22"/>
                </filter>
              </defs>

              <!-- Warm Editorial Sunlit Sky -->
              <rect x="0" y="-30" width="524" height="284" fill="url(#s1-sky)"/>
              <circle cx="446" cy="26" r="46" fill="#F6D585" fill-opacity="0.45"/>
              <circle cx="446" cy="26" r="24" fill="#F0B232" fill-opacity="0.88"/>

              <!-- Warm Limestone Distant Campus Silhouettes -->
              <polygon points="18,214 18,128 76,128 76,214" fill="#E3DAC8"/>
              <polygon points="76,128 96,138 96,214 76,214" fill="#D5CBB7"/>
              <polygon points="434,214 434,116 492,116 492,214" fill="#E3DAC8"/>
              <polygon points="492,116 512,126 512,214 492,214" fill="#D5CBB7"/>

              <!-- Soft Campus Lawn & Warm Limestone Plaza -->
              <path d="M0,196 Q140,182 280,194 T524,188 L524,254 L0,254 Z" fill="url(#s1-lawn)"/>
              <polygon points="0,214 524,214 524,254 0,254" fill="#EAE3D5"/>
              <polygon points="212,214 292,214 340,254 164,254" fill="#FAF6EE"/>
              <polygon points="94,214 438,214 458,226 108,226" fill="#121F3D" fill-opacity="0.08"/>

              <!-- Left Academic Wing -->
              <polygon points="96,102 184,102 184,214 96,214" fill="#23417A"/>
              <polygon points="184,102 204,90 204,202 184,214" fill="#162B54"/>
              <polygon points="96,102 116,90 204,90 184,102" fill="#82A8D8"/>
              {left_glass}

              <!-- Right East Wing (Terracotta hosting R.402) -->
              <polygon points="326,90 412,90 412,214 326,214" fill="#D86742"/>
              <polygon points="412,90 434,78 434,202 412,214" fill="#B54927"/>
              <polygon points="326,90 348,78 434,78 412,90" fill="#F3C9A8"/>
              {right_glass}

              <!-- Center Main Tower Sains (Warm Limestone + Midnight Crown) -->
              <polygon points="194,50 308,50 308,214 194,214" fill="#FCF9F2"/>
              <polygon points="308,50 336,36 336,200 308,214" fill="#E3DDD0"/>
              <polygon points="188,50 314,50 342,36 216,36" fill="{BIRU_900}"/>
              <polygon points="188,50 314,50 314,56 188,56" fill="#1C2E56"/>
              <polygon points="314,50 342,36 342,42 314,56" fill="#0B142B"/>
              {center_glass}

              <!-- Glass Lobby Atrium & Golden Canopy -->
              <rect x="218" y="176" width="66" height="38" rx="4" fill="{BIRU_900}"/>
              <rect x="223" y="180" width="26" height="34" rx="2" fill="#8FB8E3"/>
              <rect x="253" y="180" width="26" height="34" rx="2" fill="#B2D1EE"/>
              <polygon points="210,174 292,174 300,168 218,168" fill="{KUNYIT}"/>
              <rect x="210" y="174" width="82" height="5" fill="#D7991E"/>

              <!-- Soft Landscaped Campus Trees -->
              <circle cx="64" cy="196" r="18" fill="#6FAD8B"/>
              <circle cx="78" cy="202" r="13" fill="#4F916D"/>
              <circle cx="464" cy="194" r="20" fill="#6FAD8B"/>
              <circle cx="448" cy="202" r="14" fill="#468362"/>

              <!-- Solid Arrival Ribbon with Small Upward Chevrons cleanly entering Lobby Doors -->
              <path d="M251,248 L251,216" fill="none" stroke="{WHITE}" stroke-width="10.5" stroke-linecap="round"/>
              <path d="M251,248 L251,216" fill="none" stroke="{BATA}" stroke-width="6.5" stroke-linecap="round"/>
              <path d="M248.2,239.5 L251,236 L253.8,239.5" fill="none" stroke="{WHITE}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M248.2,227.5 L251,224 L253.8,227.5" fill="none" stroke="{WHITE}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Floating Destination Pin over East Wing L4 -->
              <g transform="translate(380, 56)" filter="url(#s1-pin-drop)">
                <rect x="-42" y="-15" width="84" height="24" rx="12" fill="{BIRU_900}"/>
                <circle cx="-28" cy="-3" r="4" fill="{KUNYIT}"/>
                <text x="6" y="1" text-anchor="middle" font-family="{GS_FONT}" font-size="11" font-weight="700" fill="{WHITE}">L4 · R.402</text>
                <polygon points="-5,9 5,9 0,16" fill="{BIRU_900}"/>
              </g>
            </svg>
          </div>

          <!-- Layered Pure-White Destination Info Strip inside Golden Folder -->
          <div class="s1-hero-inner-card">
            <div class="s1-hero-head">
              <div>
                <div class="s1-hero-title">Ruang Rapat 402</div>
                <div class="s1-hero-sub">Lantai 4 · Sayap Timur</div>
              </div>
              <span class="s1-tonal-badge">Bebas Tangga</span>
            </div>

            <div class="s1-metrics-strip">
              <div class="s1-metric-cell">
                {ico_route(BIRU_900, 15)}
                <div>
                  <div class="s1-mval">60 m</div>
                  <div class="s1-mlbl">Total jarak</div>
                </div>
              </div>
              <div class="s1-metric-cell">
                {ico_clock(BIRU_900, 15)}
                <div>
                  <div class="s1-mval">~2 mnt</div>
                  <div class="s1-mlbl">Jalan kaki</div>
                </div>
              </div>
              <div class="s1-metric-cell">
                {ico_lift_box(DAUN, 15)}
                <div>
                  <div class="s1-mval">Lift L1-L4</div>
                  <div class="s1-mlbl">Aksesibel</div>
                </div>
              </div>
            </div>

            <div class="s1-primary-cta">
              <span>Mulai Panduan</span>
              {ico_arrow_right(KUNYIT_LIT, 16)}
            </div>
          </div>
        </div>
      </div>

      <!-- Compact Origin Card: Pintu Utama L1 -->
      <div class="s1-origin-card">
        <div class="s1-origin-icon">
          {ico_pin(BIRU_900, 19)}
        </div>
        <div class="s1-origin-info">
          <div class="s1-origin-eyebrow">Titik Mulai</div>
          <div class="s1-origin-title">Pintu Utama L1</div>
          <div class="s1-origin-sub">Rampa aksesibel · Lobi Utama</div>
        </div>
        <span class="s1-origin-btn">Ubah</span>
      </div>

      <!-- Quick Facility Shortcuts -->
      <div class="s1-shortcuts-head">
        <span class="s1-sec-lbl">Pintas Dekat Tujuan</span>
        <span class="s1-sec-link">Lantai 4</span>
      </div>

      <div class="s1-shortcut-grid">
        <div class="s1-shortcut-card">
          <div class="s1-sc-top">
            <div class="s1-sc-ico" style="background:{TONAL_GREEN};">{ico_mosque(DAUN, 18)}</div>
            <span class="s1-sc-dist" style="background:{TONAL_GREEN}; color:{DAUN};">12 m</span>
          </div>
          <div>
            <div class="s1-sc-title">Musala L4</div>
            <div class="s1-sc-sub">Tengah · Dekat lift</div>
          </div>
          <div class="s1-sc-foot">
            <span class="s1-sc-pill">Rute lurus</span>
            {ico_chevron(BETON, 14)}
          </div>
        </div>
        <div class="s1-shortcut-card">
          <div class="s1-sc-top">
            <div class="s1-sc-ico" style="background:{TONAL_GOLD};">{ico_washroom(BIRU_900, 18)}</div>
            <span class="s1-sc-dist" style="background:{SURFACE_TILE}; color:{BIRU_900};">18 m</span>
          </div>
          <div>
            <div class="s1-sc-title">Toilet Aksesibel</div>
            <div class="s1-sc-sub">Tengah · Pintu 110 cm</div>
          </div>
          <div class="s1-sc-foot">
            <span class="s1-sc-pill">Ramah kursi roda</span>
            {ico_chevron(BETON, 14)}
          </div>
        </div>
      </div>

      {bottom_capsule_navbar("home")}
    </div>
    """
    return phone_shell(inner, "Layar 1: Akses Tautan Lokasi", "Tanpa instalasi, langsung dari tautan")


def screen_02_voice_ai() -> str:
    """Layar 2: Voice AI Concierge unified in ARAHIN's Midnight #121F3D + Warm Kunyit Folder-Tab #FBE8B6
    design language (ZERO generic blue Siri orb!). Organic acoustic wave rings in Kunyit, Bata & Langit."""
    radial_ticks = "".join(
        f'<line x1="{160 + 54 * __import__("math").cos(a):.1f}" y1="{96 + 54 * __import__("math").sin(a):.1f}" '
        f'x2="{160 + (62 if i % 2 == 0 else 58) * __import__("math").cos(a):.1f}" '
        f'y2="{96 + (62 if i % 2 == 0 else 58) * __import__("math").sin(a):.1f}" '
        f'stroke="{KUNYIT if i % 3 == 0 else (BATA_LIT if i % 3 == 1 else LANGIT)}" '
        f'stroke-width="{2.2 if i % 2 == 0 else 1.4}" stroke-opacity="0.72" stroke-linecap="round"/>'
        for i, a in enumerate(k * (3.14159265 * 2 / 24) for k in range(24))
    )
    inner = f"""
    <div class="studio-page s2-page">
      <!-- Uniform ARAHIN Top Header -->
      <div class="s2-header">
        <div class="studio-icon-btn">{ico_back(BIRU_900, 17)}</div>
        <div class="s2-header-title">Pencarian Suara</div>
        <span class="s2-model-pill">Gemini Audio</span>
      </div>

      <!-- High-Contrast Dark Midnight Acoustic Stage (#121F3D, cohesive with ARAHIN system!) -->
      <div class="s2-voice-stage">
        <div class="s2-stage-topbar">
          <div class="s2-listen-pill">
            <span class="s2-listen-bars">
              <i style="height:7px;"></i>
              <i style="height:13px;"></i>
              <i style="height:9px;"></i>
            </span>
            <span>Mendengarkan · ID</span>
          </div>
          <span class="s2-floor-chip">Lantai 4</span>
        </div>

        <!-- Creative Organic Acoustic Wave Rings (Kunyit #F0B232 + Bata #D2532B + Langit #8AB8E6) -->
        <div class="s2-wave-stage">
          <svg width="320" height="192" viewBox="0 0 320 192" fill="none">
            <defs>
              <radialGradient id="s2-dark-aura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#F0B232" stop-opacity="0.28"/>
                <stop offset="52%" stop-color="#D2532B" stop-opacity="0.10"/>
                <stop offset="100%" stop-color="#121F3D" stop-opacity="0"/>
              </radialGradient>
              <linearGradient id="s2-ring-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#F7C34E"/>
                <stop offset="55%" stop-color="#F0B232"/>
                <stop offset="100%" stop-color="#D2532B"/>
              </linearGradient>
              <linearGradient id="s2-ring-sky" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#8AB8E6" stop-opacity="0.90"/>
                <stop offset="55%" stop-color="#F0B232" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#8AB8E6" stop-opacity="0.18"/>
              </linearGradient>
            </defs>

            <!-- Subtle Ambient Warmth -->
            <ellipse cx="160" cy="96" rx="126" ry="86" fill="url(#s2-dark-aura)"/>

            <!-- Flowing Horizon Acoustic Echo Waves -->
            <path d="M18,96 Q68,54 114,96 T206,96 T302,96" stroke="#8AB8E6" stroke-opacity="0.28" stroke-width="2" fill="none" stroke-linecap="round"/>
            <path d="M26,96 Q74,134 118,96 T204,96 T294,96" stroke="#D2532B" stroke-opacity="0.34" stroke-width="2.2" fill="none" stroke-linecap="round"/>

            <!-- Organic Asymmetric Sculpted Acoustic Rings (ARAHIN Kunyit + Bata + Langit) -->
            <g transform="translate(160, 96)">
              <!-- Outer Langit acoustic contour -->
              <path d="M-86,-10 C-90,-62 -24,-84 28,-68 C78,-52 94,8 68,50 C42,92 -46,84 -74,40 C-86,22 -84,8 -86,-10 Z"
                    fill="none" stroke="url(#s2-ring-sky)" stroke-width="2.6"/>
              <!-- Mid Bata organic harmonic ring -->
              <path d="M-66,-34 C-32,-76 42,-70 68,-22 C92,24 54,74 -8,68 C-66,62 -84,-4 -66,-34 Z"
                    fill="rgba(210,83,43,0.08)" stroke="{BATA_LIT}" stroke-opacity="0.78" stroke-width="3.2"/>
              <!-- Inner Kunyit primary voice resonance loop -->
              <path d="M-54,8 C-56,-34 -18,-56 22,-48 C60,-40 66,-4 46,32 C26,64 -26,62 -46,34 C-54,22 -53,16 -54,8 Z"
                    fill="rgba(240,178,50,0.12)" stroke="url(#s2-ring-gold)" stroke-width="4.2"/>
              <!-- Crisp specular arc highlights -->
              <path d="M-38,-44 C-10,-58 26,-52 46,-28" stroke="#FBE8B6" stroke-width="3.2" stroke-linecap="round" stroke-opacity="0.90"/>
              <path d="M-44,32 C-22,54 14,56 38,38" stroke="#8AB8E6" stroke-width="2.4" stroke-linecap="round" stroke-opacity="0.75"/>
            </g>

            <!-- Radial Architectural Frequency Ticks -->
            {radial_ticks}

            <!-- Center Acoustic Medallion Core -->
            <circle cx="160" cy="96" r="34" fill="#1A2C54" stroke="{KUNYIT}" stroke-width="2.4"/>
            <circle cx="160" cy="96" r="24" fill="{KUNYIT}"/>
            <!-- Crisp Live Equalizer Bars inside Core -->
            <rect x="148" y="90" width="3.8" height="12" rx="1.9" fill="{BIRU_900}"/>
            <rect x="154.5" y="84" width="3.8" height="24" rx="1.9" fill="{BIRU_900}"/>
            <rect x="161" y="87" width="3.8" height="18" rx="1.9" fill="{BIRU_900}"/>
            <rect x="167.5" y="91" width="3.8" height="10" rx="1.9" fill="{BIRU_900}"/>
          </svg>
        </div>

        <!-- Crisp White Transcript Speech Bubble -->
        <div class="s2-transcript-bubble">
          <span class="s2-transcript-txt">Cari ruang rapat dekat musala</span>
          <div class="s2-eq-mini">
            <span style="height:8px; background:{BIRU_900};"></span>
            <span style="height:16px; background:{KUNYIT};"></span>
            <span style="height:12px; background:{BATA};"></span>
            <span style="height:17px; background:#8AB8E6;"></span>
          </div>
        </div>

        <!-- 3-Button Action Dock with Warm Kunyit FAB -->
        <div class="s2-hero-dock">
          <div class="s2-dock-side s2-dock-dark">
            {ico_keyboard(WHITE, 15)}
            <span>Ketik</span>
          </div>

          <div class="s2-mic-ring-outer">
            <div class="s2-mic-ring-inner">
              <div class="s2-mic-fab">
                {ico_mic(BIRU_900, 23)}
              </div>
            </div>
          </div>

          <div class="s2-dock-side s2-dock-lift">
            {ico_check("#6EE7B7", 14)}
            <span>Ramah Lift</span>
          </div>
        </div>
      </div>

      <!-- Signature ARAHIN Folder-Tab Results Container (#FBE8B6) -->
      <div class="folder-wrap s2-folder-wrap">
        <div class="folder-tabs">
          <div class="ftab ftab-active">Rekomendasi Ruang</div>
          <div class="ftab">Bebas Tangga</div>
          <div class="ftab-dark-pill">3 Cocok</div>
        </div>

        <div class="folder-body s2-folder-body">
          <!-- Result 1: Top Match Ruang Rapat 402 -->
          <div class="s2-rcard s2-rcard-top">
            <div class="s2-rtile" style="background:{TONAL_GOLD};">
              <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
                <polygon points="18,6 30,12 18,18 6,12" fill="#F6D074"/>
                <polygon points="6,12 18,18 18,29 6,23" fill="#D86742"/>
                <polygon points="18,18 30,12 30,23 18,29" fill="#B54927"/>
                <polygon points="13,11 23,11 23,15 13,15" fill="{WHITE}" fill-opacity="0.88"/>
              </svg>
            </div>
            <div class="s2-rbody">
              <div class="s2-rtitle">Ruang Rapat 402</div>
              <div class="s2-rsub">L4 Sayap Timur · Bebas Tangga</div>
              <div class="s2-rtags">
                <span class="s2-match-badge">Cocok 98%</span>
                <span class="s2-meta-dot">38 m dari Lift</span>
              </div>
            </div>
            <div class="s2-rcta">
              <span>Arahkan</span>
              {ico_arrow_right(KUNYIT_LIT, 13)}
            </div>
          </div>

          <!-- Result 2: Musala Lantai 4 -->
          <div class="s2-rcard">
            <div class="s2-rtile" style="background:{TONAL_GREEN};">
              <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
                <path d="M18 7c-5.5 3.6-8 7.6-8 12v9h16v-9c0-4.4-2.5-8.4-8-12Z" fill="#77B893"/>
                <path d="M14.5 28v-6.5a3.5 3.5 0 0 1 7 0V28h-7Z" fill="{DAUN}"/>
                <circle cx="18" cy="14" r="2.2" fill="#FDF4DF"/>
              </svg>
            </div>
            <div class="s2-rbody">
              <div class="s2-rtitle">Musala Lantai 4</div>
              <div class="s2-rsub">L4 Tengah · Rute Lurus</div>
              <div class="s2-rtags">
                <span class="s2-soft-tag">Wudu &amp; Sajadah</span>
              </div>
            </div>
            <div class="s2-rright">
              <span class="s2-rdist">16 m</span>
              <span class="s2-rchev">{ico_chevron(BIRU_900, 15)}</span>
            </div>
          </div>

          <!-- Result 3: Toilet Aksesibel L4 -->
          <div class="s2-rcard">
            <div class="s2-rtile" style="background:{SURFACE_TILE};">
              <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
                <rect x="6" y="7" width="24" height="22" rx="7" fill="#E6DFD0"/>
                <circle cx="16.5" cy="12.5" r="2.2" fill="{BIRU_900}"/>
                <path d="M16.5 16v4.8h4.8l1.6 4.2M16.5 19.2h3.6" stroke="{BIRU_900}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M13.5 19.2a4.4 4.4 0 1 0 5.4 5.4" stroke="{BIRU_900}" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="s2-rbody">
              <div class="s2-rtitle">Toilet Aksesibel L4</div>
              <div class="s2-rsub">L4 Tengah · Pintu 110 cm</div>
              <div class="s2-rtags">
                <span class="s2-soft-tag" style="background:{TONAL_GREEN}; color:{DAUN};">Ramah Kursi Roda</span>
              </div>
            </div>
            <div class="s2-rright">
              <span class="s2-rdist">20 m</span>
              <span class="s2-rchev">{ico_chevron(BIRU_900, 15)}</span>
            </div>
          </div>
        </div>
      </div>

      {bottom_capsule_navbar("voice")}
    </div>
    """
    return phone_shell(inner, "Layar 2: Pencarian Voice AI", "Pencocokan maksud ke katalog ruang")


def screen_03_peta_spasial() -> str:
    """Layar 3: Full-bleed warm editorial 3D isometric floorplan with right-edge vertical floor picker L5..L1
    and harmonized ARAHIN bottom sheet with #121F3D primary AR CTA."""
    inner = f"""
    <div class="s3-page">
      <!-- Edge-to-Edge Warm 3D Isometric Spatial Canvas -->
      <div class="s3-map-hero">
        {iso_3d_floorplan_svg()}

        <!-- Top Floating Controls -->
        <div class="s3-float-top">
          <div class="s3-float-left">
            <div class="s3-loc-pill">
              {ico_pin(BIRU_900, 15)}
              <span>Tower Sains · L4</span>
            </div>
            <div class="s3-route-chip">38 m · 1 Belokan</div>
          </div>

          <div class="s3-seg-switch">
            <span class="s3-seg-off">2D</span>
            <span class="s3-seg-on">3D</span>
          </div>
        </div>

        <!-- Right-Edge Vertical Floating Floor Picker (L5..L1) -->
        <div class="s3-floor-rail">
          <span class="s3-fl-item">L5</span>
          <span class="s3-fl-item s3-fl-active">L4</span>
          <span class="s3-fl-item">L3</span>
          <span class="s3-fl-item">L2</span>
          <span class="s3-fl-item">L1</span>
        </div>

        <!-- Subtle Bottom-Left Route Legend Pill -->
        <div class="s3-legend-pill">
          <span class="s3-leg-dot" style="background:{BIRU_900};"></span>
          <span>Lift L4</span>
          <span class="s3-leg-dash"></span>
          <span class="s3-leg-dot" style="background:{BATA};"></span>
          <span style="font-weight:700; color:{BATA};">R.402</span>
        </div>
      </div>

      <!-- Harmonized Elevated Sheet with Signature Warm Folder Accent -->
      <div class="s3-sheet">
        <div class="s3-sheet-tabs">
          <span class="s3-stab-on">Rute Lantai 4</span>
          <span class="s3-stab-off">Bebas Tangga</span>
          <span class="s3-eta-tag">~1 mnt · 38 m</span>
        </div>

        <div class="s3-sheet-card">
          <div class="s3-sheet-head">
            <div>
              <div class="s3-sheet-title">Ruang Rapat 402</div>
              <div class="s3-sheet-sub">Dari Lift L4 lurus 26 m lalu belok kanan 12 m</div>
            </div>
            <span class="s3-acc-pill">Lift L4</span>
          </div>

          <div class="s3-ar-cta">
            {ico_camera(KUNYIT_LIT, 16)}
            <span>Buka Kamera AR</span>
            {ico_arrow_right(WHITE, 15)}
          </div>
        </div>

        {bottom_capsule_navbar("map")}
      </div>
    </div>
    """
    return phone_shell(inner, "Layar 3: Peta Spasial 2D dan 3D", "Ekstruksi isometrik 3D dan kontrol lantai")


def screen_04_kamera_ar() -> str:
    """Layar 4: Warm-neutral live-camera architectural corridor (52%) with R.402 door hinged at FAR jamb (x=438)
    and swung ~65 deg INWARD into the room (matching Layar 3, Layar 4 minimap, and Layar 6!) so luminous
    golden-terracotta AR chevrons curve cleanly into the wide sunlit near opening onto the warm oak floor."""
    inner = f"""
    <div class="s4-ar-top">
      <svg class="s4-corridor-svg" viewBox="0 0 564 556" preserveAspectRatio="xMidYMid slice">
        <defs>
          <clipPath id="s4-r402-clip">
            <polygon points="438,178 526,128 526,476 438,398"/>
          </clipPath>
          <linearGradient id="s4-ceil" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#E7E0D3"/>
            <stop offset="100%" stop-color="#F5F0E6"/>
          </linearGradient>
          <linearGradient id="s4-wall-l" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#E2DACB"/>
            <stop offset="100%" stop-color="#F3EDE2"/>
          </linearGradient>
          <linearGradient id="s4-wall-r" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#EAE3D6"/>
            <stop offset="100%" stop-color="#D7CEC0"/>
          </linearGradient>
          <linearGradient id="s4-floor" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#E7E0D3"/>
            <stop offset="50%" stop-color="#F2ECE1"/>
            <stop offset="100%" stop-color="#DDD5C6"/>
          </linearGradient>
          <linearGradient id="s4-end-glass" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#EFE7D5"/>
            <stop offset="100%" stop-color="#FAF6EC"/>
          </linearGradient>
          <linearGradient id="s4-ar-ribbon" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#F0B232" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="#D2532B" stop-opacity="0.95"/>
          </linearGradient>
          <radialGradient id="s4-floor-glow" cx="50%" cy="76%" r="38%">
            <stop offset="0%" stop-color="#F0B232" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#F0B232" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="s4-room-spill" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stop-color="#FBE8B6" stop-opacity="0.65"/>
            <stop offset="100%" stop-color="#FBE8B6" stop-opacity="0"/>
          </linearGradient>
        </defs>

        <!-- Warm Harmonized Corridor Planes -->
        <polygon points="0,0 564,0 384,182 180,182" fill="url(#s4-ceil)"/>
        <polygon points="0,0 180,182 180,358 0,556" fill="url(#s4-wall-l)"/>
        <polygon points="564,0 384,182 384,358 564,556" fill="url(#s4-wall-r)"/>
        <polygon points="0,556 180,358 384,358 564,556" fill="url(#s4-floor)"/>

        <!-- Soft Architectural Wall-Ceiling & Baseboard Reveals -->
        <line x1="0" y1="0" x2="180" y2="182" stroke="#CEC6B6" stroke-width="1.2"/>
        <line x1="564" y1="0" x2="384" y2="182" stroke="#CEC6B6" stroke-width="1.2"/>
        <polygon points="0,536 180,348 180,358 0,556" fill="#C9C1B2"/>
        <polygon points="564,536 384,348 384,358 564,556" fill="#BEB6A6"/>

        <!-- Warm Recessed LED Ceiling Panels -->
        <polygon points="214,22 350,22 332,62 232,62" fill="#FFFDF8" fill-opacity="0.94"/>
        <polygon points="240,86 324,86 312,118 252,118" fill="#FFFDF8" fill-opacity="0.90"/>
        <polygon points="258,136 306,136 300,158 264,158" fill="#FFFDF8" fill-opacity="0.84"/>

        <!-- Warm Daylight Window at End of Hallway -->
        <rect x="180" y="182" width="204" height="176" fill="url(#s4-end-glass)"/>
        <rect x="206" y="200" width="152" height="92" rx="4" fill="#FFFFFF" fill-opacity="0.62"/>
        <line x1="282" y1="200" x2="282" y2="292" stroke="#D1C7B4" stroke-width="2"/>
        <line x1="206" y1="246" x2="358" y2="246" stroke="#D1C7B4" stroke-width="1.5"/>
        <polygon points="180,358 384,358 430,432 134,432" fill="#FFFFFF" fill-opacity="0.24"/>

        <!-- Subtle Perspective Terrazzo Floor Grout Lines -->
        <g stroke="#CBC3B4" stroke-width="1" stroke-opacity="0.65">
          <line x1="88" y1="556" x2="218" y2="358"/>
          <line x1="282" y1="556" x2="282" y2="358"/>
          <line x1="476" y1="556" x2="346" y2="358"/>
          <line x1="126" y1="416" x2="438" y2="416"/>
          <line x1="66" y1="482" x2="498" y2="482"/>
        </g>

        <!-- Left Architectural Doorway R.401 -->
        <polygon points="36,132 126,182 126,400 36,474" fill="#CFC6B6"/>
        <polygon points="48,148 118,187 118,392 48,456" fill="#F8F4EC"/>
        <polygon points="118,187 126,182 126,400 118,392" fill="#B5AC9B"/>
        <circle cx="106" cy="306" r="4" fill="#4C5D7A"/>
        <polygon points="132,212 168,224 168,246 132,235" fill="{BIRU_900}"/>
        <text x="150" y="233" text-anchor="middle" font-family="{GS_FONT}" font-size="10.5" font-weight="700" fill="{WHITE}">R.401</text>

        <!-- Warm Sunlight Spill from Wide Open Near Half of R.402 Doorway onto Corridor Floor -->
        <polygon points="476,416 526,476 382,464 366,422" fill="url(#s4-room-spill)"/>

        <!-- RIGHT TARGET DOORWAY R.402: HINGED AT FAR JAMB (x=438) SWUNG ~65 DEG INWARD — WIDE OPEN NEAR ENTRY x=481..526! -->
        <g clip-path="url(#s4-r402-clip)">
          <!-- Bright Warm Interior Wall of R.402 visible through wide open gap -->
          <rect x="436" y="128" width="94" height="242" fill="#FFF9EA"/>
          <rect x="436" y="128" width="94" height="40" fill="#F4ECDC"/>
          <!-- Interior Wall Presentation Display on visible open right side -->
          <rect x="484" y="204" width="38" height="62" rx="2.5" fill="{BIRU_900}"/>
          <rect x="487" y="207" width="32" height="56" rx="1.5" fill="#EFEAE0"/>
          <rect x="491" y="238" width="6" height="17" rx="1" fill="{KUNYIT}"/>
          <rect x="500" y="230" width="6" height="25" rx="1" fill="{DAUN}" fill-opacity="0.78"/>
          <rect x="509" y="234" width="6" height="21" rx="1" fill="{BIRU}" fill-opacity="0.72"/>
          <!-- Warm Interior Oak Floor extending cleanly to open doorway threshold -->
          <rect x="436" y="364" width="94" height="6" fill="#D5C8B2"/>
          <rect x="436" y="370" width="94" height="110" fill="#E7D1AC"/>
          <line x1="436" y1="390" x2="528" y2="390" stroke="#D1B78E" stroke-width="1"/>
          <line x1="436" y1="414" x2="528" y2="414" stroke="#D1B78E" stroke-width="1"/>
          <line x1="436" y1="440" x2="528" y2="440" stroke="#D1B78E" stroke-width="1"/>
          <!-- Subtle Interior Floor Swing Arc -->
          <path d="M476,388 Q494,406 492,438" fill="none" stroke="#B68B4C" stroke-width="1.1" stroke-dasharray="4 3" opacity="0.62"/>
          <!-- Soft Shadow under Far-Hinged Inward-Swung Oak Door Leaf -->
          <polygon points="438,398 476,388 484,392 446,403" fill="#6E4E1F" fill-opacity="0.22"/>
          <!-- Oak Door Leaf Hinged at FAR Jamb (x=438) Swung ~65 deg INWARD to (x=476) -->
          <polygon points="438,178 476,194 476,388 438,398" fill="#F0C05A" stroke="#9A6B16" stroke-width="1.2"/>
          <!-- Visible Door Leaf Leading Edge Thickness (unmistakable open-door cue!) -->
          <polygon points="476,194 481,195.5 481,387 476,388" fill="#C98D19" stroke="#855A04" stroke-width="0.9"/>
          <!-- Recessed Panels on Door Leaf -->
          <polygon points="444,192 470,203 470,278 444,274" fill="#F7D382" fill-opacity="0.80"/>
          <polygon points="444,290 470,292 470,374 444,382" fill="#F7D382" fill-opacity="0.80"/>
          <!-- Hinge Knuckles on Far Jamb (x=438) -->
          <rect x="437.5" y="202" width="3.5" height="12" rx="1" fill="#2F3F5C"/>
          <rect x="437.5" y="356" width="3.5" height="12" rx="1" fill="#2F3F5C"/>
          <!-- Brushed Lever Handle near Free Leading Edge -->
          <rect x="466" y="280" width="5" height="12" rx="1.5" fill="{BIRU_900}"/>
          <line x1="469" y1="286" x2="458" y2="286.5" stroke="{BIRU_900}" stroke-width="2.6" stroke-linecap="round"/>
        </g>

        <!-- Architectural Dark Slate Door Frame & Threshold Sill around Open R.402 Doorway -->
        <polygon points="433,176 438,178 438,398 433,395" fill="#2F3F5C"/>
        <polygon points="526,128 534,122 534,484 526,476" fill="#2F3F5C"/>
        <polygon points="433,176 534,122 526,128 438,178" fill="#2F3F5C"/>
        <line x1="438" y1="398" x2="526" y2="476" stroke="#B7A68C" stroke-width="2.6"/>

        <!-- Sleek Terracotta Target Plaque R.402 -->
        <polygon points="392,222 430,208 430,234 392,246" fill="{BATA}"/>
        <text x="411" y="231" text-anchor="middle" font-family="{GS_FONT}" font-size="11" font-weight="700" fill="{WHITE}">R.402</text>

        <!-- Luminous 3D AR Floor Ribbon Curving Cleanly INTO the Wide Open Near Half of R.402 (x=481..526)! -->
        <ellipse cx="342" cy="442" rx="164" ry="74" fill="url(#s4-floor-glow)"/>
        <path d="M282,534 L282,444 Q282,422 314,422 L498,422" fill="none" stroke="#F0B232" stroke-opacity="0.30" stroke-width="26" stroke-linecap="round"/>
        <path d="M282,534 L282,444 Q282,422 314,422 L498,422" fill="none" stroke="url(#s4-ar-ribbon)" stroke-width="9" stroke-linecap="round"/>
        <!-- Perspective 3D Glowing Chevrons -->
        <polygon points="248,510 282,486 316,510 304,519 282,503 260,519" fill="#F7C34E" fill-opacity="0.96"/>
        <polygon points="256,470 282,451 308,470 298,477 282,465 266,477" fill="#F0B232" fill-opacity="0.96"/>
        <polygon points="270,438 292,422 312,437 303,443 291,434 278,443" fill="#E5673F" fill-opacity="0.96"/>
        <polygon points="384,412 412,422 384,432 388,425 399,422 388,419" fill="{BATA}"/>
        <polygon points="444,413 468,422 444,431 447,425 457,422 447,419" fill="{BATA}"/>
        <!-- Glowing Arrival Target Ring Cleanly on Open Oak Floor inside R.402! -->
        <ellipse cx="500" cy="422" rx="14" ry="8" fill="{BATA}" fill-opacity="0.28"/>
        <ellipse cx="500" cy="422" rx="8.5" ry="4.8" fill="{BATA}" stroke="{WHITE}" stroke-width="2.2"/>

        <!-- Subtle Live Camera Viewfinder Corner Guides -->
        <g stroke="#FFFFFF" stroke-width="2" stroke-opacity="0.65" stroke-linecap="round" fill="none">
          <path d="M22,112 V96 H38"/>
          <path d="M542,112 V96 H526"/>
          <path d="M22,498 V514 H38"/>
        </g>
      </svg>

      <!-- Minimalist Frosted Dark Top Status Pills -->
      <div class="s4-top-pills">
        <span class="s4-pill-glass">Tower Sains · L4</span>
        <span class="s4-pill-glass">
          {ico_compass(KUNYIT_LIT, 15)}
          <span>Kompas 90° T</span>
        </span>
      </div>

      <!-- High-Contrast #121F3D AR Instruction Card with Signature Kunyit Tile -->
      <div class="s4-hud-card" style="margin-bottom:204px;">
        <div class="s4-hud-tile">
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
            <path d="M7 22V12.5a3.5 3.5 0 0 1 3.5-3.5H20m0 0-5-5m5 5-5 5" stroke="{BIRU_900}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="s4-hud-copy">
          <div class="s4-hud-main">Belok Kanan · 12 m</div>
          <div class="s4-hud-sub">Masuk ke Ruang Rapat 402</div>
        </div>
        <span class="s4-hud-live">AR Aktif</span>
      </div>

      <!-- Floating White Scan Chip -->
      <div class="s4-scan-wrap">
        <span class="s4-scan-chip">
          {ico_qr_scan(BIRU_900, 17)}
          <span>Pindai Papan Ruang</span>
        </span>
      </div>
    </div>

    <!-- Crisp White Elevated Bottom Sheet -->
    <div class="s4-bottom-sheet">
      <div class="sheet-drag-handle"></div>
      <div class="s4-sheet-bar">
        <div class="s4-sheet-meta">
          <span class="s4-sheet-dest">R.402 · 12 m lagi</span>
          <span class="s4-sheet-tag">Koridor L4</span>
        </div>
        <span class="s4-emerg-pill">
          {ico_alert(WHITE, 14)}
          <span>Darurat</span>
        </span>
      </div>
      <div class="s4-mini-map-wrap">
        {contiguous_2d_floor4_minimap_svg()}
      </div>
      {bottom_capsule_navbar("fab", on_white=True)}
    </div>
    """
    return phone_shell(inner, "Layar 4: Kamera AR Terbelah", "Koridor 3D sinkron dengan denah 2D kontinu")


# =============================================================================
# SHEET 2: LAYAR 5..8 (PINDAH LANTAI, TIBA, PORTAL PENGELOLA, DARURAT)
# =============================================================================
def screen_05_pindah_lantai() -> str:
    """Layar 5: Slim warm power-save banner, full-bleed warm #EFEAE0 2D Lantai 1 map with left sliding
    lift door & single 90-deg turn, and ARAHIN signature folder-tab floor-transition card."""
    inner = f"""
    <div class="studio-page s5-page">
      <!-- Slim Amber-Cream Power-Save Banner -->
      <div class="s5-eco-banner">
        <div class="s5-eco-ico">{ico_battery_eco(KUNYIT_700, 18)}</div>
        <div class="s5-eco-copy">
          <div class="s5-eco-title">Kamera Dijeda · Hemat Daya</div>
          <div class="s5-eco-sub">Mode peta penuh aktif saat ponsel ditundukkan</div>
        </div>
      </div>

      <!-- Full-Canvas Warm 2D Architectural Blueprint Lantai 1 -->
      <div class="s5-map-card">
        {contiguous_2d_floor1_svg()}

        <div class="s5-float-badge">Denah 2D · Lantai 1</div>
        <div class="s5-float-dist">22 m ke Lift</div>

        <!-- Vertical Floating Floor Picker (consistent with Layar 3) -->
        <div class="s5-floor-rail">
          <span class="s3-fl-item">L5</span>
          <span class="s3-fl-item">L4</span>
          <span class="s3-fl-item">L3</span>
          <span class="s3-fl-item">L2</span>
          <span class="s3-fl-item s3-fl-active">L1</span>
        </div>
      </div>

      <!-- Signature ARAHIN Folder-Tab Floor-Transition Card (#FBE8B6) -->
      <div class="folder-wrap s5-folder-wrap">
        <div class="folder-tabs">
          <div class="ftab ftab-active">Langkah Pindah Lantai</div>
          <div class="ftab">L1 ke L4</div>
          <div class="ftab-dark-pill">Lift Aktif</div>
        </div>

        <div class="folder-body s5-folder-body">
          <div class="s5-trans-inner">
            <div class="s5-stepper">
              <div class="s5-step">
                <div class="s5-step-node s5-node-done">{ico_pin(BIRU_900, 15)}</div>
                <span class="s5-step-lbl">Lobi L1</span>
              </div>
              <div class="s5-step-line s5-line-active"></div>
              <div class="s5-step">
                <div class="s5-step-node s5-node-now">{ico_lift_box(BIRU_900, 15)}</div>
                <span class="s5-step-lbl s5-lbl-now">Lift Utama</span>
              </div>
              <div class="s5-step-line"></div>
              <div class="s5-step">
                <div class="s5-step-node s5-node-next">L4</div>
                <span class="s5-step-lbl">Lantai 4</span>
              </div>
            </div>

            <div class="s5-trans-copy">
              Naik ke Lantai 4 melalui Lift Utama, lalu konfirmasi setelah tiba.
            </div>

            <div class="s5-confirm-cta">
              {ico_check(WHITE, 16)}
              <span>Sudah Tiba di L4</span>
              {ico_arrow_right(WHITE, 15)}
            </div>
          </div>
        </div>
      </div>

      {bottom_capsule_navbar("map")}
    </div>
    """
    return phone_shell(inner, "Layar 5: Peta Penuh dan Pindah Lantai", "Denah 2D kontinu tanpa barometer fisik")


def screen_06_konfirmasi_tiba() -> str:
    """Layar 6: Warm 1-point perspective open door R.402 with exact unobstructed green arrival path
    entering center of open oak floor, paired with ARAHIN Folder-Tab Arrival Card (#FBE8B6) and
    high-contrast Dark Midnight spotlight tile (inspired by 4730c0a1.jpg)."""
    inner = f"""
    <div class="studio-page s6-page">
      <!-- Uniform ARAHIN Top Header -->
      <div class="s6-topbar">
        <div class="studio-icon-btn">{ico_back(BIRU_900, 17)}</div>
        <div class="s6-top-title">Konfirmasi Tiba</div>
        <span class="s6-top-chip">60 m · Selesai</span>
      </div>

      <!-- Warm 1-Point Perspective Open Conference Room R.402 (exact centered arrival path!) -->
      <div class="s6-hero-wrap">
        <svg width="100%" height="100%" viewBox="0 0 516 356" preserveAspectRatio="xMidYMid slice">
          <defs>
            <clipPath id="s6-door-clip">
              <polygon points="364,98 468,52 468,315 364,232"/>
            </clipPath>
            <linearGradient id="s6-left-wall" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#E4DBCC"/>
              <stop offset="100%" stop-color="#F2ECE0"/>
            </linearGradient>
            <linearGradient id="s6-right-wall" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#F6F0E4"/>
              <stop offset="100%" stop-color="#EBE2D1"/>
            </linearGradient>
            <linearGradient id="s6-floor-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#EAE1D1"/>
              <stop offset="100%" stop-color="#F6F0E5"/>
            </linearGradient>
            <linearGradient id="s6-ar-ribbon" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#44C488" stop-opacity="0.92"/>
              <stop offset="48%" stop-color="#2FA36B" stop-opacity="0.94"/>
              <stop offset="100%" stop-color="{DAUN}" stop-opacity="0.96"/>
            </linearGradient>
            <radialGradient id="s6-floor-glow" cx="46%" cy="56%" r="48%">
              <stop offset="0%" stop-color="#2FA36B" stop-opacity="0.26"/>
              <stop offset="100%" stop-color="#2FA36B" stop-opacity="0"/>
            </radialGradient>
          </defs>

          <!-- Warm Ceiling & Recessed Downlights converging cleanly to VP=(258, 148) -->
          <rect x="0" y="0" width="516" height="356" fill="#F4EFE5"/>
          <polygon points="56.6,0 459.4,0 356,76 160,76" fill="#F6F2E9"/>
          <polygon points="184,6 332,6 314,27 202,27" fill="#FFFDF6" stroke="#DDD4C3" stroke-width="1"/>
          <polygon points="214,42 302,42 293,58 223,58" fill="#FFF9E8" stroke="#DDD4C3" stroke-width="0.9"/>

          <!-- Corridor Floor with True 1-Point Perspective Tile Grid -->
          <polygon points="0,353.4 160,226 356,226 516,353.4 516,356 0,356" fill="url(#s6-floor-grad)"/>
          <line x1="199.2" y1="226" x2="92.2" y2="356" stroke="#D8CCB8" stroke-width="0.9"/>
          <line x1="238.4" y1="226" x2="202.7" y2="356" stroke="#D8CCB8" stroke-width="0.9"/>
          <line x1="277.6" y1="226" x2="313.3" y2="356" stroke="#D8CCB8" stroke-width="0.9"/>
          <line x1="316.8" y1="226" x2="423.8" y2="356" stroke="#D8CCB8" stroke-width="0.9"/>
          <line x1="142.4" y1="240" x2="373.6" y2="240" stroke="#D8CCB8" stroke-width="0.9"/>
          <line x1="119.8" y1="258" x2="396.2" y2="258" stroke="#D8CCB8" stroke-width="0.9"/>
          <line x1="90.9" y1="281" x2="425.1" y2="281" stroke="#D8CCB8" stroke-width="0.9"/>
          <line x1="52.0" y1="312" x2="464.0" y2="312" stroke="#D8CCB8" stroke-width="0.9"/>

          <!-- Warm Left Corridor Wall -->
          <polygon points="0,0 56.6,0 160,76 160,226 0,353.4" fill="url(#s6-left-wall)" stroke="#3B4D6B" stroke-width="1.05" stroke-opacity="0.45"/>
          <polygon points="44,104 114,117 114,224 44,264" fill="#ECE4D6" stroke="#CFC4B0" stroke-width="1"/>
          <polygon points="0,337 160,218 160,226 0,353.4" fill="#D4C9B6" stroke="#B7A992" stroke-width="0.8"/>
          <polygon points="0,353.4 160,226 168,226 12,356" fill="#3B4D6B" fill-opacity="0.06"/>

          <!-- Warm Corridor Back Wall -->
          <rect x="160" y="76" width="196" height="150" fill="{KERTAS_50}" stroke="#3B4D6B" stroke-width="1.05" stroke-opacity="0.45"/>
          <rect x="160" y="76" width="196" height="6" fill="#3B4D6B" fill-opacity="0.04"/>
          <rect x="160" y="218" width="196" height="8" fill="#DED5C4" stroke="#BFB29B" stroke-width="0.7"/>
          <rect x="160" y="226" width="196" height="6" fill="#3B4D6B" fill-opacity="0.05"/>

          <!-- Right Corridor Wall -->
          <polygon points="459.4,0 516,0 516,353.4 356,226 356,76" fill="url(#s6-right-wall)" stroke="#3B4D6B" stroke-width="1.05" stroke-opacity="0.45"/>
          <polygon points="468,303 516,338 516,353.4 468,315" fill="#D5CBB8" stroke="#B5A790" stroke-width="0.8"/>
          <polygon points="468,315 516,353.4 504,356 460,318" fill="#3B4D6B" fill-opacity="0.06"/>

          <!-- Interior of Conference Room R.402 (clipped cleanly inside open doorway x=364..468) -->
          <g clip-path="url(#s6-door-clip)">
            <rect x="364" y="52" width="108" height="36" fill="#F4EFE4"/>
            <rect x="364" y="86" width="108" height="136" fill="#FCF8EF"/>
            <rect x="364" y="86" width="108" height="5" fill="#3B4D6B" fill-opacity="0.05"/>
            <rect x="364" y="216" width="108" height="6" fill="#D8CEBC"/>

            <!-- Wall-Mounted Presentation Display -->
            <rect x="415" y="112" width="50" height="46" rx="3" fill="{BIRU_900}"/>
            <rect x="418" y="115" width="44" height="40" rx="1.8" fill="#EFEAE0"/>
            <rect x="424" y="138" width="7" height="11" rx="1" fill="{BIRU_900}" fill-opacity="0.55"/>
            <rect x="434" y="130" width="7" height="19" rx="1" fill="{KUNYIT}" fill-opacity="0.90"/>
            <rect x="444" y="124" width="7" height="25" rx="1" fill="{DAUN}" fill-opacity="0.78"/>

            <!-- Interior Warm Oak Floor -->
            <rect x="364" y="222" width="108" height="94" fill="#E6D2B2"/>
            <line x1="364" y1="238" x2="472" y2="238" stroke="#D0B892" stroke-width="0.9"/>
            <line x1="364" y1="258" x2="472" y2="258" stroke="#D0B892" stroke-width="0.9"/>
            <line x1="364" y1="282" x2="472" y2="282" stroke="#D0B892" stroke-width="0.9"/>
            <line x1="396" y1="222" x2="472" y2="262" stroke="#D0B892" stroke-width="0.9"/>
            <line x1="428" y1="222" x2="472" y2="242" stroke="#D0B892" stroke-width="0.9"/>

            <!-- Subtle Floor Swing Arc -->
            <path d="M408,222 Q428,240 422,276" fill="none" stroke="#B68B4C" stroke-width="1.1" stroke-dasharray="4 3" opacity="0.65"/>

            <!-- Grounded Meeting Chair -->
            <line x1="436" y1="214" x2="436" y2="240" stroke="#2F3F5C" stroke-width="1.8"/>
            <line x1="454" y1="214" x2="454" y2="240" stroke="#2F3F5C" stroke-width="1.8"/>
            <rect x="433" y="211" width="24" height="5" rx="2" fill="{BIRU_900}" stroke="#2F3F5C" stroke-width="0.8"/>
            <rect x="434" y="187" width="22" height="19" rx="3.5" fill="{BIRU_900}" stroke="#2F3F5C" stroke-width="0.9"/>

            <!-- Grounded Conference Table -->
            <polygon points="414,247 472,247 472,273 448,273" fill="#6E4F24" fill-opacity="0.20"/>
            <line x1="420" y1="206" x2="420" y2="248" stroke="#2F3F5C" stroke-width="2.4" stroke-linecap="round"/>
            <line x1="451" y1="217" x2="451" y2="269" stroke="#2F3F5C" stroke-width="2.8" stroke-linecap="round"/>
            <line x1="420" y1="236" x2="451" y2="253" stroke="#53688A" stroke-width="1.5"/>
            <polygon points="417,201 472,201 472,213 450,213" fill="#FAF6EE" stroke="#2F3F5C" stroke-width="0.95"/>
            <polygon points="417,201 450,213 450,219 417,206" fill="#C98C1E" stroke="#8C6011" stroke-width="0.85"/>
            <rect x="450" y="213" width="22" height="6" fill="#B57B14" stroke="#8C6011" stroke-width="0.85"/>

            <!-- Soft shadow under inward-swung door leaf -->
            <polygon points="364,232 408,222 414,225 370,236" fill="#5A3F1A" fill-opacity="0.20"/>

            <!-- Warm Wooden Door Leaf Swung 65-deg INWARD into R.402 -->
            <polygon points="364,98 408,112 408,222 364,232" fill="#E9B44C" stroke="#8C6011" stroke-width="1.2"/>
            <polygon points="408,112 412,113.5 412,221 408,222" fill="#C98C1E" stroke="#8C6011" stroke-width="0.9"/>
            <polygon points="371,109 401,119 401,161 371,158" fill="#F2C363" stroke="#C98C1E" stroke-width="0.9"/>
            <polygon points="371,169 401,171 401,212 371,219" fill="#F2C363" stroke="#C98C1E" stroke-width="0.9"/>
            <rect x="363.5" y="116" width="3.5" height="10" rx="1" fill="#2F3F5C"/>
            <rect x="363.5" y="203" width="3.5" height="10" rx="1" fill="#2F3F5C"/>
            <rect x="398" y="162" width="5" height="10" rx="1.5" fill="#2F3F5C"/>
            <line x1="401" y1="167" x2="391" y2="167.5" stroke="#2F3F5C" stroke-width="2.5" stroke-linecap="round"/>
          </g>

          <!-- Refined Architectural Door Frame / Jamb & Floor Threshold Sill -->
          <polygon points="359,96 364,98 364,232 359,229" fill="#2F3F5C"/>
          <polygon points="468,52 477,46 477,322 468,315" fill="#3D5173"/>
          <polygon points="359,96 477,46 468,52 364,98" fill="#2F3F5C"/>
          <line x1="364" y1="232" x2="468" y2="315" stroke="#B7A68C" stroke-width="2.8"/>

          <!-- Luminous 3D Perspective Emerald Arrival Floor Ribbon & Chevrons (unified with Layar 4 AR) entering open R.402 oak floor -->
          <ellipse cx="312" cy="298" rx="142" ry="52" fill="url(#s6-floor-glow)"/>
          <path d="M258,354 L258,298 Q258,277 284,277 L430,277" fill="none" stroke="#2FA36B" stroke-opacity="0.26" stroke-width="22" stroke-linecap="round"/>
          <path d="M258,354 L258,298 Q258,277 284,277 L430,277" fill="none" stroke="url(#s6-ar-ribbon)" stroke-width="7.8" stroke-linecap="round"/>
          <!-- Perspective 3D Glowing Emerald Chevrons (#44C488 -> #2FA36B -> #1F6E4A) -->
          <polygon points="230,343 258,326 286,343 276,350 258,338 240,350" fill="#44C488" fill-opacity="0.96"/>
          <polygon points="237,315 258,302 279,315 271,320.5 258,311.5 245,320.5" fill="#34B379" fill-opacity="0.96"/>
          <polygon points="249,289.5 266,277 281.5,288.5 274.5,293.5 265.2,286.2 255.5,293.5" fill="#2FA36B" fill-opacity="0.96"/>
          <polygon points="328,268.5 352,277 328,285.5 331.5,279.6 341,277 331.5,274.4" fill="{DAUN}"/>
          <polygon points="380,269.3 401,277 380,284.7 383,279.5 391.5,277 383,274.5" fill="{DAUN}"/>
          <!-- Glowing Perspective 3D Arrival Target Ring Cleanly on Open Oak Floor inside R.402 -->
          <ellipse cx="432" cy="277" rx="13.5" ry="7.4" fill="{DAUN}" fill-opacity="0.26"/>
          <ellipse cx="432" cy="277" rx="8.2" ry="4.5" fill="{DAUN}" stroke="{WHITE}" stroke-width="2.1"/>

          <!-- Wall Plaque R. 402 -->
          <rect x="284" y="130" width="64" height="27" rx="7" fill="{BIRU_900}"/>
          <text x="316" y="148" text-anchor="middle" font-family="{GS_FONT}" font-size="13.5" font-weight="700" fill="{KERTAS_50}">R. 402</text>

          <!-- Circular Green Arrival Check Medallion -->
          <circle cx="216" cy="150" r="25" fill="{DAUN}" stroke="{WHITE}" stroke-width="3.8"/>
          <path d="M204 150.5 212.5 159.5 229 141.5" fill="none" stroke="{WHITE}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>

        <span class="s6-hero-badge">R.402 · Tiba</span>
      </div>

      <!-- Signature ARAHIN Folder-Tab Arrival Card (#FBE8B6) + Dark Spotlight Metric Tile (4730c0a1.jpg inspired!) -->
      <div class="folder-wrap s6-folder-wrap">
        <div class="folder-tabs">
          <div class="ftab ftab-active">Tujuan Tercapai</div>
          <div class="ftab">60 m</div>
          <div class="ftab-green-pill">Patokan Valid</div>
        </div>

        <div class="folder-body s6-folder-body">
          <!-- Crisp White Top Card: Title + 3 Nearby Facilities -->
          <div class="s6-white-top">
            <div class="s6-card-head">
              <div style="min-width:0;">
                <div class="s6-card-title">Anda Tiba di Ruang Rapat 402</div>
                <div class="s6-card-sub">Tower Sains · L4 Timur · Bebas tangga</div>
              </div>
            </div>

            <div class="s6-fac-strip">
              <div class="s6-fac-item">
                <div class="s6-fac-ico" style="background:{TONAL_GREEN};">{ico_mosque(DAUN, 16)}</div>
                <div class="s6-fac-name">Musala</div>
                <div class="s6-fac-dist">12 m</div>
              </div>
              <div class="s6-fac-item">
                <div class="s6-fac-ico" style="background:{TONAL_GOLD};">{ico_washroom(BIRU_900, 16)}</div>
                <div class="s6-fac-name">Toilet</div>
                <div class="s6-fac-dist">18 m</div>
              </div>
              <div class="s6-fac-item">
                <div class="s6-fac-ico" style="background:{TONAL_CORAL};">{ico_stairs(BATA_700, 16)}</div>
                <div class="s6-fac-name">Darurat</div>
                <div class="s6-fac-dist">20 m</div>
              </div>
            </div>
          </div>

          <!-- Creative Bento Metric Grid on Golden Folder Surface w/ 1 High-Contrast Dark Midnight Tile (4730c0a1.jpg!) -->
          <div class="s6-metric-grid">
            <div class="s6-mtile">
              <span class="s6-mlbl">Jarak Tempuh</span>
              <span class="s6-mval">60 m</span>
              <span class="s6-msub">~2 mnt jalan kaki</span>
            </div>
            <div class="s6-mtile s6-mtile-dark">
              <span class="s6-mlbl-dark">Pintu Bebas Tangga</span>
              <span class="s6-mval-dark">110 cm</span>
              <span class="s6-msub-dark">Ramah kursi roda</span>
            </div>
            <div class="s6-mtile">
              <span class="s6-mlbl">Akses Vertikal</span>
              <span class="s6-mval">Lift L1-L4</span>
              <span class="s6-msub">Tanpa anak tangga</span>
            </div>
            <div class="s6-mtile">
              <span class="s6-mlbl">Rute Koridor</span>
              <span class="s6-mval">1 Belokan</span>
              <span class="s6-msub">Lurus dari Lift L4</span>
            </div>
          </div>

          <!-- Two Balanced Action Buttons -->
          <div class="s6-actions">
            <span class="s6-btn-soft">
              {ico_share(BIRU_900, 15)}
              <span>Bagikan Tautan</span>
            </span>
            <span class="s6-btn-dark">
              <span>Selesai</span>
              {ico_arrow_right(KUNYIT_LIT, 15)}
            </span>
          </div>
        </div>
      </div>

      {bottom_capsule_navbar("map")}
    </div>
    """
    return phone_shell(inner, "Layar 6: Konfirmasi Tiba Tujuan", "Ringkasan tiba, fasilitas sekitar, dan metrik akses")


def screen_07_portal_pengelola() -> str:
    """Layar 7: Admin Portal harmonized 100% with Layar 1..6 — warm paper #F6F2E9, crisp white cards,
    warm #EFEAE0 Vision AI preview, unified #121F3D buttons, and signature Kunyit folder-tab analytics (#FBE8B6)."""
    bars = [
        ("Lobi", 18, 134, False),
        ("R.401", 24, 178, False),
        ("Musala", 29, 216, False),
        ("Lab", 22, 164, False),
        ("R.402", 42, 312, True),
        ("Toilet", 19, 142, False),
    ]
    bars_html = ""
    for lbl, val, h_px, is_peak in bars:
        bar_cls = "s7-bar s7-bar-peak" if is_peak else "s7-bar"
        num_cls = "s7-bar-num s7-bar-num-peak" if is_peak else "s7-bar-num"
        lbl_cls = "s7-bar-lbl s7-bar-lbl-peak" if is_peak else "s7-bar-lbl"
        peak_dot = '<span class="s7-peak-dot"></span>' if is_peak else ""
        bars_html += f"""
        <div class="s7-bar-col">
          <span class="{num_cls}">{val}</span>
          <div class="{bar_cls}" style="height:{h_px}px;">{peak_dot}</div>
          <span class="{lbl_cls}">{lbl}</span>
        </div>
        """

    inner = f"""
    <div class="studio-page s7-page">
      <!-- Clean Header: Portal Pengelola / Tower Sains + 5 Lantai + Siaran Darurat -->
      <div class="s7-header">
        <div>
          <div class="s7-eyebrow">Portal Pengelola</div>
          <div class="s7-title">Tower Sains</div>
        </div>
        <div class="s7-hdr-pills">
          <span class="s7-floor-pill">5 Lantai</span>
          <span class="s7-sos-pill">
            {ico_alert(WHITE, 13)}
            <span>Siaran Darurat</span>
          </span>
        </div>
      </div>

      <!-- 3 Crisp White KPI Cards -->
      <div class="s7-kpi-grid">
        <div class="s7-kpi-card">
          <div class="s7-kval">6 Ruang</div>
          <div class="s7-klbl">Terpetakan</div>
        </div>
        <div class="s7-kpi-card">
          <div class="s7-kval">1 Lift</div>
          <div class="s7-klbl">Aksesibel</div>
        </div>
        <div class="s7-kpi-card">
          <div class="s7-kval" style="color:{DAUN};">100%</div>
          <div class="s7-klbl" style="color:{DAUN};">UU PDP</div>
        </div>
      </div>

      <!-- 2-Column Side-by-Side Bento (Vision AI Denah | Tautan & Kode QR) -->
      <div class="s7-bento">
        <!-- Left Card: Vision AI Denah (warm harmonized surface & #EFEAE0 preview) -->
        <div class="s7-bento-vision">
          <div class="s7-bv-head">
            <div class="s7-b-title">Vision AI Denah</div>
            <span class="s7-hitl-chip">HITL Wajib</span>
          </div>
          <div class="s7-b-sub">Draf 0-1000 siap tinjau admin</div>

          <!-- Clean Mini Flat-Shaded Isometric Preview on Warm #EFEAE0 Paper -->
          <div class="s7-iso-mini">
            <svg width="100%" height="100%" viewBox="0 0 218 86" preserveAspectRatio="xMidYMid slice">
              <rect x="0" y="0" width="218" height="86" fill="{MAP_BG}"/>
              <polygon points="109,14 194,45 109,76 24,45" fill="#FAF7F0"/>
              <polygon points="109,76 194,45 194,51 109,82" fill="#C4B9A5"/>
              <polygon points="24,45 109,76 109,82 24,51" fill="#DBD2C1"/>
              <polygon points="109,20 148,34 114,47 75,33" fill="{TONAL_GOLD_CARD}"/>
              <polygon points="114,47 148,34 148,40 114,53" fill="#DFB054"/>
              <polygon points="56,39 92,52 68,61 32,48" fill="{TONAL_GREEN}"/>
              <polygon points="124,49 162,35 184,43 146,57" fill="#F2EFE8"/>
              <polyline points="68,54 109,40 132,32" fill="none" stroke="{BATA}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="68" cy="54" r="4" fill="{BIRU_900}" stroke="{WHITE}" stroke-width="1.5"/>
              <circle cx="132" cy="32" r="4.5" fill="{BATA}" stroke="{WHITE}" stroke-width="1.5"/>
            </svg>
          </div>

          <div class="s7-b-btns">
            <span class="s7-btn-ghost">{ico_upload(BIRU_900, 13)} Unggah</span>
            <span class="s7-btn-navy">Editor HITL</span>
          </div>
        </div>

        <!-- Right Card: Tautan & Kode QR -->
        <div class="s7-bento-qr">
          <div class="s7-bq-head">
            <div class="s7-b-title">Tautan &amp; Kode QR</div>
            <div class="s7-b-url">arahin.app/tower-sains</div>
          </div>

          <div class="s7-qr-box">
            {qr_matrix_svg(90)}
          </div>

          <div class="s7-b-btns">
            <span class="s7-btn-ghost">{ico_copy(BIRU_900, 12)} Salin</span>
            <span class="s7-btn-navy">{ico_download(WHITE, 12)} Unduh</span>
          </div>
        </div>
      </div>

      <!-- Signature ARAHIN Warm Kunyit Folder-Tab Analytics Card (#FBE8B6) -->
      <div class="s7-folder-wrap">
        <div class="s7-folder-tabs">
          <div class="s7-ftab s7-ftab-active">Analitik Kunjungan</div>
          <div class="s7-ftab">7 Hari</div>
          <div class="s7-ftab-badge">154 Sesi</div>
        </div>

        <div class="s7-folder-body">
          <div class="s7-chart-meta">
            <span class="s7-chart-sub">Agregat anonim patuh UU PDP</span>
            <span class="s7-peak-pill">Puncak: R.402</span>
          </div>

          <div class="s7-folder-pills">
            <div class="s7-fp-tile">
              <span class="s7-fp-val">+18%</span>
              <span class="s7-fp-lbl">Pekan ini</span>
            </div>
            <div class="s7-fp-tile">
              <span class="s7-fp-val">64%</span>
              <span class="s7-fp-lbl">Rute bebas tangga</span>
            </div>
            <div class="s7-fp-tile">
              <span class="s7-fp-val">0 byte</span>
              <span class="s7-fp-lbl">Data pribadi</span>
            </div>
          </div>

          <div class="s7-bars-wrap">
            <div class="s7-grid-lines">
              <span></span><span></span><span></span>
            </div>
            <div class="s7-bars-stage">
              {bars_html}
            </div>
          </div>

          <div class="s7-chart-foot">
            <span>Tujuan Teratas: R.402 · 42 sesi</span>
            <span class="s7-foot-muted">Rata-rata 25,7 · Tanpa PII</span>
          </div>
        </div>
      </div>

      {bottom_capsule_navbar("user")}
    </div>
    """
    return phone_shell(inner, "Layar 7: Portal Pengelola", "Vision AI, tautan QR, dan analitik UU PDP")


def screen_08_mode_darurat() -> str:
    """High-contrast dark emergency inversion (#121F3D / #0B142B) carrying the exact ARAHIN folder-tab
    structural signature, with corrected down-right evacuation heading cone."""
    inner = f"""
    <div class="s8-page">
      <div class="s8-map-hero">
        {contiguous_2d_emergency_svg()}

        <div class="s8-turn-banner">
          <div class="s8-turn-tile">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M8 20v-7a3 3 0 0 1 3-3h7m0 0-4-4m4 4-4 4" stroke="{KERTAS_50}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="s8-turn-copy">
            <div class="s8-turn-main">Belok Kanan · 14 m</div>
            <div class="s8-turn-sub">Ke Tangga Timur · Lift nonaktif</div>
          </div>
          <span class="s8-emerg-tag">DARURAT</span>
        </div>

        <div class="s8-offline-chip">
          <span class="s8-live-dot"></span>
          <span>100% Luring · Sensor Kompas</span>
        </div>

        <div class="s8-compass-group">
          <span class="s8-dist-chip">20 m</span>
          <div class="s8-compass-dial">
            <svg width="42" height="42" viewBox="0 0 42 42" fill="none">
              <circle cx="21" cy="21" r="19" stroke="rgba(250,247,240,0.20)" stroke-width="1.2"/>
              <line x1="21" y1="4.5" x2="21" y2="7.5" stroke="{BATA}" stroke-width="1.8" stroke-linecap="round"/>
              <line x1="21" y1="34.5" x2="21" y2="37.5" stroke="rgba(250,247,240,0.35)" stroke-width="1.4" stroke-linecap="round"/>
              <line x1="4.5" y1="21" x2="7.5" y2="21" stroke="rgba(250,247,240,0.35)" stroke-width="1.4" stroke-linecap="round"/>
              <line x1="34.5" y1="21" x2="37.5" y2="21" stroke="{KUNYIT}" stroke-width="2" stroke-linecap="round"/>
              <polygon points="32,21 19,16.2 21.8,21 19,25.8" fill="{KUNYIT}"/>
              <polygon points="10.5,21 19,17.2 17.5,21 19,24.8" fill="{BATA}" fill-opacity="0.88"/>
              <circle cx="21" cy="21" r="2.2" fill="{KERTAS_50}"/>
            </svg>
          </div>
        </div>
      </div>

      <!-- Dark Inversion Folder-Tab Evacuation Sheet -->
      <div class="s8-folder-wrap">
        <div class="s8-folder-tabs">
          <span class="s8-ftab-on">Evakuasi Aktif</span>
          <span class="s8-ftab-off">Lantai 4</span>
          <span class="s8-return-btn">Kembali ke Peta</span>
        </div>

        <div class="s8-sheet">
          <div class="s8-sheet-top">
            <div class="s8-eta-group">
              <span class="s8-eta-val">~18 dtk</span>
              <span class="s8-eta-meta">20 m · Tangga Timur</span>
            </div>
            <span class="s8-safe-pill">Jalur Tangga</span>
          </div>

          <div class="s8-divider"></div>

          <div class="s8-timeline">
            <div class="s8-tl-rail"></div>
            <div class="s8-tl-row">
              <span class="s8-tl-node s8-tl-bata"></span>
              <span class="s8-tl-text">Lurus 14 m di Koridor Selatan</span>
              <span class="s8-tl-dist">Aktif</span>
            </div>
            <div class="s8-tl-row">
              <span class="s8-tl-node s8-tl-kunyit"></span>
              <span class="s8-tl-text">Belok kanan 6 m ke Tangga Timur</span>
              <span class="s8-tl-dist">Belok</span>
            </div>
            <div class="s8-tl-row">
              <span class="s8-tl-node s8-tl-exit"></span>
              <span class="s8-tl-text s8-tl-text-muted">Turun ke L1 menuju Titik Kumpul</span>
              <span class="s8-tl-exit-lbl">EXIT</span>
            </div>
          </div>

          <div class="s8-quake-note">
            <span class="s8-quake-lbl">Gempa:</span> berlindung dari kaca sebelum evakuasi ke tangga.
          </div>
        </div>
      </div>

      {bottom_capsule_navbar("map", dark_screen=True)}
    </div>
    """
    return phone_shell(inner, "Layar 8: Mode Jalur Keluar Darurat", "Peta evakuasi gelap dan navigasi kompas luring", dark_screen=True)


# =============================================================================
# FULL SHEET HTML & CSS (v54 STUDIO-GRADE SYSTEM)
# =============================================================================
def build_sheet_html(title: str, subtitle: str, badge_label: str, body_row_html: str, balloon_file: str) -> str:
    return f"""<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<style>
  {build_font_css()}

  * {{
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }}

  html, body {{
    width: {W_PX}px;
    height: {H_PX}px;
    overflow: hidden;
    background: {KERTAS};
    color: {BIRU_900};
    font-family: "Plus Jakarta Sans", sans-serif;
    -webkit-font-smoothing: antialiased;
  }}

  .sheet {{
    position: relative;
    width: {W_PX}px;
    height: {H_PX}px;
    overflow: visible;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: {KERTAS};
  }}

  /* --- Top Official GSM Header Band --- */
  .gsm-hdr {{
    position: relative;
    height: 144px;
    width: {W_PX}px;
    flex-shrink: 0;
    overflow: hidden;
  }}

  .hdr-bg-svg {{
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }}

  .hdr-overlay {{
    position: relative;
    z-index: 2;
    height: 100%;
    padding: 0 54px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }}

  .hdr-left {{
    display: flex;
    align-items: center;
    gap: 22px;
  }}

  .hdr-brand-line {{
    display: flex;
    align-items: baseline;
    gap: 12px;
  }}

  .hdr-arahin {{
    font-family: "Hubot Sans", sans-serif;
    font-variation-settings: "wght" 900, "wdth" 82;
    font-size: 38px;
    letter-spacing: 0.01em;
  }}

  .hdr-sep {{
    font-size: 28px;
    font-weight: 800;
    color: {BETON};
  }}

  .hdr-sheet-title {{
    font-family: "Hubot Sans", sans-serif;
    font-variation-settings: "wght" 800, "wdth" 88;
    font-size: 31px;
    color: {BIRU_900};
  }}

  .hdr-sub {{
    font-size: 19px;
    font-weight: 600;
    color: {BETON};
    margin-top: 2px;
  }}

  .hdr-right {{
    display: flex;
    align-items: center;
    gap: 24px;
  }}

  .hdr-mono {{
    font-family: "Atkinson Hyperlegible Mono", monospace;
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: {KERTAS_50};
  }}

  .hdr-crane-medallion {{
    width: 82px;
    height: 82px;
    border-radius: 50%;
    background: {WHITE};
    border: 4px solid {KUNYIT};
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px;
  }}

  .hdr-crane-medallion img {{
    width: 100%;
    height: 100%;
    object-fit: contain;
  }}

  /* --- Main 4-Phone Editorial Stage --- */
  .stage {{
    flex: 1;
    padding: 20px 96px 10px 60px;
    display: flex;
    align-items: stretch;
    justify-content: space-between;
  }}

  .phone-col {{
    width: 582px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }}

  .conn-col {{
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-bottom: 64px;
  }}

  .pipe-col {{
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }}

  .pipe-dot {{
    width: 11px;
    height: 11px;
    border-radius: 50%;
  }}

  .pipe-stem {{
    width: 3.5px;
    height: 78px;
    background: {BETON};
    opacity: 0.35;
    border-radius: 2px;
  }}

  /* --- Realistic 3D Anodized Smartphone Bezel (SIGAP Hardware Shell) --- */
  .phone-frame {{
    position: relative;
    width: 594px;
    height: 1190px;
    background: linear-gradient(145deg, #243554 0%, #09101E 52%, #182742 100%);
    border-radius: 58px;
    padding: 15px;
    box-shadow:
      0 30px 58px -18px rgba(12, 22, 44, 0.44),
      0 10px 22px -8px rgba(12, 22, 44, 0.24),
      inset 0 0 0 2.5px rgba(255, 255, 255, 0.19),
      inset 0 0 0 6px rgba(0, 0, 0, 0.52);
  }}

  .phone-frame::before {{
    content: "";
    position: absolute;
    left: -5px;
    top: 196px;
    width: 5px;
    height: 70px;
    border-radius: 4px 0 0 4px;
    background: linear-gradient(180deg, #34476B 0%, #1B2942 100%);
    box-shadow: 0 92px 0 #243554, 0 -56px 0 -0.5px #243554;
  }}

  .phone-frame::after {{
    content: "";
    position: absolute;
    right: -5px;
    top: 248px;
    width: 5px;
    height: 108px;
    border-radius: 0 4px 4px 0;
    background: linear-gradient(180deg, #34476B 0%, #1B2942 100%);
  }}

  .phone-screen {{
    position: relative;
    width: 100%;
    height: 100%;
    background: {CANVAS_BG};
    border-radius: 43px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    font-family: "Google Sans", "Plus Jakarta Sans", sans-serif;
    box-shadow: inset 0 0 0 1px rgba(18, 31, 61, 0.08);
  }}

  .phone-screen * {{
    font-family: "Google Sans", "Plus Jakarta Sans", sans-serif;
  }}

  .phone-screen.dark-screen {{
    background: #0B142B;
    color: {KERTAS_50};
  }}

  .status-overlay {{
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 46px;
    padding: 10px 26px 0 26px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    z-index: 20;
    pointer-events: none;
  }}

  .sb-time {{
    font-size: 14.5px;
    font-weight: 700;
    letter-spacing: 0.01em;
    width: 68px;
  }}

  .dynamic-island {{
    width: 118px;
    height: 27px;
    border-radius: 15px;
    background: #060B14;
    box-shadow: inset 0 0 0 1.3px rgba(255, 255, 255, 0.10);
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 10px;
  }}

  .di-lens {{
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #5B8FD9, #0B1528 72%);
    box-shadow: inset 0 0 0 0.8px rgba(255, 255, 255, 0.14);
  }}

  .sb-icons {{
    width: 68px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 5px;
  }}

  .screen-canvas {{
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }}

  .home-pill-wrap {{
    position: absolute;
    bottom: 7px;
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    z-index: 20;
    pointer-events: none;
  }}

  .home-pill {{
    width: 144px;
    height: 5px;
    border-radius: 3px;
  }}

  .phone-caption {{
    margin-top: 10px;
    text-align: center;
  }}

  .cap-title {{
    font-family: "Hubot Sans", sans-serif;
    font-variation-settings: "wght" 800, "wdth" 90;
    font-size: 23px;
    color: {BIRU_900};
  }}

  .cap-sub {{
    font-size: 17px;
    font-weight: 600;
    color: {BETON};
    margin-top: 2px;
  }}

  /* =========================================================
     SHARED STUDIO-GRADE UI PRIMITIVES (ZERO CARTOON OUTLINES)
     ========================================================= */
  .studio-page {{
    flex: 1;
    min-height: 0;
    background: {CANVAS_BG};
    padding: 52px 20px 20px 20px;
    display: flex;
    flex-direction: column;
    position: relative;
  }}

  .studio-icon-btn {{
    position: relative;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: {WHITE};
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 4px 12px rgba(18, 31, 61, 0.055);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }}

  /* --- Signature ARAHIN Folder-Tab System (4730c0a1.jpg inspired, unified across all screens) --- */
  .folder-wrap {{
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
  }}

  .folder-tabs {{
    display: flex;
    align-items: flex-end;
    gap: 6px;
    padding-right: 2px;
    flex-shrink: 0;
  }}

  .ftab {{
    background: {FOLDER_TAB_MUTED};
    color: {KUNYIT_700};
    border-radius: 14px 14px 0 0;
    padding: 7px 13px 6px 13px;
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.1;
  }}

  .ftab-active {{
    background: {TONAL_GOLD_CARD};
    color: {BIRU_900};
    padding: 8px 16px 7px 16px;
    font-size: 13px;
    font-weight: 700;
  }}

  .ftab-right-pill {{
    margin-left: auto;
    margin-bottom: 5px;
    background: {WHITE};
    border: 1px solid rgba(18, 31, 61, 0.08);
    border-radius: 999px;
    padding: 4px 10px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    font-weight: 700;
    color: {BIRU_900};
  }}

  .ftab-dark-pill {{
    margin-left: auto;
    margin-bottom: 5px;
    background: {BIRU_900};
    color: {WHITE};
    border-radius: 999px;
    padding: 5px 11px;
    font-size: 11px;
    font-weight: 700;
  }}

  .ftab-green-pill {{
    margin-left: auto;
    margin-bottom: 5px;
    background: {TONAL_GREEN};
    color: {DAUN};
    border-radius: 999px;
    padding: 5px 11px;
    font-size: 11px;
    font-weight: 700;
  }}

  .folder-body {{
    background: {TONAL_GOLD_CARD};
    border-radius: 0 22px 22px 22px;
    padding: 10px;
    box-shadow: 0 8px 20px rgba(133, 90, 4, 0.09);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }}

  .sheet-drag-handle {{
    width: 36px;
    height: 4px;
    border-radius: 999px;
    background: rgba(18, 31, 61, 0.14);
    margin: 0 auto 2px auto;
    flex-shrink: 0;
  }}

  /* --- Preserved v49 Minimalist Dark Notched Capsule Navbar --- */
  .s1-nav-wrap {{
    position: relative;
    width: 100%;
    height: 86px;
    flex-shrink: 0;
    margin-top: auto;
  }}

  .s1-nav-svg {{
    position: absolute;
    inset: 0;
    width: 100%;
    height: 86px;
    display: block;
    filter: drop-shadow(0 6px 14px rgba(18, 31, 61, 0.16));
  }}

  .s1-nav-fab {{
    position: absolute;
    left: 50%;
    top: 2px;
    transform: translateX(-50%);
    width: 54px;
    height: 54px;
    border-radius: 50%;
    background: {KUNYIT};
    border: 2.5px solid {CANVAS_BG};
    box-shadow: 0 5px 14px rgba(18, 31, 61, 0.22);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 3;
  }}

  .s1-nav-fab-white {{
    border-color: {WHITE};
  }}

  .s1-nav-fab-active {{
    border: 2.5px solid {WHITE};
    box-shadow: 0 0 0 2.5px {BIRU_900}, 0 6px 16px rgba(18, 31, 61, 0.26);
  }}

  .s1-nav-fab-dark {{
    border: 2px solid #0B142B;
    box-shadow: 0 4px 14px rgba(5, 10, 22, 0.45);
  }}

  .s1-nav-slots {{
    position: absolute;
    left: 12px;
    right: 12px;
    top: 26px;
    height: 58px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    z-index: 2;
  }}

  .s1-nav-slot {{
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    opacity: 0.72;
    flex-shrink: 0;
  }}

  .s1-nav-slot-active {{
    opacity: 1;
  }}

  .s1-nav-active-bar {{
    position: absolute;
    bottom: 5px;
    width: 18px;
    height: 2.5px;
    border-radius: 2px;
    background: {WHITE};
  }}

  .s1-nav-spacer {{
    width: 78px;
    flex-shrink: 0;
  }}

  /* =========================================================
     LAYAR 1: AKSES TAUTAN LOKASI (UNIFIED FOLDER-TAB EDITION)
     ========================================================= */
  .s1-page {{
    gap: 13px;
  }}

  .s1-header {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }}

  .s1-brand-left {{
    display: flex;
    align-items: center;
    gap: 10px;
  }}

  .s1-logo-box {{
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: {WHITE};
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 4px 12px rgba(18, 31, 61, 0.055);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }}

  .s1-loc-title {{
    font-size: 17px;
    font-weight: 700;
    color: {BIRU_900};
    letter-spacing: -0.015em;
    line-height: 1.15;
  }}

  .s1-status-row {{
    display: flex;
    align-items: center;
    gap: 5px;
    margin-top: 2px;
    font-size: 12px;
  }}

  .s1-live-dot {{
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: {DAUN};
  }}

  .s1-live-txt {{
    font-weight: 700;
    color: {DAUN};
  }}

  .s1-status-sep {{
    color: {MUTED};
  }}

  .s1-status-muted {{
    font-weight: 500;
    color: {BETON};
  }}

  .s1-notif-dot {{
    position: absolute;
    top: 8px;
    right: 9px;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: {BATA};
    border: 1.5px solid {WHITE};
  }}

  .s1-search-bar {{
    height: 46px;
    border-radius: 15px;
    background: {WHITE};
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 4px 12px rgba(18, 31, 61, 0.045);
    padding: 0 6px 0 14px;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }}

  .s1-search-placeholder {{
    flex: 1;
    font-size: 13.5px;
    font-weight: 500;
    color: {MUTED};
  }}

  .s1-mic-chip {{
    width: 34px;
    height: 34px;
    border-radius: 11px;
    background: {TONAL_GOLD_CARD};
    display: flex;
    align-items: center;
    justify-content: center;
  }}

  .s1-folder-wrap {{
    flex-shrink: 0;
  }}

  .s1-folder-body {{
    gap: 10px;
  }}

  .s1-hero-art {{
    position: relative;
    height: 298px;
    width: 100%;
    border-radius: 15px;
    overflow: hidden;
    border: 1px solid rgba(133, 90, 4, 0.14);
  }}

  .s1-dot-green {{
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: {DAUN};
  }}

  .s1-hero-inner-card {{
    background: {WHITE};
    border-radius: 16px;
    padding: 13px 14px 14px 14px;
    box-shadow: 0 4px 14px rgba(18, 31, 61, 0.06);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }}

  .s1-hero-head {{
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }}

  .s1-hero-title {{
    font-size: 19.5px;
    font-weight: 700;
    color: {BIRU_900};
    letter-spacing: -0.02em;
    line-height: 1.15;
  }}

  .s1-hero-sub {{
    font-size: 12.5px;
    font-weight: 500;
    color: {BETON};
    margin-top: 2px;
  }}

  .s1-tonal-badge {{
    background: {TONAL_GREEN};
    color: {DAUN};
    border-radius: 999px;
    padding: 5px 10px;
    font-size: 11px;
    font-weight: 700;
    flex-shrink: 0;
  }}

  .s1-metrics-strip {{
    background: {CANVAS_BG};
    border-radius: 12px;
    padding: 8px 8px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }}

  .s1-metric-cell {{
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 0 4px;
  }}

  .s1-metric-cell + .s1-metric-cell {{
    border-left: 1px solid rgba(18, 31, 61, 0.08);
  }}

  .s1-mval {{
    font-size: 13px;
    font-weight: 700;
    color: {BIRU_900};
    line-height: 1.15;
  }}

  .s1-mlbl {{
    font-size: 10.5px;
    font-weight: 500;
    color: {BETON};
  }}

  .s1-primary-cta {{
    height: 44px;
    border-radius: 13px;
    background: {BIRU_900};
    color: {WHITE};
    font-size: 14.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }}

  .s1-origin-card {{
    background: {WHITE};
    border-radius: 18px;
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 5px 15px rgba(18, 31, 61, 0.05);
    padding: 12px 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
  }}

  .s1-origin-icon {{
    width: 42px;
    height: 42px;
    border-radius: 13px;
    background: {TONAL_GOLD_CARD};
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }}

  .s1-origin-info {{
    flex: 1;
    min-width: 0;
  }}

  .s1-origin-eyebrow {{
    font-size: 11px;
    font-weight: 600;
    color: {MUTED};
  }}

  .s1-origin-title {{
    font-size: 15px;
    font-weight: 700;
    color: {BIRU_900};
    line-height: 1.2;
  }}

  .s1-origin-sub {{
    font-size: 12px;
    font-weight: 500;
    color: {BETON};
    margin-top: 1px;
  }}

  .s1-origin-btn {{
    background: {SURFACE_TILE};
    color: {BIRU_900};
    border-radius: 10px;
    padding: 7px 14px;
    font-size: 12.5px;
    font-weight: 700;
    flex-shrink: 0;
  }}

  .s1-shortcuts-head {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 2px 2px 0 2px;
    flex-shrink: 0;
  }}

  .s1-sec-lbl {{
    font-size: 13.5px;
    font-weight: 700;
    color: {BIRU_900};
  }}

  .s1-sec-link {{
    font-size: 12px;
    font-weight: 700;
    color: {KUNYIT_700};
  }}

  .s1-shortcut-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 11px;
    flex-shrink: 0;
  }}

  .s1-shortcut-card {{
    background: {WHITE};
    border-radius: 18px;
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 5px 15px rgba(18, 31, 61, 0.05);
    padding: 15px 15px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }}

  .s1-sc-foot {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 8px;
    border-top: 1px solid rgba(18, 31, 61, 0.06);
  }}

  .s1-sc-pill {{
    font-size: 11px;
    font-weight: 600;
    color: {BETON};
  }}

  .s1-sc-top {{
    display: flex;
    align-items: center;
    justify-content: space-between;
  }}

  .s1-sc-ico {{
    width: 36px;
    height: 36px;
    border-radius: 11px;
    display: flex;
    align-items: center;
    justify-content: center;
  }}

  .s1-sc-dist {{
    border-radius: 999px;
    padding: 4px 9px;
    font-size: 11.5px;
    font-weight: 700;
  }}

  .s1-sc-title {{
    font-size: 14.5px;
    font-weight: 700;
    color: {BIRU_900};
  }}

  .s1-sc-sub {{
    font-size: 11.5px;
    font-weight: 500;
    color: {BETON};
    margin-top: 2px;
  }}

  /* =========================================================
     LAYAR 2: VOICE AI CONCIERGE (MIDNIGHT STAGE + FOLDER-TAB)
     ========================================================= */
  .s2-page {{
    gap: 13px;
  }}

  .s2-header {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }}

  .s2-header-title {{
    font-size: 17.5px;
    font-weight: 700;
    color: {BIRU_900};
    letter-spacing: -0.015em;
  }}

  .s2-model-pill {{
    background: {TONAL_GOLD_CARD};
    color: {BIRU_900};
    border-radius: 999px;
    padding: 6px 12px;
    font-size: 11.5px;
    font-weight: 700;
  }}

  .s2-voice-stage {{
    border-radius: 24px;
    background: radial-gradient(circle at 50% 38%, #1C315E 0%, {BIRU_900} 68%, #0C162D 100%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 12px 26px rgba(18, 31, 61, 0.22);
    padding: 14px 15px 16px 15px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 11px;
    flex-shrink: 0;
  }}

  .s2-stage-topbar {{
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }}

  .s2-listen-pill {{
    background: rgba(255, 255, 255, 0.10);
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 999px;
    padding: 5px 11px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 11.5px;
    font-weight: 700;
    color: {KERTAS_50};
  }}

  .s2-listen-bars {{
    display: inline-flex;
    align-items: center;
    gap: 2.5px;
    height: 14px;
  }}

  .s2-listen-bars i {{
    width: 2.6px;
    border-radius: 2px;
    background: {KUNYIT};
    display: block;
  }}

  .s2-floor-chip {{
    background: rgba(251, 232, 182, 0.18);
    border: 1px solid rgba(251, 232, 182, 0.30);
    color: {TONAL_GOLD_CARD};
    border-radius: 999px;
    padding: 5px 11px;
    font-size: 11.5px;
    font-weight: 700;
  }}

  .s2-wave-stage {{
    height: 186px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }}

  .s2-transcript-bubble {{
    width: 100%;
    background: {WHITE};
    border-radius: 15px;
    padding: 11px 14px;
    box-shadow: 0 6px 18px rgba(5, 10, 22, 0.25);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }}

  .s2-transcript-txt {{
    font-size: 14px;
    font-weight: 700;
    font-style: italic;
    color: {BIRU_900};
    letter-spacing: -0.01em;
  }}

  .s2-eq-mini {{
    display: flex;
    align-items: center;
    gap: 3px;
    height: 18px;
    flex-shrink: 0;
  }}

  .s2-eq-mini span {{
    width: 3.5px;
    border-radius: 3px;
    display: block;
  }}

  .s2-hero-dock {{
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 2px 4px 0 4px;
  }}

  .s2-dock-side {{
    height: 42px;
    min-width: 122px;
    padding: 0 14px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    font-size: 12.5px;
    font-weight: 700;
  }}

  .s2-dock-dark {{
    background: rgba(255, 255, 255, 0.11);
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: {WHITE};
  }}

  .s2-dock-lift {{
    background: rgba(31, 110, 74, 0.30);
    border: 1px solid rgba(110, 231, 183, 0.36);
    color: #A7F3D0;
  }}

  .s2-mic-ring-outer {{
    width: 76px;
    height: 76px;
    border-radius: 50%;
    background: rgba(240, 178, 50, 0.14);
    display: flex;
    align-items: center;
    justify-content: center;
  }}

  .s2-mic-ring-inner {{
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: rgba(240, 178, 50, 0.28);
    display: flex;
    align-items: center;
    justify-content: center;
  }}

  .s2-mic-fab {{
    width: 54px;
    height: 54px;
    border-radius: 50%;
    background: {KUNYIT};
    box-shadow: 0 6px 18px rgba(240, 178, 50, 0.42);
    display: flex;
    align-items: center;
    justify-content: center;
  }}

  .s2-folder-wrap {{
    flex: 1;
    min-height: 0;
  }}

  .s2-folder-body {{
    flex: 1;
    min-height: 0;
    justify-content: space-between;
    gap: 9px;
    padding: 10px;
  }}

  .s2-rcard {{
    flex: 1;
    background: {WHITE};
    border-radius: 16px;
    border: 1px solid rgba(18, 31, 61, 0.06);
    box-shadow: 0 4px 12px rgba(133, 90, 4, 0.08);
    padding: 11px 13px;
    display: flex;
    align-items: center;
    gap: 12px;
  }}

  .s2-rcard-top {{
    border: 1.6px solid rgba(18, 31, 61, 0.22);
    box-shadow: 0 6px 16px rgba(18, 31, 61, 0.10);
  }}

  .s2-rtile {{
    width: 52px;
    height: 52px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }}

  .s2-rbody {{
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }}

  .s2-rtitle {{
    font-size: 15px;
    font-weight: 700;
    color: {BIRU_900};
    line-height: 1.18;
  }}

  .s2-rsub {{
    font-size: 11.5px;
    font-weight: 500;
    color: {BETON};
  }}

  .s2-rtags {{
    display: flex;
    align-items: center;
    gap: 7px;
    margin-top: 2px;
  }}

  .s2-match-badge {{
    background: {TONAL_GREEN};
    color: {DAUN};
    border-radius: 999px;
    padding: 3px 8px;
    font-size: 10.5px;
    font-weight: 700;
  }}

  .s2-meta-dot {{
    font-size: 11px;
    font-weight: 600;
    color: {KUNYIT_700};
  }}

  .s2-soft-tag {{
    background: {SURFACE_TILE};
    color: {BETON};
    border-radius: 999px;
    padding: 3px 8px;
    font-size: 10.5px;
    font-weight: 600;
  }}

  .s2-rcta {{
    background: {BIRU_900};
    color: {WHITE};
    border-radius: 999px;
    padding: 8px 12px;
    font-size: 12px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
  }}

  .s2-rright {{
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }}

  .s2-rdist {{
    font-size: 13.5px;
    font-weight: 700;
    color: {BIRU_900};
  }}

  .s2-rchev {{
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: {SURFACE_TILE};
    display: flex;
    align-items: center;
    justify-content: center;
  }}

  /* =========================================================
     LAYAR 3: FULL-BLEED WARM 3D ISOMETRIC MAP + FOLDER SHEET
     ========================================================= */
  .s3-page {{
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    background: {MAP_BG};
    position: relative;
  }}

  .s3-map-hero {{
    position: relative;
    flex: 1;
    min-height: 0;
    width: 100%;
    overflow: hidden;
  }}

  .s3-map-svg {{
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }}

  .s3-float-top {{
    position: absolute;
    top: 54px;
    left: 18px;
    right: 18px;
    z-index: 6;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
  }}

  .s3-float-left {{
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }}

  .s3-loc-pill {{
    background: rgba(255, 255, 255, 0.96);
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 6px 18px rgba(18, 31, 61, 0.09);
    border-radius: 14px;
    padding: 8px 13px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 13.5px;
    font-weight: 700;
    color: {BIRU_900};
  }}

  .s3-route-chip {{
    background: {TONAL_GOLD_CARD};
    border: 1px solid rgba(133, 90, 4, 0.18);
    box-shadow: 0 4px 12px rgba(18, 31, 61, 0.07);
    border-radius: 999px;
    padding: 5px 11px;
    font-size: 11.5px;
    font-weight: 700;
    color: {BIRU_900};
  }}

  .s3-seg-switch {{
    background: rgba(255, 255, 255, 0.96);
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 6px 18px rgba(18, 31, 61, 0.09);
    border-radius: 14px;
    padding: 4px;
    display: flex;
    gap: 3px;
  }}

  .s3-seg-off {{
    padding: 6px 12px;
    font-size: 12.5px;
    font-weight: 700;
    color: {BETON};
  }}

  .s3-seg-on {{
    padding: 6px 13px;
    border-radius: 10px;
    background: {BIRU_900};
    color: {WHITE};
    font-size: 12.5px;
    font-weight: 700;
  }}

  .s3-floor-rail {{
    position: absolute;
    right: 16px;
    bottom: 36px;
    z-index: 6;
    background: rgba(255, 255, 255, 0.96);
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 8px 22px rgba(18, 31, 61, 0.11);
    border-radius: 15px;
    padding: 5px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }}

  .s3-fl-item {{
    width: 34px;
    height: 32px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    color: {BETON};
  }}

  .s3-fl-active {{
    background: {KUNYIT};
    color: {BIRU_900};
    box-shadow: 0 3px 8px rgba(240, 178, 50, 0.35);
  }}

  .s3-legend-pill {{
    position: absolute;
    left: 16px;
    bottom: 36px;
    z-index: 6;
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 5px 14px rgba(18, 31, 61, 0.09);
    border-radius: 999px;
    padding: 6px 12px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11.5px;
    font-weight: 600;
    color: {BIRU_900};
  }}

  .s3-leg-dot {{
    width: 7px;
    height: 7px;
    border-radius: 50%;
  }}

  .s3-leg-dash {{
    width: 18px;
    height: 3.5px;
    border-radius: 999px;
    background: {BATA};
  }}

  .s3-sheet {{
    position: relative;
    z-index: 8;
    margin-top: -26px;
    background: {CANVAS_BG};
    border-radius: 26px 26px 0 0;
    box-shadow: 0 -10px 28px rgba(18, 31, 61, 0.11);
    padding: 12px 20px 20px 20px;
    display: flex;
    flex-direction: column;
    gap: 0;
    flex-shrink: 0;
  }}

  .s3-sheet-tabs {{
    display: flex;
    align-items: flex-end;
    gap: 6px;
  }}

  .s3-stab-on {{
    background: {TONAL_GOLD_CARD};
    color: {BIRU_900};
    border-radius: 13px 13px 0 0;
    padding: 7px 14px 6px 14px;
    font-size: 12.5px;
    font-weight: 700;
  }}

  .s3-stab-off {{
    background: {FOLDER_TAB_MUTED};
    color: {KUNYIT_700};
    border-radius: 13px 13px 0 0;
    padding: 6px 12px 5px 12px;
    font-size: 11.5px;
    font-weight: 600;
  }}

  .s3-eta-tag {{
    margin-left: auto;
    margin-bottom: 5px;
    background: {WHITE};
    border: 1px solid rgba(18, 31, 61, 0.08);
    color: {BIRU_900};
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 11.5px;
    font-weight: 700;
  }}

  .s3-sheet-card {{
    background: {TONAL_GOLD_CARD};
    border-radius: 0 20px 20px 20px;
    padding: 11px 12px 12px 12px;
    margin-bottom: 10px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }}

  .s3-sheet-head {{
    background: {WHITE};
    border-radius: 14px;
    padding: 11px 13px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }}

  .s3-sheet-title {{
    font-size: 18px;
    font-weight: 700;
    color: {BIRU_900};
    letter-spacing: -0.015em;
  }}

  .s3-sheet-sub {{
    font-size: 12px;
    font-weight: 500;
    color: {BETON};
    margin-top: 2px;
  }}

  .s3-acc-pill {{
    background: {TONAL_GREEN};
    color: {DAUN};
    border-radius: 999px;
    padding: 5px 10px;
    font-size: 11.5px;
    font-weight: 700;
    flex-shrink: 0;
  }}

  .s3-ar-cta {{
    width: 100%;
    height: 45px;
    border-radius: 13px;
    background: {BIRU_900};
    color: {WHITE};
    font-size: 14px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }}

  /* =========================================================
     LAYAR 4: KAMERA AR TERBELAH (LIVE CORRIDOR + WHITE SHEET)
     ========================================================= */
  .s4-ar-top {{
    position: relative;
    height: 556px;
    flex-shrink: 0;
    padding: 52px 18px 34px 18px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
  }}

  .s4-corridor-svg {{
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }}

  .s4-top-pills {{
    position: relative;
    z-index: 3;
    display: flex;
    justify-content: space-between;
  }}

  .s4-pill-glass {{
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(18, 31, 61, 0.78);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.16);
    color: {WHITE};
    font-size: 12.5px;
    font-weight: 600;
    padding: 6px 13px;
    border-radius: 999px;
  }}

  .s4-hud-card {{
    position: relative;
    z-index: 3;
    margin: 0 12px;
    background: rgba(18, 31, 61, 0.88);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 18px;
    padding: 11px 14px;
    box-shadow: 0 12px 28px rgba(12, 22, 44, 0.30);
    display: flex;
    align-items: center;
    gap: 12px;
  }}

  .s4-hud-tile {{
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: {KUNYIT};
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }}

  .s4-hud-copy {{
    flex: 1;
    min-width: 0;
  }}

  .s4-hud-main {{
    font-size: 16.5px;
    font-weight: 700;
    color: {WHITE};
    line-height: 1.18;
  }}

  .s4-hud-sub {{
    font-size: 12px;
    font-weight: 500;
    color: {TONAL_GOLD_CARD};
    margin-top: 2px;
  }}

  .s4-hud-live {{
    background: rgba(240, 178, 50, 0.22);
    color: {KUNYIT_LIT};
    border-radius: 999px;
    padding: 4px 9px;
    font-size: 11px;
    font-weight: 700;
    flex-shrink: 0;
  }}

  .s4-scan-wrap {{
    position: relative;
    z-index: 3;
    display: flex;
    justify-content: flex-end;
  }}

  .s4-scan-chip {{
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(255, 255, 255, 0.96);
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 6px 18px rgba(18, 31, 61, 0.14);
    border-radius: 14px;
    padding: 8px 13px;
    font-size: 12.5px;
    font-weight: 700;
    color: {BIRU_900};
  }}

  .s4-bottom-sheet {{
    position: relative;
    z-index: 5;
    flex: 1;
    min-height: 0;
    margin-top: -20px;
    background: {WHITE};
    border-radius: 26px 26px 0 0;
    box-shadow: 0 -8px 26px rgba(18, 31, 61, 0.12);
    padding: 10px 20px 20px 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }}

  .s4-sheet-bar {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }}

  .s4-sheet-meta {{
    display: flex;
    align-items: center;
    gap: 8px;
  }}

  .s4-sheet-dest {{
    font-size: 15.5px;
    font-weight: 700;
    color: {BIRU_900};
  }}

  .s4-sheet-tag {{
    background: {SURFACE_TILE};
    color: {BETON};
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 11.5px;
    font-weight: 600;
  }}

  .s4-emerg-pill {{
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: {BATA};
    color: {WHITE};
    border-radius: 999px;
    padding: 7px 14px;
    font-size: 12px;
    font-weight: 700;
  }}

  .s4-mini-map-wrap {{
    flex: 1;
    min-height: 0;
    border-radius: 18px;
    border: 1px solid rgba(18, 31, 61, 0.08);
    overflow: hidden;
    background: {MAP_BG};
  }}

  /* =========================================================
     LAYAR 5: PETA PENUH & PINDAH LANTAI (WARM 2D + FOLDER-TAB)
     ========================================================= */
  .s5-page {{
    gap: 10px;
  }}

  .s5-eco-banner {{
    background: {TONAL_GOLD_CARD};
    border: 1px solid rgba(133, 90, 4, 0.16);
    border-radius: 15px;
    padding: 8px 13px;
    display: flex;
    align-items: center;
    gap: 11px;
    flex-shrink: 0;
  }}

  .s5-eco-ico {{
    width: 34px;
    height: 34px;
    border-radius: 11px;
    background: rgba(255, 255, 255, 0.72);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }}

  .s5-eco-title {{
    font-size: 13.5px;
    font-weight: 700;
    color: {BIRU_900};
    line-height: 1.2;
  }}

  .s5-eco-sub {{
    font-size: 11.5px;
    font-weight: 500;
    color: {KUNYIT_700};
    margin-top: 1px;
  }}

  .s5-map-card {{
    position: relative;
    flex: 1;
    min-height: 0;
    border-radius: 22px;
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 6px 20px rgba(18, 31, 61, 0.055);
    overflow: hidden;
    background: {MAP_BG};
  }}

  .s5-map-svg {{
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }}

  .s5-float-badge {{
    position: absolute;
    top: 12px;
    left: 12px;
    z-index: 4;
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 4px 12px rgba(18, 31, 61, 0.08);
    border-radius: 999px;
    padding: 5px 12px;
    font-size: 11.5px;
    font-weight: 700;
    color: {BIRU_900};
  }}

  .s5-float-dist {{
    position: absolute;
    top: 12px;
    right: 12px;
    z-index: 4;
    background: {BIRU_900};
    color: {KUNYIT_LIT};
    border-radius: 999px;
    padding: 5px 11px;
    font-size: 11.5px;
    font-weight: 700;
  }}

  .s5-floor-rail {{
    position: absolute;
    right: 12px;
    bottom: 14px;
    z-index: 5;
    background: rgba(255, 255, 255, 0.96);
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 8px 20px rgba(18, 31, 61, 0.12);
    border-radius: 14px;
    padding: 4px;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }}

  .s5-folder-wrap {{
    flex-shrink: 0;
  }}

  .s5-folder-body {{
    padding: 9px;
  }}

  .s5-trans-inner {{
    background: {WHITE};
    border-radius: 15px;
    padding: 12px 14px 13px 14px;
    display: flex;
    flex-direction: column;
    gap: 9px;
  }}

  .s5-stepper {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 6px;
  }}

  .s5-step {{
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }}

  .s5-step-node {{
    width: 33px;
    height: 33px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
  }}

  .s5-node-done {{
    background: {TONAL_GOLD_CARD};
    color: {BIRU_900};
  }}

  .s5-node-now {{
    background: {KUNYIT};
    color: {BIRU_900};
    box-shadow: 0 0 0 4px rgba(240, 178, 50, 0.24);
  }}

  .s5-node-next {{
    background: {SURFACE_TILE};
    color: {BETON};
  }}

  .s5-step-lbl {{
    font-size: 11.5px;
    font-weight: 600;
    color: {BETON};
  }}

  .s5-lbl-now {{
    color: {BIRU_900};
    font-weight: 700;
  }}

  .s5-step-line {{
    flex: 1;
    height: 2.5px;
    background: #E5DFD3;
    margin: 0 8px 17px 8px;
    border-radius: 2px;
  }}

  .s5-line-active {{
    background: {BIRU_900};
  }}

  .s5-trans-copy {{
    font-size: 12px;
    font-weight: 500;
    color: {BETON};
    text-align: center;
    line-height: 1.32;
  }}

  .s5-confirm-cta {{
    height: 44px;
    border-radius: 13px;
    background: {DAUN};
    color: {WHITE};
    font-size: 14px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }}

  /* =========================================================
     LAYAR 6: KONFIRMASI TIBA (FOLDER-TAB + DARK SPOTLIGHT TILE)
     ========================================================= */
  .s6-page {{
    gap: 11px;
  }}

  .s6-topbar {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }}

  .s6-top-title {{
    font-size: 17.5px;
    font-weight: 700;
    color: {BIRU_900};
    letter-spacing: -0.015em;
  }}

  .s6-top-chip {{
    background: {TONAL_GOLD_CARD};
    color: {BIRU_900};
    border-radius: 999px;
    padding: 6px 12px;
    font-size: 11.5px;
    font-weight: 700;
  }}

  .s6-hero-wrap {{
    position: relative;
    height: 364px;
    width: 100%;
    border-radius: 22px;
    overflow: hidden;
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 8px 22px rgba(18, 31, 61, 0.075);
    flex-shrink: 0;
  }}

  .s6-hero-badge {{
    position: absolute;
    top: 12px;
    right: 12px;
    background: rgba(18, 31, 61, 0.86);
    color: {WHITE};
    border-radius: 999px;
    padding: 5px 12px;
    font-size: 11.5px;
    font-weight: 700;
  }}

  .s6-folder-wrap {{
    flex: 1;
    min-height: 0;
  }}

  .s6-folder-body {{
    flex: 1;
    min-height: 0;
    justify-content: space-between;
    padding: 11px;
    gap: 10px;
  }}

  .s6-white-top {{
    background: {WHITE};
    border-radius: 16px;
    padding: 13px 14px 11px 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    box-shadow: 0 4px 12px rgba(133, 90, 4, 0.08);
  }}

  .s6-card-head {{
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }}

  .s6-card-title {{
    font-size: 18.5px;
    font-weight: 700;
    color: {BIRU_900};
    letter-spacing: -0.02em;
    line-height: 1.18;
  }}

  .s6-card-sub {{
    font-size: 12px;
    font-weight: 500;
    color: {BETON};
    margin-top: 2px;
  }}

  .s6-fac-strip {{
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding-top: 10px;
    border-top: 1px solid rgba(18, 31, 61, 0.07);
  }}

  .s6-fac-item {{
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }}

  .s6-fac-item + .s6-fac-item {{
    border-left: 1px solid rgba(18, 31, 61, 0.07);
  }}

  .s6-fac-ico {{
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 2px;
  }}

  .s6-fac-name {{
    font-size: 12px;
    font-weight: 700;
    color: {BIRU_900};
  }}

  .s6-fac-dist {{
    font-size: 11px;
    font-weight: 600;
    color: {BETON};
  }}

  .s6-metric-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 9px;
    flex: 1;
  }}

  .s6-mtile {{
    background: rgba(255, 255, 255, 0.74);
    border: 1px solid rgba(133, 90, 4, 0.12);
    border-radius: 15px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 3px;
  }}

  /* High-Contrast Dark Midnight Spotlight Metric Tile (directly inspired by 4730c0a1.jpg!) */
  .s6-mtile-dark {{
    background: {BIRU_900};
    border: 1px solid rgba(255, 255, 255, 0.10);
    box-shadow: 0 8px 18px rgba(18, 31, 61, 0.24);
  }}

  .s6-mlbl {{
    font-size: 11px;
    font-weight: 600;
    color: {KUNYIT_700};
  }}

  .s6-mval {{
    font-size: 19px;
    font-weight: 700;
    color: {BIRU_900};
    letter-spacing: -0.02em;
    line-height: 1.15;
  }}

  .s6-msub {{
    font-size: 11px;
    font-weight: 500;
    color: {BETON};
    margin-top: 1px;
  }}

  .s6-mlbl-dark {{
    font-size: 11px;
    font-weight: 700;
    color: {KUNYIT_LIT};
  }}

  .s6-mval-dark {{
    font-size: 21px;
    font-weight: 700;
    color: {WHITE};
    letter-spacing: -0.02em;
    line-height: 1.15;
  }}

  .s6-msub-dark {{
    font-size: 11px;
    font-weight: 600;
    color: #9AE6C2;
    margin-top: 1px;
  }}

  .s6-actions {{
    display: flex;
    gap: 10px;
  }}

  .s6-btn-soft {{
    flex: 1;
    height: 44px;
    border-radius: 13px;
    background: {WHITE};
    border: 1px solid rgba(18, 31, 61, 0.08);
    color: {BIRU_900};
    font-size: 13.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
  }}

  .s6-btn-dark {{
    flex: 1;
    height: 44px;
    border-radius: 13px;
    background: {BIRU_900};
    color: {WHITE};
    font-size: 13.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
  }}

  /* =========================================================
     LAYAR 7: PORTAL PENGELOLA (4730c0a1 FOLDER-TAB GOLD CARD)
     ========================================================= */
  .s7-page {{
    gap: 12px;
  }}

  .s7-header {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }}

  .s7-eyebrow {{
    font-size: 12px;
    font-weight: 700;
    color: {KUNYIT_700};
  }}

  .s7-title {{
    font-size: 22px;
    font-weight: 700;
    color: {BIRU_900};
    letter-spacing: -0.02em;
    line-height: 1.15;
  }}

  .s7-hdr-pills {{
    display: flex;
    align-items: center;
    gap: 7px;
  }}

  .s7-floor-pill {{
    background: {TONAL_GREEN};
    color: {DAUN};
    border-radius: 999px;
    padding: 6px 11px;
    font-size: 12px;
    font-weight: 700;
  }}

  .s7-sos-pill {{
    background: {BATA};
    color: {WHITE};
    border-radius: 999px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }}

  .s7-kpi-grid {{
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 9px;
    flex-shrink: 0;
  }}

  .s7-kpi-card {{
    background: {WHITE};
    border-radius: 16px;
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 4px 14px rgba(18, 31, 61, 0.045);
    padding: 12px 10px;
    text-align: center;
  }}

  .s7-kval {{
    font-size: 17.5px;
    font-weight: 700;
    color: {BIRU_900};
    line-height: 1.15;
  }}

  .s7-klbl {{
    font-size: 11.5px;
    font-weight: 600;
    color: {BETON};
    margin-top: 2px;
  }}

  .s7-bento {{
    display: grid;
    grid-template-columns: 1.08fr 0.92fr;
    gap: 10px;
    flex-shrink: 0;
  }}

  .s7-bento-vision {{
    background: {WHITE};
    border-radius: 20px;
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 6px 18px rgba(18, 31, 61, 0.055);
    padding: 13px 13px 14px 13px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 9px;
  }}

  .s7-bv-head {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }}

  .s7-b-title {{
    font-size: 14.5px;
    font-weight: 700;
    color: {BIRU_900};
    line-height: 1.2;
  }}

  .s7-hitl-chip {{
    background: {TONAL_GOLD};
    color: {KUNYIT_700};
    border-radius: 999px;
    padding: 3px 8px;
    font-size: 10.5px;
    font-weight: 700;
    white-space: nowrap;
  }}

  .s7-b-sub {{
    font-size: 11.5px;
    font-weight: 500;
    color: {BETON};
    margin-top: -4px;
  }}

  .s7-iso-mini {{
    width: 100%;
    height: 92px;
    border-radius: 13px;
    overflow: hidden;
    background: {MAP_BG};
    border: 1px solid rgba(18, 31, 61, 0.06);
  }}

  .s7-bento-qr {{
    background: {WHITE};
    border-radius: 20px;
    border: 1px solid rgba(18, 31, 61, 0.08);
    box-shadow: 0 6px 18px rgba(18, 31, 61, 0.055);
    padding: 13px 13px 14px 13px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 8px;
  }}

  .s7-bq-head {{
    display: flex;
    flex-direction: column;
    gap: 2px;
  }}

  .s7-b-url {{
    font-size: 11px;
    font-weight: 600;
    color: {KUNYIT_700};
  }}

  .s7-qr-box {{
    display: flex;
    align-items: center;
    justify-content: center;
  }}

  .s7-b-btns {{
    display: flex;
    gap: 6px;
  }}

  .s7-btn-ghost {{
    flex: 1;
    height: 34px;
    border-radius: 10px;
    background: {SURFACE_TILE};
    color: {BIRU_900};
    font-size: 11.5px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
  }}

  .s7-btn-blue {{
    flex: 1.15;
    height: 34px;
    border-radius: 10px;
    background: {BIRU};
    color: {WHITE};
    font-size: 11.5px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }}

  .s7-btn-navy {{
    flex: 1;
    height: 34px;
    border-radius: 10px;
    background: {BIRU_900};
    color: {WHITE};
    font-size: 11.5px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
  }}

  /* Warm Amber-Gold Folder-Tab Analytics Card (4730c0a1.jpg signature!) */
  .s7-folder-wrap {{
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    margin-top: 2px;
  }}

  .s7-folder-tabs {{
    display: flex;
    align-items: flex-end;
    gap: 6px;
    padding-right: 2px;
    flex-shrink: 0;
  }}

  .s7-ftab {{
    background: rgba(251, 232, 182, 0.50);
    color: {KUNYIT_700};
    border-radius: 15px 15px 0 0;
    padding: 8px 14px 6px 14px;
    font-size: 12px;
    font-weight: 600;
  }}

  .s7-ftab-active {{
    background: {TONAL_GOLD_CARD};
    color: {BIRU_900};
    padding: 9px 17px 7px 17px;
    font-size: 13.5px;
    font-weight: 700;
  }}

  .s7-ftab-badge {{
    margin-left: auto;
    margin-bottom: 6px;
    background: {BIRU_900};
    color: {WHITE};
    border-radius: 999px;
    padding: 5px 12px;
    font-size: 11.5px;
    font-weight: 700;
  }}

  .s7-folder-body {{
    flex: 1;
    min-height: 0;
    background: {TONAL_GOLD_CARD};
    border-radius: 0 22px 22px 22px;
    padding: 13px 16px 14px 16px;
    box-shadow: 0 8px 22px rgba(133, 90, 4, 0.10);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 10px;
  }}

  .s7-chart-meta {{
    display: flex;
    align-items: center;
    justify-content: space-between;
  }}

  .s7-chart-sub {{
    font-size: 12px;
    font-weight: 600;
    color: {KUNYIT_700};
  }}

  .s7-peak-pill {{
    background: rgba(255, 255, 255, 0.72);
    color: {BIRU_900};
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 11px;
    font-weight: 700;
  }}

  .s7-folder-pills {{
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    flex-shrink: 0;
  }}

  .s7-fp-tile {{
    background: rgba(255, 255, 255, 0.56);
    border-radius: 12px;
    padding: 8px 10px;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }}

  .s7-fp-val {{
    font-size: 14px;
    font-weight: 700;
    color: {BIRU_900};
    line-height: 1.15;
  }}

  .s7-fp-lbl {{
    font-size: 10.5px;
    font-weight: 600;
    color: {KUNYIT_700};
  }}

  .s7-bars-wrap {{
    position: relative;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
  }}

  .s7-grid-lines {{
    position: absolute;
    inset: 20px 2px 26px 2px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    pointer-events: none;
  }}

  .s7-grid-lines span {{
    width: 100%;
    border-top: 1px dashed rgba(133, 90, 4, 0.16);
  }}

  .s7-bars-stage {{
    position: relative;
    z-index: 2;
    flex: 1;
    min-height: 0;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 10px;
    padding: 4px 4px 2px 4px;
  }}

  .s7-bar-col {{
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }}

  .s7-bar-num {{
    font-size: 12px;
    font-weight: 700;
    color: {KUNYIT_700};
  }}

  .s7-bar-num-peak {{
    font-size: 13.5px;
    color: {BIRU_900};
  }}

  .s7-bar {{
    width: 100%;
    border-radius: 11px 11px 5px 5px;
    background: {WHITE};
    box-shadow: 0 4px 10px rgba(133, 90, 4, 0.10);
    position: relative;
  }}

  .s7-bar-peak {{
    background: {BIRU_900};
    box-shadow: 0 8px 18px rgba(18, 31, 61, 0.24);
    display: flex;
    justify-content: center;
    padding-top: 9px;
  }}

  .s7-peak-dot {{
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: {BATA_LIT};
  }}

  .s7-bar-lbl {{
    font-size: 11.5px;
    font-weight: 600;
    color: {KUNYIT_700};
  }}

  .s7-bar-lbl-peak {{
    color: {BIRU_900};
    font-weight: 700;
  }}

  .s7-chart-foot {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid rgba(133, 90, 4, 0.16);
    padding-top: 9px;
    font-size: 12px;
    font-weight: 700;
    color: {BIRU_900};
  }}

  .s7-foot-muted {{
    font-weight: 600;
    color: {KUNYIT_700};
  }}

  /* =========================================================
     LAYAR 8: REAL-APP DARK WAYFINDING HUD (PRESERVED v52)
     ========================================================= */
  .s8-page {{
    flex: 1;
    min-height: 0;
    background: #0B142B;
    padding: 52px 20px 20px 20px;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    gap: 11px;
  }}

  .s8-map-hero {{
    position: relative;
    flex: 1;
    min-height: 0;
    border-radius: 22px;
    overflow: hidden;
    background: #0D1833;
    border: 1.2px solid rgba(250, 247, 240, 0.15);
  }}

  .s8-map-svg {{
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }}

  .s8-turn-banner {{
    position: absolute;
    top: 13px;
    left: 13px;
    right: 13px;
    z-index: 6;
    background: rgba(18, 31, 61, 0.94);
    border: 1.2px solid rgba(250, 247, 240, 0.20);
    border-radius: 16px;
    padding: 10px 12px;
    display: flex;
    align-items: center;
    gap: 11px;
    box-shadow: 0 12px 24px rgba(5, 10, 22, 0.45);
  }}

  .s8-turn-tile {{
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background: {BATA};
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }}

  .s8-turn-copy {{
    flex: 1;
    min-width: 0;
  }}

  .s8-turn-main {{
    font-size: 17px;
    font-weight: 700;
    color: {KERTAS_50};
    line-height: 1.18;
    letter-spacing: -0.01em;
  }}

  .s8-turn-sub {{
    font-size: 12px;
    font-weight: 500;
    color: #9BB6DF;
    margin-top: 2px;
  }}

  .s8-emerg-tag {{
    background: rgba(210, 83, 43, 0.22);
    border: 1px solid rgba(210, 83, 43, 0.72);
    color: {BATA_100};
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    padding: 4px 9px;
    border-radius: 999px;
    flex-shrink: 0;
  }}

  .s8-offline-chip {{
    position: absolute;
    bottom: 13px;
    left: 13px;
    z-index: 6;
    background: rgba(18, 31, 61, 0.93);
    border: 1.1px solid rgba(250, 247, 240, 0.16);
    border-radius: 999px;
    padding: 7px 12px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 11.5px;
    font-weight: 600;
    color: {KERTAS_50};
  }}

  .s8-live-dot {{
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #2FA36B;
    flex-shrink: 0;
  }}

  .s8-compass-group {{
    position: absolute;
    bottom: 13px;
    right: 13px;
    z-index: 6;
    display: flex;
    align-items: center;
    gap: 8px;
  }}

  .s8-dist-chip {{
    background: rgba(18, 31, 61, 0.93);
    border: 1.1px solid rgba(250, 247, 240, 0.16);
    border-radius: 999px;
    padding: 6px 11px;
    font-size: 12.5px;
    font-weight: 700;
    color: {KUNYIT};
  }}

  .s8-compass-dial {{
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: rgba(18, 31, 61, 0.95);
    box-shadow: 0 6px 16px rgba(5, 10, 22, 0.42);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }}

  .s8-folder-wrap {{
    display: flex;
    flex-direction: column;
    flex: 0 0 auto;
  }}

  .s8-folder-tabs {{
    display: flex;
    align-items: flex-end;
    gap: 6px;
  }}

  .s8-ftab-on {{
    background: #16264B;
    border: 1.3px solid rgba(250, 247, 240, 0.16);
    border-bottom: none;
    color: {KUNYIT_LIT};
    border-radius: 13px 13px 0 0;
    padding: 7px 14px 6px 14px;
    font-size: 12px;
    font-weight: 700;
    position: relative;
    z-index: 2;
  }}

  .s8-ftab-off {{
    background: #101D3B;
    border: 1px solid rgba(250, 247, 240, 0.10);
    border-bottom: none;
    color: #8BA5D0;
    border-radius: 12px 12px 0 0;
    padding: 6px 12px 5px 12px;
    font-size: 11.5px;
    font-weight: 600;
  }}

  .s8-sheet {{
    background: #16264B;
    border: 1.3px solid rgba(250, 247, 240, 0.16);
    border-radius: 0 20px 20px 20px;
    padding: 12px 16px 13px 16px;
    display: flex;
    flex-direction: column;
    gap: 9px;
    flex: 0 0 auto;
    margin-top: -1px;
  }}

  .s8-safe-pill {{
    background: rgba(31, 110, 74, 0.28);
    border: 1px solid rgba(110, 231, 183, 0.42);
    color: #A7F3D0;
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 11px;
    font-weight: 700;
    flex-shrink: 0;
  }}

  .s8-drag-handle {{
    width: 34px;
    height: 3.5px;
    border-radius: 999px;
    background: rgba(250, 247, 240, 0.28);
    margin: 0 auto 1px auto;
  }}

  .s8-sheet-top {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }}

  .s8-eta-group {{
    display: flex;
    align-items: baseline;
    gap: 9px;
    min-width: 0;
  }}

  .s8-eta-val {{
    font-size: 24px;
    font-weight: 700;
    color: {KERTAS_50};
    letter-spacing: -0.02em;
    line-height: 1;
  }}

  .s8-eta-meta {{
    font-size: 13px;
    font-weight: 600;
    color: #9BB6DF;
  }}

  .s8-return-btn {{
    margin-left: auto;
    margin-bottom: 5px;
    background: {KUNYIT};
    color: {BIRU_900};
    border-radius: 999px;
    padding: 6px 13px;
    font-size: 12px;
    font-weight: 700;
    flex-shrink: 0;
  }}

  .s8-divider {{
    height: 1px;
    background: rgba(250, 247, 240, 0.10);
  }}

  .s8-timeline {{
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 11px;
    padding-left: 22px;
  }}

  .s8-tl-rail {{
    position: absolute;
    left: 4.5px;
    top: 9px;
    bottom: 9px;
    width: 1.6px;
    background: rgba(250, 247, 240, 0.18);
  }}

  .s8-tl-row {{
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }}

  .s8-tl-node {{
    position: absolute;
    left: -22px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: 2px solid #16264B;
  }}

  .s8-tl-bata {{
    background: {BATA};
  }}

  .s8-tl-kunyit {{
    background: {KUNYIT};
  }}

  .s8-tl-exit {{
    background: #2FA36B;
  }}

  .s8-tl-text {{
    font-size: 13.5px;
    font-weight: 600;
    color: {KERTAS_50};
    line-height: 1.25;
  }}

  .s8-tl-text-muted {{
    font-weight: 500;
    color: #CBD9EE;
  }}

  .s8-tl-dist {{
    font-size: 12px;
    font-weight: 600;
    color: #9BB6DF;
    flex-shrink: 0;
  }}

  .s8-tl-exit-lbl {{
    font-size: 11px;
    font-weight: 700;
    color: #6EE7B7;
    letter-spacing: 0.03em;
    flex-shrink: 0;
  }}

  .s8-quake-note {{
    background: rgba(11, 20, 43, 0.50);
    border-left: 3px solid {KUNYIT};
    border-radius: 0 10px 10px 0;
    padding: 8px 11px;
    font-size: 12px;
    font-weight: 500;
    line-height: 1.38;
    color: #CBD9EE;
  }}

  .s8-quake-lbl {{
    font-weight: 700;
    color: {KUNYIT};
  }}

  /* --- Bottom Official GSM Footer Band (overflow: visible + unclipped balloon!) --- */
  .gsm-ftr {{
    position: relative;
    height: 84px;
    width: {W_PX}px;
    flex-shrink: 0;
    line-height: 0;
    overflow: visible;
    z-index: 20;
  }}

  .ftr-balloon-img {{
    position: absolute;
    right: 37px;
    bottom: 52px;
    width: 162px;
    height: auto;
    z-index: 25;
    pointer-events: none;
  }}
</style>
</head>
<body>
  <div class="sheet">
    {gsm_header_band(title, subtitle, badge_label)}
    <main class="stage">
      {body_row_html}
    </main>
    {gsm_footer_band(balloon_file)}
  </div>
</body>
</html>
"""


def render_wireframes() -> list[Path]:
    WIREFRAMES_DIR.mkdir(parents=True, exist_ok=True)

    sheet1_row = (
        screen_01_akses_tautan()
        + flow_arrow()
        + screen_02_voice_ai()
        + flow_arrow()
        + screen_03_peta_spasial()
        + flow_arrow()
        + screen_04_kamera_ar()
    )
    sheet1_html = build_sheet_html(
        "Alur Utama Pengunjung",
        "Antarmuka akses tautan, pencarian suara, peta spasial 2D/3D, dan kamera AR · Layar 1 hingga 4",
        "LAMPIRAN WIREFRAME 1 · TIM MBOYZ",
        sheet1_row,
        balloon_file="balloon-0.png",
    )

    sheet2_row = (
        screen_05_pindah_lantai()
        + flow_arrow()
        + screen_06_konfirmasi_tiba()
        + pipe_dots()
        + screen_07_portal_pengelola()
        + pipe_dots()
        + screen_08_mode_darurat()
    )
    sheet2_html = build_sheet_html(
        "Pindah Lantai, Pengelola & Darurat",
        "Transisi antarlantai, konfirmasi tiba, portal Vision AI admin, dan jalur darurat · Layar 5 hingga 8",
        "LAMPIRAN WIREFRAME 2 · TIM MBOYZ",
        sheet2_row,
        balloon_file="balloon-5.png",
    )

    jobs = [
        (WIREFRAMES_DIR / "wireframe-01-alur-pengunjung.png", sheet1_html),
        (WIREFRAMES_DIR / "wireframe-02-pengelola-dan-darurat.png", sheet2_html),
    ]

    out_paths: list[Path] = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        try:
            for png_path, html_str in jobs:
                page = browser.new_page(
                    device_scale_factor=1,
                    viewport={"width": W_PX, "height": H_PX},
                )
                try:
                    page.set_content(html_str, wait_until="load")
                    page.evaluate(
                        """async () => {
                            await document.fonts.ready;
                            await Promise.all([...document.images].map(img => img.decode?.().catch(() => {})));
                        }"""
                    )
                    page.wait_for_timeout(150)
                    page.screenshot(
                        path=str(png_path),
                        clip={"x": 0, "y": 0, "width": W_PX, "height": H_PX},
                    )
                finally:
                    page.close()
                im = Image.open(png_path)
                im.save(png_path, "PNG", dpi=(300, 300), optimize=True)
                print(
                    f"[300 DPI] {png_path.name}: {im.size[0]}x{im.size[1]} px "
                    f"({png_path.stat().st_size // 1024} KB)"
                )
                out_paths.append(png_path)
        finally:
            browser.close()
    return out_paths


if __name__ == "__main__":
    render_wireframes()
