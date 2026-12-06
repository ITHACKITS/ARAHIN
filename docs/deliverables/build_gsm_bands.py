#!/usr/bin/env python3
"""
ARAHIN Editorial 300 DPI GSM Band Generator (Overseas Architecture x Official ARAHIN GSM)
Kompetisi : Hackvidia Arkavidia 11.0 HMIF ITB
Subtema   : AI for Inclusive Access

Arsitektur presisi cm/pt pada kanvas A4 (21.00 x 29.70 cm) dengan kurva Catmull-Rom
smooth(), arc_band(), arc_line(), 100% warna flat GSM resmi (ARKAVVV.zip — NOL gradien,
NOL bayangan pada Logo Tumpuk, NOL pill slop), dan 3 font lokal SIL OFL 1.1
(Hubot Sans, Plus Jakarta Sans, Atkinson Hyperlegible Mono) dirender via Playwright
Chromium pada 300 DPI ke docs/assets/gsm/bands/:
  - cover-bg.png             (2480 x 3508 px = 21.00 x 29.70 cm)
  - header-band.png          (2480 x  224 px = 21.00 x  1.90 cm)
  - header-band-appendix.png (2480 x  224 px = 21.00 x  1.90 cm)
  - footer-band.png          (2480 x  177 px = 21.00 x  1.50 cm)
"""

from __future__ import annotations

import argparse
import base64
import html
import io
import math
import sys
from pathlib import Path

from PIL import Image, ImageEnhance
from playwright.sync_api import sync_playwright

# =============================================================================
# PATHS & PRINT CONSTANTS (300 DPI: 1 cm = 118.110236 px)
# =============================================================================
DELIVERABLES_DIR = Path(__file__).resolve().parent
DOCS_DIR = DELIVERABLES_DIR.parent
ASSETS_DIR = DOCS_DIR / "assets"
FONTS_DIR = ASSETS_DIR / "fonts"
LOGOS_DIR = ASSETS_DIR / "logos"
UI_HIFI_DIR = ASSETS_DIR / "ui-hifi"
GSM_DIR = ASSETS_DIR / "gsm"
BANDS_DIR = GSM_DIR / "bands"

PX = 300.0 / 2.54   # 118.110236 px/cm at 300 DPI
PT = 2.54 / 72.0    # 0.0352778 cm/pt

# =============================================================================
# OFFICIAL ARAHIN GSM FLAT COLOR PALETTE (ARKAVVV.zip — 100% FLAT, ZERO GRADIENTS)
# =============================================================================
KERTAS      = "#F4EDE0"   # 55% warm editorial poster paper
KERTAS_200  = "#E8DECB"   # secondary paper / concrete shadow
KERTAS_50   = "#FAF7F0"   # light warm tint

BIRU        = "#22468C"   # 25% Biru Lorong (primary brand, deep strata)
BIRU_900    = "#121F3D"   # 10% primary dark text & CAD blueprint floor
BIRU_700    = "#1A3770"   # shaded architectural blue
BIRU_100    = "#DCE4F2"   # light architectural blue highlight

BATA        = "#D2532B"   # 6% route thread, destination, facade
BATA_700    = "#A63A17"   # shaded terracotta (safe white text 6.48:1)
BATA_100    = "#F8DED1"   # soft brick tint

KUNYIT      = "#F0B232"   # 4% highlight, afternoon sun (NEVER white text!)
KUNYIT_700  = "#8F6205"   # shaded ochre facade
KUNYIT_100  = "#FBEBC4"   # sunlit interior glazing

DAUN        = "#276B3B"   # ISO 7010 emergency exit & urban greenery
DAUN_LIGHT  = "#3B8751"   # lighter flat foliage tier
DAUN_DARK   = "#1B4E2A"   # deeper flat foliage tier

LANGIT      = "#A9C9E8"   # sky, skyline, glass, architectural lines
LANGIT_MID  = "#7EA6D4"   # mid skyline tier
LANGIT_PALE = "#CEE1F2"   # far pale skyline tier

JAMBU       = "#E58A9B"   # architectural facade accent
JAMBU_DARK  = "#C06375"   # shaded Jambu facade plane

BETON       = "#646B77"   # secondary copy & subtle dividers
WHITE       = "#FFFFFF"


# =============================================================================
# GEOMETRY & ASSET HELPERS (Overseas Precision Architecture)
# =============================================================================
def smooth(points: list[tuple[float, float]], close_to: float | None = None) -> str:
    """Catmull-Rom spline through cm points as smooth cubic Beziers."""
    p = points
    d = f"M{p[0][0]:.3f},{p[0][1]:.3f}"
    for i in range(len(p) - 1):
        p0 = p[i - 1] if i > 0 else p[i]
        p1, p2 = p[i], p[i + 1]
        p3 = p[i + 2] if i + 2 < len(p) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6.0, p1[1] + (p2[1] - p0[1]) / 6.0)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6.0, p2[1] - (p3[1] - p1[1]) / 6.0)
        d += f" C{c1[0]:.3f},{c1[1]:.3f} {c2[0]:.3f},{c2[1]:.3f} {p2[0]:.3f},{p2[1]:.3f}"
    if close_to is not None:
        d += f" L{p[-1][0]:.3f},{close_to:.3f} L{p[0][0]:.3f},{close_to:.3f} Z"
    return d


def arc_band(cx: float, cy: float, r0: float, r1: float, a0: float, a1: float) -> str:
    """Flat annular sector between radii r0 < r1 from angle a0 to a1 (deg, SVG clockwise)."""
    def pt(r: float, a: float) -> tuple[float, float]:
        return cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))
    large = 1 if (a1 - a0) % 360 > 180 else 0
    x0, y0 = pt(r1, a0)
    x1, y1 = pt(r1, a1)
    x2, y2 = pt(r0, a1)
    x3, y3 = pt(r0, a0)
    return (
        f"M{x0:.3f},{y0:.3f} A{r1:.3f},{r1:.3f} 0 {large} 1 {x1:.3f},{y1:.3f} "
        f"L{x2:.3f},{y2:.3f} A{r0:.3f},{r0:.3f} 0 {large} 0 {x3:.3f},{y3:.3f} Z"
    )


def arc_line(cx: float, cy: float, r: float, a0: float, a1: float) -> str:
    """Circular hairline arc at radius r from angle a0 to a1 (deg)."""
    def pt(a: float) -> tuple[float, float]:
        return cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))
    large = 1 if (a1 - a0) % 360 > 180 else 0
    x0, y0 = pt(a0)
    x1, y1 = pt(a1)
    return f"M{x0:.3f},{y0:.3f} A{r:.3f},{r:.3f} 0 {large} 1 {x1:.3f},{y1:.3f}"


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


def b64_pil(im: Image.Image, fmt: str = "PNG", **kw) -> str:
    buf = io.BytesIO()
    im.save(buf, fmt, **kw)
    return f"data:image/{fmt.lower()};base64,{base64.b64encode(buf.getvalue()).decode('ascii')}"


def build_font_css() -> str:
    hubot = b64_file(FONTS_DIR / "hubot-sans.woff2")
    jakarta = b64_file(FONTS_DIR / "plus-jakarta-sans.woff2")
    atkinson = b64_file(FONTS_DIR / "atkinson-hyperlegible-mono.woff2")
    return (
        f'@font-face{{font-family:"Hubot Sans";src:url("{hubot}") format("woff2");'
        f'font-weight:600 900;font-stretch:75% 100%;font-style:normal;}}'
        f'@font-face{{font-family:"Plus Jakarta Sans";src:url("{jakarta}") format("woff2");'
        f'font-weight:400 800;font-style:normal;}}'
        f'@font-face{{font-family:"Atkinson Hyperlegible Mono";src:url("{atkinson}") format("woff2");'
        f'font-weight:400 700;font-style:normal;}}'
    )


def svg_open(w_cm: float, h_cm: float, w_px: int, h_px: int) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
        f'width="{w_px}" height="{h_px}" viewBox="0 0 {w_cm:.2f} {h_cm:.2f}" preserveAspectRatio="none">'
        f'<style>{build_font_css()}</style>'
    )


# =============================================================================
# OFFICIAL GSM BRAND ELEMENTS (Pure Flat — ZERO Shadow/Gradient/Rotation!)
# =============================================================================
def logo_tumpuk_svg(x: float, y: float, size: float, dark_bg: bool = False) -> str:
    """Official ARAHIN Logo Tumpuk (strictly flat: Biru -> Bata -> Kunyit, zero shadow/outline)."""
    ant = KERTAS if dark_bg else BIRU
    return (
        f'<svg x="{x:.3f}" y="{y:.3f}" width="{size:.3f}" height="{size:.3f}" viewBox="0 0 140 140" fill="none">'
        f'<path d="M74 36 V14 M74 17 L91 21 M79 18 V12 M84 19 V13 M89 20 V15" '
        f'stroke="{ant}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<polygon points="15,93 103,91 106,127 12,129" fill="{BIRU}"/>'
        f'<polygon points="46,64 128,66 125,97 44,95" fill="{BATA}"/>'
        f'<polygon points="103,56 116,56 117,67 102,67" fill="{BATA}"/>'
        f'<polygon points="28,36 85,33 87,66 29,67" fill="{KUNYIT}"/>'
        f'<path d="M49 67 V53 A9 9 0 0 1 67 53 V67 Z" fill="{KERTAS}"/>'
        f'<circle cx="27" cy="113" r="4.8" fill="{KERTAS}"/>'
        f'<path d="M27 113 H86 Q93 113 93 106 V87 Q93 81 86 81 H64 Q58 81 58 75 V63" '
        f'stroke="{KERTAS}" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/>'
        f'</svg>'
    )


def tilted_icon_svg(kind: str, x: float, y: float, size: float, halo_kertas: bool = True) -> str:
    """Official tilted Simbol Aset.png plate icon (radius = 0, flat GSM)."""
    plate = "8,11 113,7 109,112 11,109"
    halo_plate = "1,4 120,0 116,119 4,116"
    halo = f'<polygon points="{halo_plate}" fill="{KERTAS}"/>' if halo_kertas else ""
    if kind == "tujuan":
        inner = (
            f'<polygon points="{plate}" fill="{BATA}"/>'
            f'<path d="M37 92 V54 A23 23 0 0 1 83 54 V92 Z" fill="{KERTAS}"/>'
            f'<circle cx="60" cy="66" r="8.5" fill="{BATA}"/>'
        )
    elif kind == "tanya-suara":
        inner = (
            f'<polygon points="{plate}" fill="{BIRU}"/>'
            f'<rect x="48" y="23" width="24" height="40" rx="12" fill="{KERTAS}"/>'
            f'<path d="M36 53 A24 24 0 0 0 84 53" stroke="{KERTAS}" stroke-width="7.5" stroke-linecap="square"/>'
            f'<line x1="60" y1="77" x2="60" y2="93" stroke="{KERTAS}" stroke-width="7.5"/>'
            f'<line x1="44" y1="93" x2="76" y2="93" stroke="{KERTAS}" stroke-width="7.5"/>'
        )
    elif kind == "kursi-roda":
        inner = (
            f'<polygon points="{plate}" fill="{BIRU}"/>'
            f'<circle cx="54" cy="30" r="8.5" fill="{KERTAS}"/>'
            f'<path d="M54 42 V64 H76 L85 87" stroke="{KERTAS}" stroke-width="8.5" stroke-linecap="square" stroke-linejoin="miter"/>'
            f'<path d="M46 56 A19 19 0 1 0 71 79" stroke="{KERTAS}" stroke-width="8.5" stroke-linecap="square"/>'
        )
    else:
        raise ValueError(f"Unknown tilted icon: {kind}")
    return (
        f'<svg x="{x:.3f}" y="{y:.3f}" width="{size:.3f}" height="{size:.3f}" '
        f'viewBox="0 0 120 120" fill="none">{halo}{inner}</svg>'
    )


# =============================================================================
# 1. COVER ART (21.00 x 29.70 cm -> 2480 x 3508 px @ 300 DPI)
# =============================================================================
W, H = 21.0, 29.7
PC_X, PC_Y, PR = 14.48, 15.18, 4.92   # Hero Circular Portal (generous clearance below Subtema & above medals)

# 4 Member Medallion Constants (shared cleanly with cover.html!)
TL = 1.55
TR = 19.45
COL_W = (TR - TL) / 4.0               # 4.475 cm
MEDAL_D = 1.98
MEDAL_R = MEDAL_D / 2.0               # 0.99 cm
MEDAL_Y = 21.85                       # top edge of medallion circles
MEDAL_CY = MEDAL_Y + MEDAL_R          # 22.84 cm
MEDAL_SPECS = [
    ("KT", BIRU,   "KETUA"),
    ("A1", BATA,   "AI / CV"),
    ("A2", KUNYIT, "UI / AR"),
    ("A3", DAUN,   "WEB"),
]


def ghosted_cad_watermark() -> str:
    """Subtle ghosted architectural CAD floorplan watermark behind center canvas (opacity 0.055)."""
    p = [f'<g stroke="{BIRU}" fill="none" opacity="0.055">']
    # Architectural structural grid (x=4.6..20.4, y=3.6..23.6)
    for gx in [5.2, 7.6, 10.0, 12.4, 14.8, 17.2, 19.6]:
        p.append(f'<line x1="{gx:.2f}" y1="3.40" x2="{gx:.2f}" y2="23.60" stroke-width="0.018" stroke-dasharray="0.18 0.14"/>')
    for gy in [4.2, 6.6, 9.0, 11.4, 13.8, 16.2, 18.6, 21.0]:
        p.append(f'<line x1="4.60" y1="{gy:.2f}" x2="20.20" y2="{gy:.2f}" stroke-width="0.018" stroke-dasharray="0.18 0.14"/>')

    # Clean room corridor outlines + structural double walls
    rooms = [
        (5.2, 4.2, 4.8, 4.8),
        (10.0, 4.2, 4.8, 2.4),
        (14.8, 4.2, 4.8, 4.8),
        (5.2, 11.4, 4.8, 4.8),
        (10.0, 9.0, 4.8, 4.8),
        (14.8, 11.4, 4.8, 4.8),
        (5.2, 18.6, 7.2, 2.4),
        (14.8, 18.6, 4.8, 2.4),
    ]
    for rx, ry, rw, rh in rooms:
        p.append(f'<rect x="{rx:.2f}" y="{ry:.2f}" width="{rw:.2f}" height="{rh:.2f}" stroke-width="0.048"/>')
        p.append(f'<rect x="{rx+0.12:.2f}" y="{ry+0.12:.2f}" width="{rw-0.24:.2f}" height="{rh-0.24:.2f}" stroke-width="0.018"/>')

    # Authentic architectural 90-deg door swing arcs
    swings = [
        (10.0, 6.6, 0.90, 0),
        (14.8, 9.0, 0.90, 90),
        (10.0, 13.8, 0.95, 180),
        (14.8, 16.2, 0.90, 270),
        (12.4, 18.6, 0.85, 0),
    ]
    for sx, sy, sr, rot in swings:
        p.append(
            f'<g transform="translate({sx:.2f} {sy:.2f}) rotate({rot})">'
            f'<path d="M0,0 L{sr:.2f},0 A{sr:.2f},{sr:.2f} 0 0 1 0,{sr:.2f} Z" stroke-width="0.032"/>'
            f'</g>'
        )

    # Elevator shaft X-symbol & staircase hatching
    p.append('<rect x="10.0" y="13.8" width="2.4" height="2.4" stroke-width="0.045"/>')
    p.append('<line x1="10.0" y1="13.8" x2="12.4" y2="16.2" stroke-width="0.028"/>')
    p.append('<line x1="12.4" y1="13.8" x2="10.0" y2="16.2" stroke-width="0.028"/>')
    for sy in [16.55, 16.85, 17.15, 17.45, 17.75, 18.05]:
        p.append(f'<line x1="12.6" y1="{sy:.2f}" x2="14.6" y2="{sy:.2f}" stroke-width="0.028"/>')

    # Waypoint crosshairs at corridor intersections
    for cx, cy in [(10.0, 9.0), (14.8, 11.4), (7.6, 16.2), (17.2, 18.6)]:
        p.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="0.22" stroke-width="0.032"/>')
        p.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="0.06" fill="{BIRU}" stroke="none"/>')
    p.append("</g>")
    return "\n".join(p)


def digit_texture_cad(x0: float, y0: float, w: float, h: float) -> str:
    """Texture 1 (first '2'): Deep Biru 900 CAD Blueprint floorplan with Langit grid & Bata/Kunyit route."""
    p = [f'<g transform="translate({x0:.3f} {y0:.3f})">']
    p.append(f'<rect x="0" y="0" width="{w:.3f}" height="{h:.3f}" fill="{BIRU_900}"/>')
    # Subtle structural corridor fill zones
    p.append(f'<rect x="0.28" y="0.35" width="{w-0.56:.3f}" height="{h-0.70:.3f}" fill="{BIRU}" fill-opacity="0.72"/>')
    p.append(f'<rect x="0.45" y="1.45" width="1.65" height="1.70" fill="{BIRU_700}"/>')
    p.append(f'<rect x="2.10" y="0.55" width="1.45" height="1.50" fill="{BIRU_700}"/>')
    # Crisp architectural grid
    step = 0.34
    gx = 0.25
    while gx < w:
        p.append(f'<line x1="{gx:.3f}" y1="0" x2="{gx:.3f}" y2="{h:.3f}" stroke="{LANGIT}" stroke-width="0.022" stroke-opacity="0.36"/>')
        gx += step
    gy = 0.25
    while gy < h:
        p.append(f'<line x1="0" y1="{gy:.3f}" x2="{w:.3f}" y2="{gy:.3f}" stroke="{LANGIT}" stroke-width="0.022" stroke-opacity="0.36"/>')
        gy += step
    # Double-wall rooms & door swing arcs
    p.append(f'<rect x="0.48" y="0.55" width="1.55" height="1.35" fill="none" stroke="{KERTAS}" stroke-width="0.055"/>')
    p.append(f'<rect x="2.03" y="1.90" width="1.55" height="1.85" fill="none" stroke="{LANGIT}" stroke-width="0.055"/>')
    p.append(f'<path d="M2.03,1.90 L2.03,1.32 A0.58,0.58 0 0 1 2.61,1.90 Z" fill="{LANGIT}" fill-opacity="0.24" stroke="{KERTAS}" stroke-width="0.04"/>')
    p.append(f'<path d="M1.30,3.15 L1.30,2.62 A0.53,0.53 0 0 0 0.77,3.15 Z" fill="{LANGIT}" fill-opacity="0.24" stroke="{KERTAS}" stroke-width="0.04"/>')
    # Elevator cross symbol
    p.append(f'<rect x="0.55" y="3.30" width="0.95" height="0.95" fill="{BIRU_900}" stroke="{KUNYIT}" stroke-width="0.055"/>')
    p.append(f'<line x1="0.55" y1="3.30" x2="1.50" y2="4.25" stroke="{KUNYIT}" stroke-width="0.032"/>')
    p.append(f'<line x1="1.50" y1="3.30" x2="0.55" y2="4.25" stroke="{KUNYIT}" stroke-width="0.032"/>')
    # Bold A* wayfinding route thread inside blueprint
    route = "M0.85,4.35 H1.95 V2.35 H3.15 V0.95 H2.55"
    p.append(f'<path d="{route}" fill="none" stroke="{KERTAS}" stroke-width="0.22" stroke-linecap="square" stroke-linejoin="miter"/>')
    p.append(f'<path d="{route}" fill="none" stroke="{BATA}" stroke-width="0.11" stroke-linecap="square" stroke-linejoin="miter"/>')
    for nx, ny, col in [(1.95, 2.35, KUNYIT), (3.15, 0.95, KUNYIT), (2.55, 0.95, BATA)]:
        p.append(f'<circle cx="{nx:.2f}" cy="{ny:.2f}" r="0.16" fill="{KERTAS}"/>')
        p.append(f'<circle cx="{nx:.2f}" cy="{ny:.2f}" r="0.09" fill="{col}"/>')
    p.append("</g>")
    return "\n".join(p)


def digit_texture_facades(x0: float, y0: float, w: float, h: float) -> str:
    """Texture 2 ('0'): Colorful stacked flat poster architecture echoing Referensi (PAKE INI).png."""
    p = [f'<g transform="translate({x0:.3f} {y0:.3f})">']
    # Sky backdrop
    p.append(f'<rect x="0" y="0" width="{w:.3f}" height="{h:.3f}" fill="{LANGIT}"/>')
    # Warm sun & cloud
    p.append(f'<circle cx="3.15" cy="0.72" r="0.46" fill="{KUNYIT}"/>')
    p.append(f'<circle cx="3.15" cy="0.72" r="0.30" fill="{KUNYIT_100}"/>')
    p.append(f'<polygon points="0.2,0.55 1.75,0.55 1.95,0.38 2.45,0.38 2.55,0.55 2.55,0.72 0.2,0.72" fill="{KERTAS}"/>')
    # Back tower silhouettes
    p.append(f'<rect x="0.15" y="0.90" width="1.15" height="3.80" fill="{LANGIT_MID}"/>')
    p.append(f'<rect x="2.65" y="1.05" width="1.25" height="3.65" fill="{LANGIT_MID}"/>')
    # Colorful stacked terraced poster blocks (Bata, Kunyit, Jambu, Biru, Kertas, Daun)
    blocks = [
        # (poly_front, col_front, poly_side, col_side)
        ("0.10,1.65 1.75,1.42 1.75,3.15 0.10,3.15", BATA,       "1.75,1.42 2.18,1.58 2.18,3.15 1.75,3.15", BATA_700),
        ("1.92,1.25 3.62,1.50 3.62,2.95 1.92,2.95", KUNYIT,     "1.58,1.38 1.92,1.25 1.92,2.95 1.58,2.95", KUNYIT_700),
        ("0.95,2.22 2.75,2.08 2.75,3.78 0.95,3.78", JAMBU,      "2.75,2.08 3.22,2.24 3.22,3.78 2.75,3.78", JAMBU_DARK),
        ("0.05,3.10 1.62,3.10 1.62,4.95 0.05,4.95", BIRU,       "1.62,3.10 2.02,3.25 2.02,4.95 1.62,4.95", BIRU_700),
        ("2.05,3.18 3.85,3.00 3.85,4.95 2.05,4.95", KERTAS,     "1.72,3.28 2.05,3.18 2.05,4.95 1.72,4.95", KERTAS_200),
        ("1.10,3.82 2.88,3.82 2.88,5.15 1.10,5.15", BIRU_900,   "2.88,3.82 3.35,3.96 3.35,5.15 2.88,5.15", BIRU),
    ]
    for pf, cf, ps, cs in blocks:
        p.append(f'<polygon points="{ps}" fill="{cs}"/>')
        p.append(f'<polygon points="{pf}" fill="{cf}"/>')
    # Rhythmic flat poster windows (high-contrast Biru 900 + sunlit Kertas/Kunyit)
    win_specs = [
        (0.40, 1.85, 0.34, 0.44, BIRU_900), (0.98, 1.80, 0.34, 0.44, KUNYIT_100),
        (2.22, 1.62, 0.38, 0.48, BIRU_900), (2.82, 1.68, 0.38, 0.48, KERTAS),
        (1.25, 2.44, 0.36, 0.46, BIRU_900), (1.82, 2.40, 0.36, 0.46, KUNYIT_100), (2.32, 2.44, 0.28, 0.46, BIRU_900),
        (0.38, 3.45, 0.38, 0.52, KUNYIT),   (0.96, 3.45, 0.38, 0.52, KERTAS),
        (2.35, 3.48, 0.40, 0.52, BATA),     (2.96, 3.44, 0.40, 0.52, BIRU),
        (1.42, 4.18, 0.42, 0.55, KUNYIT),   (2.08, 4.18, 0.42, 0.55, KERTAS),
    ]
    for wx, wy, ww, wh, wc in win_specs:
        p.append(f'<rect x="{wx:.2f}" y="{wy:.2f}" width="{ww:.2f}" height="{wh:.2f}" fill="{wc}"/>')
    # Lush flat Daun foliage accents tucked along terraces
    for tx, ty, tr, tc in [(0.72, 3.10, 0.26, DAUN), (3.42, 2.98, 0.28, DAUN), (3.18, 3.04, 0.20, DAUN_LIGHT), (0.62, 4.88, 0.34, DAUN)]:
        p.append(f'<circle cx="{tx:.2f}" cy="{ty:.2f}" r="{tr:.2f}" fill="{tc}"/>')
    p.append("</g>")
    return "\n".join(p)


def digit_texture_map_crop(x0: float, y0: float, w: float, h: float) -> str:
    """Texture 3 (second '2'): Sharp crop of ARAHIN real Hi-Fi 3D spatial map with rich blueprint tint."""
    import numpy as np

    im = Image.open(UI_HIFI_DIR / "03-peta-rute-spasial.png").convert("RGB")
    # Crop tightly on the 3D isometric rooms & A* dashed route (y=535..1130, x=112..748)
    crop = im.crop((112, 535, 748, 1130))
    # Tint near-white card backdrop (#F5F7FA) to rich Langit-100 (#C8DDF2) so digit '2' pops boldly off Kertas!
    arr = np.array(crop, dtype=np.float32)
    is_bg = (arr[:, :, 0] > 232) & (arr[:, :, 1] > 236) & (arr[:, :, 2] > 240)
    arr[is_bg] = [202.0, 222.0, 242.0]
    crop = Image.fromarray(arr.astype(np.uint8), "RGB")
    crop = ImageEnhance.Contrast(crop).enhance(1.18)
    crop = ImageEnhance.Color(crop).enhance(1.28)
    # Match target aspect ratio cleanly without distortion
    target_ar = w / h
    cw, ch = crop.size
    if cw / ch > target_ar:
        new_w = int(ch * target_ar)
        dx = (cw - new_w) // 2
        crop = crop.crop((dx, 0, dx + new_w, ch))
    else:
        new_h = int(cw / target_ar)
        dy = (ch - new_h) // 2
        crop = crop.crop((0, dy, cw, dy + new_h))
    crop = crop.resize((round(w * PX), round(h * PX)), Image.LANCZOS)
    return (
        f'<g>'
        f'<rect x="{x0:.3f}" y="{y0:.3f}" width="{w:.3f}" height="{h:.3f}" fill="{LANGIT}"/>'
        f'<image href="{b64_pil(crop, "PNG")}" x="{x0:.3f}" y="{y0:.3f}" '
        f'width="{w:.3f}" height="{h:.3f}" preserveAspectRatio="xMidYMid slice"/>'
        f'</g>'
    )


def digit_texture_skyline(x0: float, y0: float, w: float, h: float) -> str:
    """Texture 4 ('6'): City skyline + Daun greenery + Langit sky + Kunyit warm sun."""
    p = [f'<g transform="translate({x0:.3f} {y0:.3f})">']
    p.append(f'<rect x="0" y="0" width="{w:.3f}" height="{h:.3f}" fill="{LANGIT}"/>')
    # Sun & geometric clouds
    p.append(f'<circle cx="1.20" cy="0.98" r="0.58" fill="{KUNYIT}"/>')
    p.append(f'<circle cx="1.20" cy="0.98" r="0.38" fill="{KUNYIT_100}"/>')
    p.append(f'<polygon points="1.85,0.68 3.25,0.68 3.42,0.50 3.95,0.50 3.95,0.85 1.85,0.85" fill="{KERTAS}"/>')
    # Far skyline (Langit pale & mid)
    for tx, ty, tw in [(0.0, 1.85, 0.72), (0.68, 1.40, 0.68), (1.32, 1.72, 0.76), (2.04, 1.25, 0.72), (2.72, 1.58, 0.74), (3.42, 1.80, 0.65)]:
        p.append(f'<rect x="{tx:.2f}" y="{ty:.2f}" width="{tw:.2f}" height="{h-ty:.2f}" fill="{LANGIT_MID}"/>')
    # Mid skyline (Biru Lorong, Biru 900, Bata, Jambu)
    towers = [
        (0.05, 2.25, 0.85, BIRU),
        (0.86, 1.88, 0.92, BIRU_900),
        (1.74, 2.32, 0.74, BATA),
        (2.44, 1.98, 0.88, BIRU),
        (3.28, 2.40, 0.78, JAMBU),
    ]
    for tx, ty, tw, col in towers:
        p.append(f'<rect x="{tx:.2f}" y="{ty:.2f}" width="{tw:.2f}" height="{h-ty:.2f}" fill="{col}"/>')
        wy = ty + 0.22
        while wy < h - 1.15:
            p.append(f'<rect x="{tx+0.14:.2f}" y="{wy:.2f}" width="0.18" height="0.24" fill="{KERTAS}"/>')
            if tw > 0.80:
                p.append(f'<rect x="{tx+0.46:.2f}" y="{wy:.2f}" width="0.18" height="0.24" fill="{KUNYIT_100}"/>')
            wy += 0.42
    # Lush flat Daun urban park canopy across foreground
    p.append(f'<rect x="0" y="{h-1.18:.2f}" width="{w:.2f}" height="1.25" fill="{DAUN_DARK}"/>')
    canopy = [
        (0.35, h - 1.05, 0.58, DAUN),
        (1.12, h - 1.20, 0.66, DAUN_LIGHT),
        (1.98, h - 1.02, 0.62, DAUN),
        (2.85, h - 1.18, 0.68, DAUN_LIGHT),
        (3.65, h - 0.96, 0.56, DAUN),
    ]
    for cx, cy, cr, cc in canopy:
        p.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{cr:.2f}" fill="{cc}"/>')
    # Warm sunlit Kunyit promenade line along the bottom park edge
    p.append(f'<rect x="0" y="{h-0.46:.2f}" width="{w:.2f}" height="0.18" fill="{KUNYIT}"/>')
    p.append(f'<rect x="0" y="{h-0.28:.2f}" width="{w:.2f}" height="0.32" fill="{BIRU_900}"/>')
    p.append("</g>")
    return "\n".join(p)


def build_portal_mall_blueprint() -> str:
    """
    HIGH-CRAFT FLAT ARCHITECTURAL POSTER INSIDE THE HERO CIRCLE (cx=14.35, cy=14.95, r=5.05 cm):
    - Top 2/3: Vibrant terraced modern shopping mall inspired directly by Referensi (PAKE INI).png
      (flat 3D oblique lit + shaded faces in Bata/Kunyit/Jambu/Biru/Kertas, faceted glass skylight,
      crisp truss skybridge, glass elevator shaft, diagonal atrium escalator, lush Daun trees,
      minimal human silhouettes — ZERO text clutter, ZERO messy zig-zags!)
    - Bottom 1/3: Crisp deep Biru 900 CAD Blueprint Floorplan with perspective Langit grid, room walls,
      door swing arcs, and Kunyit vertical extrusion risers connecting 2D plan to 3D mall!
    - Continuous Bata/Kertas wayfinding route emerging from the left rim (connecting to the pop-out
      phone!), gliding across the blueprint, ascending the elevator & skybridge to L4 destination!
    """
    # Coordinate box covering the circle cleanly: x = 9.1..19.6, y = 9.7..20.2
    # Work in clean local SVG viewBox 0..1000 x 0..1000 mapped onto (cx-r, cy-r, 2r, 2r)
    x0, y0, sz = PC_X - PR, PC_Y - PR, PR * 2.0
    p = [f'<svg x="{x0:.3f}" y="{y0:.3f}" width="{sz:.3f}" height="{sz:.3f}" viewBox="0 0 1000 1000" fill="none">']

    # --- SKY & GEOMETRIC CLOUDS ---
    p.append(f'<rect x="0" y="0" width="1000" height="1000" fill="{LANGIT}"/>')
    # Warm afternoon sun disc upper-right
    p.append(f'<circle cx="770" cy="185" r="56" fill="{KUNYIT}"/>')
    p.append(f'<circle cx="770" cy="185" r="37" fill="{KUNYIT_100}"/>')
    # Crisp flat architectural clouds
    p.append(f'<polygon points="105,155 280,155 304,132 405,132 426,155 480,155 480,176 105,176" fill="{KERTAS}"/>')
    p.append(f'<polygon points="625,112 750,112 768,94 845,94 862,112 915,112 915,129 625,129" fill="{WHITE}"/>')

    # --- 2-TIER FLAT CITY SKYLINE BACKDROP ---
    far = [(40, 295, 76), (112, 235, 68), (176, 278, 80), (252, 212, 64), (312, 260, 88),
           (652, 224, 72), (720, 268, 76), (792, 198, 66), (854, 250, 82), (930, 286, 70)]
    for tx, ty, tw in far:
        p.append(f'<rect x="{tx}" y="{ty}" width="{tw}" height="{680 - ty}" fill="{LANGIT_PALE}"/>')

    mid = [(78, 338, 76), (168, 292, 62), (748, 288, 68), (826, 326, 78), (908, 355, 72)]
    for tx, ty, tw in mid:
        p.append(f'<polygon points="{tx},{ty} {tx+tw},{ty-10} {tx+tw},680 {tx},680" fill="{LANGIT_MID}"/>')
        for wy in range(ty + 24, 430, 32):
            p.append(f'<rect x="{tx+16}" y="{wy}" width="12" height="16" fill="{BIRU_100}"/>')
            p.append(f'<rect x="{tx+38}" y="{wy}" width="12" height="16" fill="{BIRU_100}"/>')

    # =========================================================================
    # MODERN TERRACED 4-STORY SHOPPING MALL (Flat Poster Style: Referensi PAKE INI)
    # =========================================================================

    # --- L4: GRAND FACETED GLASS SKYLIGHT & STEPPED ROOFTOP PAVILIONS ---
    # Deep navy structural crown backing
    p.append(f'<polygon points="222,296 276,214 786,208 836,296" fill="{BIRU_900}"/>')
    # Glass skylight faceted canopy (center x=340..710, y=184..294)
    p.append(f'<polygon points="338,294 398,186 654,184 714,294" fill="{BIRU_900}"/>')
    p.append(f'<polygon points="354,286 408,198 644,196 698,286" fill="{LANGIT}"/>')
    p.append(f'<polygon points="388,286 434,198 482,198 438,286" fill="{BIRU_100}"/>')
    p.append(f'<polygon points="516,286 558,197 586,197 546,286" fill="{WHITE}"/>')
    p.append(f'<polygon points="622,286 656,197 674,197 642,286" fill="{BIRU_100}"/>')
    # Steel structural skylight ribs
    for rx1, rx2 in [(454, 422), (518, 502), (582, 598), (644, 672)]:
        p.append(f'<line x1="{rx1}" y1="196" x2="{rx2}" y2="288" stroke="{BIRU_900}" stroke-width="5.5"/>')
    p.append(f'<line x1="380" y1="242" x2="672" y2="242" stroke="{BIRU_900}" stroke-width="5"/>')

    # L4 Left Rooftop Pavilion (Kunyit + Kunyit 700 + Tumpuk-inspired urban antenna!)
    p.append(f'<polygon points="184,298 346,292 346,226 196,232" fill="{KUNYIT}"/>')
    p.append(f'<polygon points="346,226 376,238 376,296 346,292" fill="{KUNYIT_700}"/>')
    p.append(f'<rect x="212" y="246" width="114" height="34" fill="{BIRU_900}"/>')
    for wx in (220, 250, 280, 304):
        p.append(f'<rect x="{wx}" y="251" width="18" height="24" fill="{KUNYIT_100}"/>')
    p.append(f'<path d="M238,230 V192 M238,197 L268,205 M247,199 V188 M256,202 V191 M265,204 V195" stroke="{BIRU_900}" stroke-width="4.2" stroke-linecap="round"/>')

    # L4 Right Destination Pavilion (Bata + Bata 700 + iconic Kertas arched doorway!)
    p.append(f'<polygon points="698,292 858,298 850,218 698,212" fill="{BATA}"/>')
    p.append(f'<polygon points="858,298 888,310 880,232 850,218" fill="{BATA_700}"/>')
    p.append(f'<rect x="716" y="234" width="60" height="44" fill="{BIRU_900}"/>')
    p.append(f'<rect x="723" y="240" width="46" height="32" fill="{KUNYIT_100}"/>')
    # Iconic arched destination portal door echoing Simbol Aset Tujuan!
    p.append(f'<path d="M792,294 V252 A22,22 0 0 1 836,252 V294 Z" fill="{KERTAS}"/>')
    p.append(f'<circle cx="814" cy="264" r="8" fill="{BATA}"/>')

    # Rooftop flat trees
    for tx, ty, sc in [(318, 294, 0.72), (686, 292, 0.76), (892, 314, 0.65)]:
        p.append(
            f'<g transform="translate({tx},{ty}) scale({sc})">'
            f'<rect x="-4" y="-22" width="8" height="22" fill="{BIRU_900}"/>'
            f'<circle cx="-11" cy="-30" r="16" fill="{DAUN_DARK}"/>'
            f'<circle cx="11" cy="-28" r="15" fill="{DAUN}"/>'
            f'<circle cx="0" cy="-42" r="18" fill="{DAUN}"/>'
            f'<circle cx="-6" cy="-46" r="10" fill="{DAUN_LIGHT}"/>'
            f'</g>'
        )

    # --- L3 SLAB & ATRIUM BACK DROP ---
    p.append(f'<polygon points="134,294 908,294 914,312 128,312" fill="{KERTAS}"/>')
    p.append(f'<polygon points="128,312 914,312 914,322 128,322" fill="{KERTAS_200}"/>')

    # Luminous hollow central atrium interior (x=348..700, y=322..674)
    p.append(f'<rect x="348" y="322" width="352" height="352" fill="{BIRU_700}"/>')
    p.append(f'<rect x="372" y="322" width="304" height="352" fill="{BIRU_100}"/>')
    for ay in (430, 554):
        p.append(f'<rect x="372" y="{ay}" width="304" height="14" fill="{KERTAS}"/>')
        p.append(f'<rect x="372" y="{ay+14}" width="304" height="6" fill="{KERTAS_200}"/>')
        p.append(f'<rect x="372" y="{ay-18}" width="304" height="18" fill="{LANGIT}" fill-opacity="0.68"/>')
        p.append(f'<line x1="372" y1="{ay-18}" x2="676" y2="{ay-18}" stroke="{BIRU_900}" stroke-width="2.6"/>')

    # --- L3 LEFT WING (Stacked Bata + Jambu Boutique with striped awning!) ---
    p.append(f'<polygon points="142,322 350,322 350,438 134,438" fill="{BATA}"/>')
    p.append(f'<polygon points="350,322 372,332 372,438 350,438" fill="{BATA_700}"/>')
    p.append(f'<rect x="158" y="340" width="90" height="86" fill="{JAMBU}"/>')
    p.append(f'<rect x="168" y="358" width="70" height="60" fill="{KUNYIT_100}"/>')
    for i in range(6):
        ax = 160 + i * 15
        p.append(f'<polygon points="{ax},344 {ax+15},344 {ax+11},360 {ax-4},360" fill="{BATA_700 if i % 2 == 0 else KERTAS}"/>')
    p.append(f'<rect x="260" y="340" width="78" height="86" fill="{BIRU_900}"/>')
    p.append(f'<rect x="268" y="348" width="62" height="70" fill="{KERTAS}"/>')

    # --- L3 RIGHT WING (Stacked Jambu + Kunyit Terrace with hanging greenery!) ---
    p.append(f'<polygon points="700,322 904,322 912,438 700,438" fill="{JAMBU}"/>')
    p.append(f'<polygon points="676,332 700,322 700,438 676,438" fill="{JAMBU_DARK}"/>')
    p.append(f'<rect x="718" y="340" width="92" height="86" fill="{KUNYIT}"/>')
    p.append(f'<rect x="728" y="354" width="72" height="64" fill="{KERTAS}"/>')
    p.append(f'<rect x="822" y="340" width="72" height="86" fill="{BIRU_900}"/>')
    p.append(f'<rect x="830" y="348" width="56" height="70" fill="{KUNYIT_100}"/>')
    for gx in range(724, 888, 28):
        p.append(f'<circle cx="{gx}" cy="434" r="10" fill="{DAUN}"/>')
        p.append(f'<circle cx="{gx+9}" cy="431" r="7" fill="{DAUN_LIGHT}"/>')

    # --- L3 ICONIC GLASS TRUSS SKYBRIDGE ---
    p.append(f'<rect x="350" y="410" width="350" height="16" fill="{KUNYIT}"/>')
    p.append(f'<rect x="350" y="426" width="350" height="8" fill="{KUNYIT_700}"/>')
    p.append(f'<rect x="350" y="376" width="350" height="34" fill="{LANGIT}" fill-opacity="0.62"/>')
    p.append(f'<line x1="350" y1="376" x2="700" y2="376" stroke="{BIRU_900}" stroke-width="3.6"/>')
    for sx in range(368, 686, 46):
        p.append(f'<line x1="{sx}" y1="376" x2="{sx+23}" y2="410" stroke="{BIRU_900}" stroke-width="2.4"/>')
        p.append(f'<line x1="{sx+23}" y1="410" x2="{sx+46}" y2="376" stroke="{BIRU_900}" stroke-width="2.4"/>')

    # --- L2: RETAIL CONCOURSE, ESCALATORS, GLASS LIFT & DAUN EMERGENCY CORE ---
    p.append(f'<polygon points="108,438 932,438 938,454 102,454" fill="{KERTAS}"/>')
    p.append(f'<polygon points="102,454 938,454 938,464 102,464" fill="{KERTAS_200}"/>')

    # L2 Left Wing (Kunyit + Biru Lorong glass bay + Bata bay)
    p.append(f'<polygon points="112,464 350,464 350,564 104,564" fill="{KUNYIT}"/>')
    p.append(f'<polygon points="350,464 372,472 372,564 350,564" fill="{KUNYIT_700}"/>')
    p.append(f'<rect x="130" y="478" width="102" height="74" fill="{BIRU}"/>')
    p.append(f'<rect x="138" y="486" width="86" height="58" fill="{LANGIT}"/>')
    p.append(f'<polygon points="146,544 176,486 196,486 166,544" fill="{BIRU_100}"/>')
    p.append(f'<rect x="244" y="478" width="94" height="74" fill="{BATA}"/>')
    p.append(f'<rect x="252" y="486" width="78" height="58" fill="{KERTAS}"/>')

    # L2 Right Wing (Biru Lorong flagship + Daun ISO Emergency Stair Core)
    p.append(f'<polygon points="700,464 844,464 844,564 700,564" fill="{BIRU}"/>')
    p.append(f'<polygon points="676,472 700,464 700,564 676,564" fill="{BIRU_700}"/>')
    p.append(f'<rect x="716" y="478" width="114" height="74" fill="{KUNYIT_100}"/>')
    p.append(f'<rect x="716" y="478" width="114" height="16" fill="{BATA}"/>')
    p.append(f'<line x1="773" y1="494" x2="773" y2="552" stroke="{BIRU_900}" stroke-width="3.2"/>')

    # Right Emergency Stairwell Core (Daun ISO 7010!)
    p.append(f'<polygon points="844,464 928,464 934,672 844,672" fill="{DAUN}"/>')
    p.append(f'<rect x="858" y="480" width="54" height="176" fill="{DAUN_DARK}"/>')
    p.append(f'<polyline points="866,644 904,610 866,576 904,542 866,508 904,484" stroke="{KERTAS}" stroke-width="5.2" fill="none" stroke-linejoin="miter"/>')

    # Diagonal Atrium Escalators (clean geometric criss-cross)
    p.append(f'<polygon points="646,672 612,672 478,560 512,560" fill="{KERTAS_200}"/>')
    p.append(f'<polygon points="638,672 612,672 478,560 504,560" fill="{BIRU_900}"/>')
    p.append(f'<line x1="642" y1="664" x2="508" y2="552" stroke="{KUNYIT}" stroke-width="5.2"/>')
    p.append(f'<polygon points="492,560 526,560 658,438 624,438" fill="{KERTAS_200}"/>')
    p.append(f'<polygon points="500,560 524,560 656,438 632,438" fill="{BIRU_900}"/>')
    p.append(f'<line x1="496" y1="552" x2="628" y2="430" stroke="{BATA}" stroke-width="5.2"/>')

    # Panoramic Glass Elevator Shaft (x=390..462, y=294..672)
    p.append(f'<rect x="390" y="294" width="72" height="378" fill="{BIRU_900}"/>')
    p.append(f'<rect x="398" y="302" width="56" height="362" fill="{LANGIT}"/>')
    p.append(f'<polygon points="398,364 454,320 454,350 398,394" fill="{WHITE}"/>')
    p.append(f'<polygon points="398,530 454,486 454,514 398,558" fill="{BIRU_100}"/>')
    p.append(f'<line x1="416" y1="302" x2="416" y2="664" stroke="{BIRU_700}" stroke-width="2.4"/>')
    p.append(f'<line x1="436" y1="302" x2="436" y2="664" stroke="{BIRU_700}" stroke-width="2.4"/>')
    # Glowing flat Kunyit elevator cabin
    p.append(f'<rect x="403" y="472" width="46" height="54" fill="{KUNYIT}"/>')
    p.append(f'<rect x="409" y="480" width="34" height="34" fill="{KUNYIT_100}"/>')
    p.append(f'<rect x="403" y="472" width="46" height="7" fill="{BIRU_900}"/>')

    # --- L1: GRAND ENTRANCE CONCOURSE & ACCESSIBLE RAMP ---
    p.append(f'<polygon points="86,564 844,564 844,578 82,578" fill="{KERTAS}"/>')
    p.append(f'<polygon points="82,578 844,578 844,586 82,586" fill="{KERTAS_200}"/>')

    # L1 Left Concourse + Ramp
    p.append(f'<polygon points="88,586 372,586 372,674 82,674" fill="{BIRU}"/>')
    p.append(f'<rect x="108" y="600" width="114" height="74" fill="{KERTAS}"/>')
    p.append(f'<rect x="234" y="600" width="122" height="74" fill="{KUNYIT_100}"/>')
    p.append(f'<polygon points="108,674 260,674 260,648 148,674" fill="{BIRU_100}"/>')
    p.append(f'<line x1="146" y1="664" x2="260" y2="638" stroke="{KUNYIT}" stroke-width="4.2"/>')

    # L1 Center Info Desk
    p.append(f'<rect x="494" y="632" width="98" height="42" fill="{BATA}"/>')
    p.append(f'<rect x="488" y="626" width="110" height="8" fill="{KERTAS}"/>')

    # L1 Right Flagship Portal
    p.append(f'<polygon points="676,586 844,586 844,674 676,674" fill="{BATA}"/>')
    p.append(f'<rect x="694" y="602" width="132" height="72" fill="{KERTAS}"/>')
    p.append(f'<rect x="720" y="618" width="80" height="56" fill="{BIRU_100}"/>')

    # Lush Ground-Level Flat Trees Flanking Mall
    for tx, ty, sc in [(66, 674, 1.05), (108, 674, 0.76), (952, 674, 1.05), (912, 674, 0.78)]:
        p.append(
            f'<g transform="translate({tx},{ty}) scale({sc})">'
            f'<rect x="-4" y="-24" width="8" height="24" fill="{BIRU_900}"/>'
            f'<circle cx="-12" cy="-32" r="16" fill="{DAUN_DARK}"/>'
            f'<circle cx="12" cy="-30" r="15" fill="{DAUN}"/>'
            f'<circle cx="0" cy="-45" r="19" fill="{DAUN}"/>'
            f'<circle cx="-7" cy="-49" r="11" fill="{DAUN_LIGHT}"/>'
            f'</g>'
        )

    # Clean minimal architectural human figures for human scale (incl. wheelchair user on L1 ramp!)
    # Wheelchair visitor on L1 ramp
    p.append(
        f'<g transform="translate(198,660) scale(1.0)">'
        f'<circle cx="2" cy="-24" r="4.2" fill="{BIRU_900}"/>'
        f'<polygon points="-2,-18 6,-18 8,-9 -2,-9" fill="{BATA}"/>'
        f'<polyline points="2,-11 11,-11 14,-2" stroke="{BIRU_900}" stroke-width="3" fill="none"/>'
        f'<circle cx="0" cy="-6" r="7.2" stroke="{BIRU_900}" stroke-width="2.6" fill="{KERTAS}"/>'
        f'<circle cx="0" cy="-6" r="2.2" fill="{KUNYIT}"/>'
        f'</g>'
    )
    # Minimal walking visitors across floors
    for hx, hy, hsc, col in [
        (312, 672, 0.96, KUNYIT), (618, 672, 0.96, BIRU_900),
        (756, 672, 0.94, BATA),   (522, 410, 0.86, BATA),
        (560, 410, 0.84, BIRU_900), (262, 294, 0.80, BATA),
    ]:
        p.append(
            f'<g transform="translate({hx},{hy}) scale({hsc})">'
            f'<circle cx="0" cy="-25" r="4.2" fill="{BIRU_900}"/>'
            f'<polygon points="-4,-19 4,-19 5,-8 -5,-8" fill="{col}"/>'
            f'<polygon points="-4,-8 -1,-8 -2,0 -5,0" fill="{BIRU_900}"/>'
            f'<polygon points="1,-8 4,-8 5,0 2,0" fill="{BIRU_900}"/>'
            f'</g>'
        )

    # =========================================================================
    # BOTTOM THIRD OF PORTAL: CLEAN PERSPECTIVE 2D CAD BLUEPRINT FLOORPLAN
    # =========================================================================
    p.append(
        f'<polygon points="0,672 178,672 178,686 390,686 390,672 676,672 676,686 844,686 844,672 1000,672 1000,1000 0,1000" '
        f'fill="{BIRU_900}"/>'
    )
    # Perspective structural CAD zone
    p.append(f'<polygon points="62,714 938,714 982,968 18,968" fill="{BIRU}"/>')
    # Perspective CAD grid lines
    for gx in range(86, 940, 68):
        dx = (gx - 500) * 0.10
        p.append(f'<line x1="{gx}" y1="714" x2="{gx+dx:.1f}" y2="968" stroke="{LANGIT}" stroke-width="1.2" stroke-opacity="0.32"/>')
    for gy in range(742, 968, 38):
        p.append(f'<line x1="34" y1="{gy}" x2="966" y2="{gy}" stroke="{LANGIT}" stroke-width="1.2" stroke-opacity="0.32"/>')

    # Clean CAD floorplan room blocks matching the mall wings directly above!
    p.append(f'<polygon points="88,726 368,726 352,938 48,938" fill="{BIRU_700}" stroke="{LANGIT}" stroke-width="3"/>')
    p.append(f'<polygon points="104,740 354,740 344,836 80,836" fill="none" stroke="{KERTAS}" stroke-width="2.0"/>')
    p.append(f'<path d="M232,836 A36,36 0 0 1 268,872 L232,872 Z" fill="{LANGIT}" fill-opacity="0.24" stroke="{KERTAS}" stroke-width="1.8"/>')

    # Center Elevator CAD footprint (aligned with glass shaft above!)
    p.append(f'<polygon points="390,726 462,726 458,822 384,822" fill="{BIRU_900}" stroke="{KUNYIT}" stroke-width="3"/>')
    p.append(f'<line x1="390" y1="726" x2="458" y2="822" stroke="{KUNYIT}" stroke-width="1.6" stroke-dasharray="7 5"/>')
    p.append(f'<line x1="462" y1="726" x2="384" y2="822" stroke="{KUNYIT}" stroke-width="1.6" stroke-dasharray="7 5"/>')

    # Central Atrium CAD Concourse & Escalator Footprint
    p.append(f'<polygon points="488,732 668,732 680,938 476,938" fill="none" stroke="{LANGIT}" stroke-width="2.4"/>')
    p.append(f'<rect x="512" y="752" width="136" height="54" fill="{BIRU_900}" stroke="{KERTAS}" stroke-width="1.8"/>')
    for ex in range(528, 642, 18):
        p.append(f'<line x1="{ex}" y1="752" x2="{ex}" y2="806" stroke="{LANGIT}" stroke-width="1.4"/>')

    # Right Wing CAD Block + Emergency Stairwell Footprint
    p.append(f'<polygon points="694,726 842,726 858,938 706,938" fill="{BIRU_700}" stroke="{LANGIT}" stroke-width="3"/>')
    p.append(f'<polygon points="854,726 934,726 960,938 870,938" fill="{DAUN_DARK}" stroke="{KERTAS}" stroke-width="2.4"/>')
    for sy in range(746, 922, 20):
        p.append(f'<line x1="866" y1="{sy}" x2="942" y2="{sy}" stroke="{KERTAS}" stroke-width="1.6"/>')

    # Vertical Kunyit CAD-to-3D Extrusion Risers (proving 2D Blueprint -> 3D Mall!)
    for rx in (88, 368, 390, 462, 676, 844):
        p.append(f'<line x1="{rx}" y1="726" x2="{rx}" y2="620" stroke="{KUNYIT}" stroke-width="2.2" stroke-dasharray="7 5"/>')
        p.append(f'<circle cx="{rx}" cy="672" r="5.5" fill="{KUNYIT}"/>')
        p.append(f'<circle cx="{rx}" cy="726" r="4.5" fill="{KERTAS}"/>')

    # =========================================================================
    # CONTINUOUS ARAHIN WAYFINDING ROUTE THREAD (Enters from left pop-out phone!)
    # =========================================================================
    # Enters cleanly from left edge (x=-10, y=790) -> Lift-01 (426, 774) -> up glass elevator
    # shaft to L3 skybridge (426, 394) -> across skybridge (814, 394) -> up into L4 Destination arch (814, 282)!
    route_in = "M-10,774 H426 V394 H814 V282"
    p.append(f'<path d="{route_in}" stroke="{KERTAS}" stroke-width="20" stroke-linecap="square" stroke-linejoin="miter"/>')
    p.append(f'<path d="{route_in}" stroke="{BATA}" stroke-width="10.5" stroke-linecap="square" stroke-linejoin="miter"/>')
    for wx, wy in [(426, 774), (426, 394), (814, 394)]:
        p.append(f'<rect x="{wx-11}" y="{wy-11}" width="22" height="22" fill="{KERTAS}"/>')
        p.append(f'<rect x="{wx-6}" y="{wy-6}" width="12" height="12" fill="{KUNYIT}"/>')

    p.append("</svg>")
    return "\n".join(p)


def build_popout_phone_and_bridge() -> str:
    """
    SLEEK POP-OUT SMARTPHONE BREAKING THE LEFT PORTAL RIM (x=5.6..10.2, y=11.3..19.3, rot=-5.5 deg)
    displaying REAL ARAHIN Hi-Fi UI (03-peta-rute-spasial.png), connected via a live
    Bata/Kertas route thread straight across the portal rim into the blueprint/mall!
    """
    # Crop strictly to inner screen of 03-peta-rute-spasial.png (56..803 x 72..1727)
    raw = Image.open(UI_HIFI_DIR / "03-peta-rute-spasial.png").convert("RGB")
    scr = raw.crop((56, 72, 803, 1727))  # 747 x 1655 (AR = 0.4514)
    scr_b64 = b64_pil(scr, "PNG")

    # Phone geometry in cm (shifted cleanly right of 2026 gutter, breaking left portal rim!)
    px_c, py_c = 8.26, 15.32
    rot = -5.5
    pw, ph = 3.88, 8.12
    bezel = 0.14
    sw, sh = pw - 2 * bezel, ph - 2 * bezel
    x0, y0 = px_c - pw / 2.0, py_c - ph / 2.0
    sx0, sy0 = x0 + bezel, y0 + bezel

    rad = math.radians(rot)
    def local_to_page(lx: float, ly: float) -> tuple[float, float]:
        return (
            px_c + lx * math.cos(rad) - ly * math.sin(rad),
            py_c + lx * math.sin(rad) + ly * math.cos(rad),
        )

    # Start right on the green R.402 door dot in the phone's 3D map, sweep RIGHT past bezel (never crossing bottom CTA text!)
    node_lx = -sw / 2.0 + 0.515 * sw
    node_ly = -sh / 2.0 + 0.450 * sh
    p_start = local_to_page(node_lx, node_ly)
    p_exit = local_to_page(pw / 2.0 + 0.10, node_ly + 0.12)
    portal_y = PC_Y - PR + 0.774 * (2.0 * PR)
    portal_x_rim = PC_X - math.sqrt(PR * PR - (portal_y - PC_Y) ** 2)
    portal_x_in = portal_x_rim + 0.34

    bridge_d = (
        f"M{p_start[0]:.3f},{p_start[1]:.3f} "
        f"C{p_exit[0] + 0.55:.3f},{p_start[1] - 0.18:.3f} "
        f"{p_exit[0] + 0.12:.3f},{portal_y - 0.65:.3f} "
        f"{portal_x_in:.3f},{portal_y:.3f}"
    )

    parts = [
        f'<g transform="rotate({rot:.1f} {px_c:.3f} {py_c:.3f})">',
        # Flat crisp architectural offset backing (ZERO blurred shadow!)
        f'<rect x="{x0+0.13:.3f}" y="{y0+0.15:.3f}" width="{pw:.3f}" height="{ph:.3f}" rx="0.50" fill="{BIRU_900}" fill-opacity="0.18"/>',
        # Crisp Kertas separation halo rim so phone cuts cleanly across portal & orbital arcs
        f'<rect x="{x0-0.09:.3f}" y="{y0-0.09:.3f}" width="{pw+0.18:.3f}" height="{ph+0.18:.3f}" rx="0.56" fill="{KERTAS}"/>',
        # Sleek modern Biru 900 smartphone chassis
        f'<rect x="{x0:.3f}" y="{y0:.3f}" width="{pw:.3f}" height="{ph:.3f}" rx="0.48" fill="{BIRU_900}"/>',
        # Subtle flat side button ticks
        f'<rect x="{x0+pw:.3f}" y="{y0+1.75:.3f}" width="0.05" height="0.85" rx="0.02" fill="{BIRU_700}"/>',
        f'<rect x="{x0-0.05:.3f}" y="{y0+1.55:.3f}" width="0.05" height="0.62" rx="0.02" fill="{BIRU_700}"/>',
        f'<rect x="{x0-0.05:.3f}" y="{y0+2.32:.3f}" width="0.05" height="0.62" rx="0.02" fill="{BIRU_700}"/>',
        # Rounded screen clip + crisp 300 DPI real ARAHIN Hi-Fi UI!
        f'<clipPath id="phone_scr"><rect x="{sx0:.3f}" y="{sy0:.3f}" width="{sw:.3f}" height="{sh:.3f}" rx="0.36"/></clipPath>',
        f'<rect x="{sx0:.3f}" y="{sy0:.3f}" width="{sw:.3f}" height="{sh:.3f}" rx="0.36" fill="{WHITE}"/>',
        f'<image clip-path="url(#phone_scr)" href="{scr_b64}" x="{sx0:.3f}" y="{sy0:.3f}" '
        f'width="{sw:.3f}" height="{sh:.3f}" preserveAspectRatio="xMidYMid slice"/>',
        # Tiny clean speaker pill at top bezel
        f'<rect x="{px_c-0.38:.3f}" y="{y0+0.055:.3f}" width="0.76" height="0.048" rx="0.024" fill="{BIRU_700}"/>',
        '</g>',

        # LIVE ROUTE THREAD JUMPING FROM PHONE SCREEN ACROSS PORTAL RIM INTO MALL!
        f'<path d="{bridge_d}" fill="none" stroke="{KERTAS}" stroke-width="0.21" stroke-linecap="round"/>',
        f'<path d="{bridge_d}" fill="none" stroke="{BATA}" stroke-width="0.105" stroke-linecap="round"/>',
        # Clean GSM "Anda di sini" origin marker right on the phone's map route origin!
        f'<circle cx="{p_start[0]:.3f}" cy="{p_start[1]:.3f}" r="0.21" fill="{KERTAS}"/>',
        f'<circle cx="{p_start[0]:.3f}" cy="{p_start[1]:.3f}" r="0.15" fill="{BIRU}"/>',
        f'<circle cx="{p_start[0]:.3f}" cy="{p_start[1]:.3f}" r="0.085" fill="{KUNYIT}"/>',
        f'<circle cx="{p_start[0]:.3f}" cy="{p_start[1]:.3f}" r="0.036" fill="{KERTAS}"/>',
        # Crisp waypoint node right where route enters portal CAD blueprint
        f'<rect x="{portal_x_rim-0.11:.3f}" y="{portal_y-0.11:.3f}" width="0.22" height="0.22" fill="{KERTAS}"/>',
        f'<rect x="{portal_x_rim-0.06:.3f}" y="{portal_y-0.06:.3f}" width="0.12" height="0.12" fill="{KUNYIT}"/>',

        # 2 Official GSM Tilted Icons flanking phone (0.86 cm — Voice AI & Inclusive Access, zero overlap with 2026!)
        tilted_icon_svg("tanya-suara", 9.65, 10.72, 0.86, halo_kertas=True),
        tilted_icon_svg("kursi-roda",  5.58, 17.95, 0.86, halo_kertas=True),
    ]
    return "\n".join(parts)


def build_cover_bg_svg() -> str:
    """Build full-bleed 21.0 x 29.7 cm Cover Background Art SVG (100% Flat GSM)."""
    w_px, h_px = round(W * PX), round(H * PX)  # 2480 x 3508
    s = [
        svg_open(W, H, w_px, h_px),
        "<defs>",
        f'<clipPath id="page"><rect width="{W:.2f}" height="{H:.2f}"/></clipPath>',
        f'<clipPath id="portal_disc"><circle cx="{PC_X:.3f}" cy="{PC_Y:.3f}" r="{PR:.3f}"/></clipPath>',
        "</defs>",
        '<g clip-path="url(#page)">',
        # 1. Warm Full-Bleed Kertas Poster Canvas (ZERO boxed frames!)
        f'<rect width="{W:.2f}" height="{H:.2f}" fill="{KERTAS}"/>',

        # 2. Ghosted Architectural CAD Floorplan Watermark (opacity 0.055)
        ghosted_cad_watermark(),

        # 3. Diagonal Flat-Translucent Editorial Wayfinding Ribbons sweeping behind portal
        # From left-lower (y=20.4) up-right past portal (y=9.2) — 100% flat GSM bands!
        f'<path d="{smooth([(-0.5, 20.6), (4.5, 19.6), (10.0, 17.5), (15.0, 14.3), (21.5, 11.4)])} '
        f'L21.5,14.8 C16.0,16.9 10.8,19.4 4.8,21.4 L-0.5,22.2 Z" fill="{KERTAS_200}" fill-opacity="0.65"/>',
        f'<path d="{smooth([(-0.5, 19.8), (4.8, 18.8), (10.4, 16.5), (15.4, 13.0), (21.5, 9.6)])} '
        f'L21.5,11.9 C15.8,14.6 10.6,17.8 4.8,19.9 L-0.5,20.8 Z" fill="{LANGIT}" fill-opacity="0.40"/>',
        f'<path d="{smooth([(-0.5, 21.2), (5.2, 20.1), (10.8, 18.0), (16.0, 14.9), (21.5, 12.6)])} '
        f'L21.5,13.9 C16.0,16.1 10.8,18.9 5.2,20.9 L-0.5,21.8 Z" fill="{KUNYIT}" fill-opacity="0.24"/>',
        f'<path d="{smooth([(-0.5, 19.2), (5.2, 18.2), (10.8, 15.8), (15.8, 12.2), (21.5, 8.7)])} '
        f'L21.5,9.6 C15.8,12.9 10.8,16.4 5.2,18.8 L-0.5,19.7 Z" fill="{JAMBU}" fill-opacity="0.20"/>',
        f'<path d="{smooth([(-0.5, 19.5), (5.0, 18.5), (10.6, 16.1), (15.6, 12.6), (21.5, 9.1)])}" '
        f'fill="none" stroke="{BIRU}" stroke-width="0.025" stroke-opacity="0.16"/>',

        # 4. Top-Right 3 Flat Sweeping Architectural Ribbons (flush top & right, tucked gracefully above kicker!)
        f'<path d="{smooth([(13.8, -0.3), (16.4, 0.24), (18.9, 0.86), (21.3, 1.15)], -0.3)}" fill="{LANGIT}" fill-opacity="0.82"/>',
        f'<path d="{smooth([(15.1, -0.3), (17.5, 0.20), (19.6, 0.68), (21.3, 0.85)], -0.3)}" fill="{KUNYIT}"/>',
        f'<path d="{smooth([(15.8, -0.3), (18.0, 0.16), (19.9, 0.56), (21.3, 0.70)], -0.3)}" fill="{BATA}"/>',
        f'<path d="{smooth([(16.7, -0.3), (18.7, 0.12), (20.3, 0.42), (21.3, 0.50)], -0.3)}" fill="{BIRU}"/>',

        # 5. Official Flat Logo Tumpuk in Title Block (x=6.65 cm, y=2.12 cm, size=1.88 cm, ZERO overlap with 2026!)
        logo_tumpuk_svg(6.65, 2.12, 1.88, dark_bg=False),

        # 6. Hero Portal Orbital Arcs (100% Flat GSM Asymmetric Rings + Compass Hairlines)
        f'<path d="{arc_band(PC_X, PC_Y, PR + 0.50, PR + 0.96, 224, 326)}" fill="{BIRU}"/>',
        f'<path d="{arc_band(PC_X, PC_Y, PR + 0.50, PR + 0.96, 326, 342)}" fill="{BIRU_900}"/>',
        # Segmented inner 4-color GSM orbital arc (Kunyit -> Bata -> Daun -> Biru)
        f'<path d="{arc_band(PC_X, PC_Y, PR + 0.16, PR + 0.39, 112, 162)}" fill="{KUNYIT}"/>',
        f'<path d="{arc_band(PC_X, PC_Y, PR + 0.16, PR + 0.39, 164, 214)}" fill="{BATA}"/>',
        f'<path d="{arc_band(PC_X, PC_Y, PR + 0.16, PR + 0.39, 216, 256)}" fill="{DAUN}"/>',
        f'<path d="{arc_band(PC_X, PC_Y, PR + 0.16, PR + 0.39, 258, 302)}" fill="{BIRU}"/>',
        # 2 Fine compass hairlines
        f'<path d="{arc_line(PC_X, PC_Y, PR + 1.24, -68, 145)}" fill="none" stroke="{BIRU_700}" stroke-width="0.025" stroke-opacity="0.34"/>',
        f'<path d="{arc_line(PC_X, PC_Y, PR + 1.66, -48, 118)}" fill="none" stroke="{BIRU}" stroke-width="0.018" stroke-opacity="0.24"/>',

        # 7. Hero Circular Portal Framing Rim & Clipped Mall+Blueprint Artwork
        f'<circle cx="{PC_X:.3f}" cy="{PC_Y:.3f}" r="{PR + 0.17:.3f}" fill="{KERTAS}"/>',
        f'<circle cx="{PC_X:.3f}" cy="{PC_Y:.3f}" r="{PR + 0.17:.3f}" fill="none" stroke="{BIRU_900}" stroke-width="0.028" stroke-opacity="0.18"/>',
        '<g clip-path="url(#portal_disc)">',
        build_portal_mall_blueprint(),
        '</g>',
        f'<circle cx="{PC_X:.3f}" cy="{PC_Y:.3f}" r="{PR:.3f}" fill="none" stroke="{KERTAS}" stroke-width="0.06"/>',
    ]

    # 8. Dotted Wayfinding Route escaping upper-right of Portal to official tilted Tujuan icon!
    p0_ang = math.radians(-53.0)
    rp_r = PR + 1.24
    p0 = (PC_X + rp_r * math.cos(p0_ang), PC_Y + rp_r * math.sin(p0_ang))
    c1, c2, p3 = (18.75, 9.10), (20.15, 8.95), (21.35, 9.45)
    s.append(
        f'<path d="M{p0[0]:.3f},{p0[1]:.3f} C{c1[0]:.3f},{c1[1]:.3f} {c2[0]:.3f},{c2[1]:.3f} {p3[0]:.3f},{p3[1]:.3f}" '
        f'fill="none" stroke="{BATA}" stroke-width="0.052" stroke-linecap="round" stroke-dasharray="0.001 0.16"/>'
    )
    # Mini "Anda di sini" origin dot on compass hairline
    s.append(
        f'<circle cx="{p0[0]:.3f}" cy="{p0[1]:.3f}" r="0.16" fill="{KERTAS}"/>'
        f'<circle cx="{p0[0]:.3f}" cy="{p0[1]:.3f}" r="0.12" fill="{BIRU}"/>'
        f'<circle cx="{p0[0]:.3f}" cy="{p0[1]:.3f}" r="0.065" fill="{KUNYIT}"/>'
        f'<circle cx="{p0[0]:.3f}" cy="{p0[1]:.3f}" r="0.028" fill="{KERTAS}"/>'
    )
    # Official tilted GSM "Tujuan" plate perched on the dotted curve (0.82 cm)
    t_val = 0.54
    q_x = (1 - t_val) ** 3 * p0[0] + 3 * (1 - t_val) ** 2 * t_val * c1[0] + 3 * (1 - t_val) * t_val ** 2 * c2[0] + t_val ** 3 * p3[0]
    q_y = (1 - t_val) ** 3 * p0[1] + 3 * (1 - t_val) ** 2 * t_val * c1[1] + 3 * (1 - t_val) * t_val ** 2 * c2[1] + t_val ** 3 * p3[1]
    s.append(tilted_icon_svg("tujuan", q_x - 0.41, q_y - 0.41, 0.82, halo_kertas=True))

    # 9. Giant Vertical Sculptural "2 0 2 6" on Left Margin (STRICTLY x = 1.05..5.45 cm -> 1.20 cm gutter before title!)
    dig_x = 1.05
    # Cap-height = ~4.35 cm (em = 5.92 cm) so digits span cleanly x = 1.05..5.40 cm with graceful vertical rhythm!
    em = 5.92
    cap_w = 0.75 * em  # ~4.44 cm
    adv_map = {"2": 0.62, "0": 0.66, "6": 0.63}
    total_glyph_h = sum(adv_map[c] * em for c in "2026")
    # Distribute remaining vertical space (1.15..19.05 = 17.90 cm) evenly across the 3 inter-digit gaps!
    gap_y = (17.90 - total_glyph_h) / 3.0
    tex_builders = [
        digit_texture_cad,
        digit_texture_facades,
        digit_texture_map_crop,
        digit_texture_skyline,
    ]
    cur_y = 1.18
    pad_y = 0.28
    for idx, ch in enumerate("2026"):
        adv = adv_map[ch] * em
        # Subtle crisp flat Kertas 200 offset silhouette (0.07 cm, zero blur)
        s.append(
            f'<text transform="translate({dig_x + 0.07:.3f} {cur_y + 0.07:.3f}) rotate(90)" x="0" y="0" '
            f'font-family="Hubot Sans, sans-serif" font-size="{em:.4f}" font-weight="900" '
            f'style="font-variation-settings:\'wght\' 900, \'wdth\' 100;" fill="{KERTAS_200}">{ch}</text>'
        )
        s.append(
            f'<clipPath id="dig_{idx}">'
            f'<text transform="translate({dig_x:.3f} {cur_y:.3f}) rotate(90)" x="0" y="0" '
            f'font-family="Hubot Sans, sans-serif" font-size="{em:.4f}" font-weight="900" '
            f'style="font-variation-settings:\'wght\' 900, \'wdth\' 100;">{ch}</text>'
            f'</clipPath>'
        )
        tx0 = dig_x - 0.22
        ty0 = cur_y - pad_y
        tw = cap_w + 0.48
        th = adv + 2.0 * pad_y
        s.append(f'<g clip-path="url(#dig_{idx})">')
        s.append(tex_builders[idx](tx0, ty0, tw, th))
        s.append("</g>")
        # Razor-clean architectural contour hairline around digit (zero blur)
        s.append(
            f'<text transform="translate({dig_x:.3f} {cur_y:.3f}) rotate(90)" x="0" y="0" '
            f'font-family="Hubot Sans, sans-serif" font-size="{em:.4f}" font-weight="900" '
            f'style="font-variation-settings:\'wght\' 900, \'wdth\' 100;" '
            f'fill="none" stroke="{BIRU_900}" stroke-width="0.025" stroke-opacity="0.22">{ch}</text>'
        )
        cur_y += adv + gap_y

    # 10. Dynamic Pop-Out Real ARAHIN Smartphone Breaking the Left Portal Rim!
    s.append(build_popout_phone_and_bridge())

    # 11. 4 Identical Circular Member Medallions on Kertas (y = 21.85 cm, d = 1.98 cm)
    for i, (mono, ring_col, _sub) in enumerate(MEDAL_SPECS):
        cx = TL + (i + 0.5) * COL_W
        cy = MEDAL_CY
        # Outer flat Kertas 200 subtle collar + solid 4-color GSM ring + crisp white inner disc
        s.append(f'<circle cx="{cx:.3f}" cy="{cy:.3f}" r="{MEDAL_R + 0.08:.3f}" fill="{KERTAS_200}"/>')
        s.append(f'<circle cx="{cx:.3f}" cy="{cy:.3f}" r="{MEDAL_R:.3f}" fill="{WHITE}"/>')
        # Subtle inner architectural geometric accent inside white disc
        s.append(f'<circle cx="{cx:.3f}" cy="{cy:.3f}" r="{MEDAL_R - 0.14:.3f}" fill="{KERTAS_50}" stroke="{KERTAS_200}" stroke-width="0.025"/>')
        # Solid flat GSM color ring
        s.append(f'<circle cx="{cx:.3f}" cy="{cy:.3f}" r="{MEDAL_R:.3f}" fill="none" stroke="{ring_col}" stroke-width="0.095"/>')
        # Bold centered Hubot Sans monogram
        s.append(
            f'<text x="{cx:.3f}" y="{cy + 0.02:.3f}" text-anchor="middle" dominant-baseline="central" '
            f'font-family="Hubot Sans, sans-serif" font-size="{17.5 * PT:.4f}" font-weight="900" '
            f'letter-spacing="{0.4 * PT:.4f}" fill="{BIRU_900}">{mono}</text>'
        )

    # 12. Bottom 4-Layer Sweeping Flat GSM Architectural Strata (y = 25.0..29.7 cm, ZERO gradients!)
    s.append(f'<path d="{smooth([(-0.5, 25.24), (4.2, 24.94), (9.0, 25.18), (13.8, 24.86), (17.8, 25.02), (21.5, 24.74)], 30.2)}" fill="{KERTAS_200}"/>')
    s.append(f'<path d="{smooth([(-0.5, 25.56), (4.5, 25.26), (9.5, 25.58), (14.2, 25.28), (18.2, 25.44), (21.5, 25.12)], 30.2)}" fill="{LANGIT}"/>')
    s.append(f'<path d="{smooth([(-0.5, 25.82), (4.6, 25.52), (9.8, 25.92), (14.8, 25.70), (21.5, 25.40)], 30.2)}" fill="{KUNYIT}"/>')
    s.append(f'<path d="{smooth([(-0.5, 25.98), (4.4, 25.68), (9.6, 26.10), (14.8, 25.90), (21.5, 25.60)], 30.2)}" fill="{BATA}"/>')
    front_biru = [(-0.5, 26.22), (3.8, 25.96), (8.2, 26.36), (12.4, 26.74), (16.4, 26.90), (21.5, 26.48)]
    s.append(f'<path d="{smooth(front_biru, 30.2)}" fill="{BIRU}"/>')
    front_deep = [(-0.5, 26.86), (3.6, 26.58), (8.0, 26.94), (12.2, 27.32), (16.6, 27.46), (21.5, 27.06)]
    s.append(f'<path d="{smooth(front_deep, 30.2)}" fill="{BIRU_900}"/>')
    # Delicate crisp Langit contour riding the front wave
    s.append(f'<path d="{smooth([(x, y + 0.24) for x, y in front_biru])}" fill="none" stroke="{LANGIT}" stroke-width="0.036" stroke-opacity="0.44"/>')

    # Subtle Flat Skyline Silhouette inside Deep Blue Strata (Langit 13% opacity — ARAHIN's signature!)
    s.append('<clipPath id="deep_strata_clip">' + f'<path d="{smooth(front_biru, 30.2)}"/>' + '</clipPath>')
    s.append('<g clip-path="url(#deep_strata_clip)" opacity="0.13">')
    sky_blds = [
        (0.20, 27.25, 0.72), (0.98, 26.68, 0.64), (1.70, 27.02, 0.80), (2.56, 26.42, 0.68),
        (3.32, 26.80, 0.76), (4.16, 26.32, 0.72), (4.96, 26.75, 0.82), (5.86, 26.52, 0.66),
        (6.60, 26.92, 0.78), (7.46, 26.58, 0.70), (8.24, 27.08, 0.84), (9.16, 26.74, 0.74),
        (9.98, 27.18, 0.80), (10.86, 26.96, 0.76), (11.70, 27.28, 0.82), (19.55, 26.82, 0.68),
        (20.30, 26.55, 0.75),
    ]
    for bx, by, bw in sky_blds:
        s.append(f'<rect x="{bx:.2f}" y="{by:.2f}" width="{bw:.2f}" height="{29.85 - by:.2f}" fill="{LANGIT}"/>')
        wy = by + 0.20
        while wy < 29.40:
            s.append(f'<rect x="{bx + 0.14:.2f}" y="{wy:.2f}" width="0.12" height="0.16" fill="{BIRU_900}"/>')
            s.append(f'<rect x="{bx + bw - 0.26:.2f}" y="{wy:.2f}" width="0.12" height="0.16" fill="{BIRU_900}"/>')
            wy += 0.34
    s.append("</g>")

    # 13. Bottom-Right Clean White Organiser Pill (ITB | HMIF ITB | Hackvidia 11.0 Crane)
    itb_im = Image.open(LOGOS_DIR / "logo-itb.png")
    hmif_im = Image.open(LOGOS_DIR / "logo-hmif-itb.png")
    crane_im = Image.open(LOGOS_DIR / "logo-hackvidia-crane.png")
    itb_h = 1.24
    itb_w = itb_h * itb_im.width / itb_im.height
    hmif_h = 1.06
    hmif_w = hmif_h * hmif_im.width / hmif_im.height
    crane_h = 1.32
    crane_w = crane_h * crane_im.width / crane_im.height

    ph = 1.80
    pad_l, pad_r, gap, div_w = 0.56, 0.54, 0.36, 0.03
    pw = pad_l + itb_w + gap + div_w + gap + hmif_w + gap + div_w + gap + crane_w + pad_r
    px0 = TR - pw
    py0 = 27.32

    s.append(
        f'<rect x="{px0:.3f}" y="{py0:.3f}" width="{pw:.3f}" height="{ph:.3f}" rx="{ph / 2.0:.3f}" '
        f'fill="{WHITE}" stroke="{KERTAS_200}" stroke-width="0.035"/>'
    )
    x_cur = px0 + pad_l
    s.append(f'<image href="{b64_file(LOGOS_DIR / "logo-itb.png")}" x="{x_cur:.3f}" y="{py0 + (ph - itb_h) / 2.0:.3f}" width="{itb_w:.3f}" height="{itb_h:.3f}"/>')
    x_cur += itb_w + gap
    s.append(f'<rect x="{x_cur:.3f}" y="{py0 + 0.42:.3f}" width="{div_w:.3f}" height="{ph - 0.84:.3f}" fill="#D5DDE6"/>')
    x_cur += div_w + gap
    s.append(f'<image href="{b64_file(LOGOS_DIR / "logo-hmif-itb.png")}" x="{x_cur:.3f}" y="{py0 + (ph - hmif_h) / 2.0:.3f}" width="{hmif_w:.3f}" height="{hmif_h:.3f}"/>')
    x_cur += hmif_w + gap
    s.append(f'<rect x="{x_cur:.3f}" y="{py0 + 0.42:.3f}" width="{div_w:.3f}" height="{ph - 0.84:.3f}" fill="#D5DDE6"/>')
    x_cur += div_w + gap
    s.append(f'<image href="{b64_file(LOGOS_DIR / "logo-hackvidia-crane.png")}" x="{x_cur:.3f}" y="{py0 + (ph - crane_h) / 2.0:.3f}" width="{crane_w:.3f}" height="{crane_h:.3f}"/>')

    s.append("</g></svg>")
    return "\n".join(s)


# =============================================================================
# 2. CRISP FLAT-BASELINE ARCHITECTURAL 3D RUNNING HEADER (21.00 x 1.90 cm @ 300 DPI)
#    Beloved 3D miniature colorful buildings standing FLUSH on a single continuous
#    straight solid horizontal baseline (y = 1.64 cm — ZERO sudden curve bump,
#    ZERO dashed line!) + angled dark-blue block + pure transparent PNG Hackvidia Crane!
# =============================================================================
HW, HH = 21.0, 1.90


def _hdr_mini_3d(x: float, base_y: float, wf: float, ws: float, h: float, dy_s: float, cf: str, cs: str, cr: str, win_col: str, roof: str = "flat") -> str:
    """Miniature crisp 3D isometric building standing solidly flat on base_y."""
    y = base_y - h
    ext = 0.25
    p = ['<g filter="url(#hmini_sh)">']
    p.append(f'<polygon points="{x:.3f},{y:.3f} {x+wf:.3f},{y:.3f} {x+wf:.3f},{base_y+ext:.3f} {x:.3f},{base_y+ext:.3f}" fill="{cf}"/>')
    p.append(f'<polygon points="{x+wf:.3f},{y:.3f} {x+wf+ws:.3f},{y-dy_s:.3f} {x+wf+ws:.3f},{base_y+ext-dy_s:.3f} {x+wf:.3f},{base_y+ext:.3f}" fill="{cs}"/>')
    if roof == "gable":
        ax, ay = x + wf * 0.5, y - 0.22
        p.append(f'<polygon points="{x:.3f},{y:.3f} {ax:.3f},{ay:.3f} {x+wf:.3f},{y:.3f}" fill="{cf}"/>')
        p.append(f'<polygon points="{ax:.3f},{ay:.3f} {ax+ws:.3f},{ay-dy_s:.3f} {x+wf+ws:.3f},{y-dy_s:.3f} {x+wf:.3f},{y:.3f}" fill="{cr}"/>')
    elif roof == "slanted":
        p.append(f'<polygon points="{x:.3f},{y:.3f} {x:.3f},{y-0.18:.3f} {x+wf:.3f},{y:.3f}" fill="{cf}"/>')
        p.append(f'<polygon points="{x:.3f},{y-0.18:.3f} {x+ws:.3f},{y-0.18-dy_s:.3f} {x+wf+ws:.3f},{y-dy_s:.3f} {x+wf:.3f},{y:.3f}" fill="{cr}"/>')
    else:
        p.append(f'<polygon points="{x:.3f},{y:.3f} {x+ws:.3f},{y-dy_s:.3f} {x+wf+ws:.3f},{y-dy_s:.3f} {x+wf:.3f},{y:.3f}" fill="{cr}"/>')
    ww = wf * 0.24
    for r in range(2):
        for c in range(2):
            wx = x + wf * 0.18 + c * (ww + wf * 0.14)
            wy = y + 0.15 + r * 0.24
            if wy + 0.14 < base_y - 0.08:
                p.append(f'<rect x="{wx:.3f}" y="{wy:.3f}" width="{ww:.3f}" height="0.14" fill="{win_col}" fill-opacity="0.88"/>')
    p.append("</g>")
    return "".join(p)


def build_header_band_svg(stage_label: str = "PRELIMINARY PROPOSAL") -> str:
    """Balanced Powerline Running Header (y = 0..1.62 cm flush baseline):
    Full-bleed right Biru segment to x=21.0cm (NO right chevron cut), generous breathing space
    around chevrons, and exact 2.54 cm symmetric left/right margins on both logos."""
    w_px, h_px = round(HW * PX), round(HH * PX)  # 2480 x 224
    stage_esc = html.escape(stage_label.upper())
    base_y = 1.62
    mid_y = base_y * 0.5  # 0.81 cm

    s = [
        svg_open(HW, HH, w_px, h_px),
        "<defs>",
        f'<clipPath id="hclip"><rect x="-0.10" y="0" width="{HW + 0.20:.2f}" height="{HH:.2f}"/></clipPath>',
        f'<clipPath id="hbldg_clip"><polygon points="7.98,0 12.66,0 13.18,{mid_y:.2f} 12.66,{base_y:.2f} 7.98,{base_y:.2f} 8.50,{mid_y:.2f}"/></clipPath>',
        '<filter id="hmini_sh" x="-25%" y="-25%" width="155%" height="155%">'
        '  <feDropShadow dx="0.04" dy="0.06" stdDeviation="0.05" flood-color="#121F3D" flood-opacity="0.22"/>'
        '</filter>',
        '<filter id="hplaque_sh" x="-15%" y="-20%" width="135%" height="150%">'
        '  <feDropShadow dx="0.03" dy="0.06" stdDeviation="0.06" flood-color="#121F3D" flood-opacity="0.18"/>'
        '</filter>',
        '<filter id="hcrane_glow" x="-25%" y="-25%" width="150%" height="150%">'
        '  <feDropShadow dx="0" dy="0.04" stdDeviation="0.06" flood-color="#060E1F" flood-opacity="0.32"/>'
        '</filter>',
        "</defs>",
        '<g clip-path="url(#hclip)">',
        f'<rect x="-0.10" y="0" width="{HW + 0.20:.2f}" height="{HH:.2f}" fill="{WHITE}"/>',

        # 1. RIGHT POWERLINE SEGMENT: Full-bleed midnight navy (#151B3C matching Cover bottom cloud) to right edge
        f'<polygon points="13.28,0 {HW+0.25:.2f},0 {HW+0.25:.2f},{base_y:.2f} 13.28,{base_y:.2f}" fill="#151B3C"/>',

        # 2. POWERLINE TRANSITION CHEVRONS (Kunyit ▶ Bata ▶ Biru, pointing RIGHT ▶)
        '<g filter="url(#hplaque_sh)">',
        f'<polygon points="12.88,0 13.30,0 13.82,{mid_y:.2f} 13.30,{base_y:.2f} 12.88,{base_y:.2f}" fill="{BATA}"/>',
        f'<polygon points="12.66,0 13.06,0 13.58,{mid_y:.2f} 13.06,{base_y:.2f} 12.66,{base_y:.2f}" fill="{KUNYIT}"/>',
        '</g>',

        # 3. CENTER POWERLINE SEGMENT (Warm Kertas ▶ chevron holding 3D miniature cityscape FLUSH on base_y = 1.62)
        '<g filter="url(#hplaque_sh)">',
        f'<polygon points="7.98,0 12.66,0 13.18,{mid_y:.2f} 12.66,{base_y:.2f} 7.98,{base_y:.2f} 8.50,{mid_y:.2f}" fill="{KERTAS}"/>',
        '</g>',
        '<g clip-path="url(#hbldg_clip)">',
        # Back-row silhouettes
        _hdr_mini_3d( 9.10, base_y, 0.48, 0.18, 1.10, 0.10, BIRU_100, LANGIT, "#FAF6EE", WHITE, "slanted"),
        _hdr_mini_3d(10.12, base_y, 0.54, 0.20, 1.32, 0.11, BIRU_900, BIRU_700, BIRU, LANGIT, "flat"),
        _hdr_mini_3d(11.34, base_y, 0.48, 0.18, 1.12, 0.10, JAMBU, JAMBU_DARK, KERTAS, WHITE, "flat"),
        # Front-row vibrant 3D miniature GSM buildings + crisp Daun tree sitting flat on base_y
        '<g filter="url(#hmini_sh)">'
        f'<circle cx="8.84" cy="{base_y - 0.44:.2f}" r="0.18" fill="#6EB454"/>'
        f'<path d="M8.84,{base_y - 0.62:.2f} A0.18,0.18 0 0,1 8.84,{base_y - 0.26:.2f} Z" fill="{DAUN}"/>'
        f'<line x1="8.84" y1="{base_y - 0.44:.2f}" x2="8.84" y2="{base_y:.2f}" stroke="{DAUN_DARK}" stroke-width="0.036"/>'
        '</g>',
        _hdr_mini_3d( 9.50, base_y, 0.56, 0.20, 1.00, 0.10, LANGIT, LANGIT_MID, KERTAS, WHITE, "slanted"),
        _hdr_mini_3d(10.56, base_y, 0.58, 0.22, 1.04, 0.10, BATA, BATA_700, "#E5673F", KUNYIT_100, "flat"),
        _hdr_mini_3d(11.68, base_y, 0.56, 0.20, 0.94, 0.09, KUNYIT, KUNYIT_700, KUNYIT_100, BIRU_900, "gable"),
        _hdr_mini_3d(12.28, base_y, 0.44, 0.17, 0.78, 0.08, BIRU, BIRU_700, LANGIT, KERTAS, "flat"),
        '</g>',

        # 4. LEFT POWERLINE SEGMENT: Soft cool paper #EEF3FA pointing RIGHT ▶ with generous space after tagline
        '<g filter="url(#hplaque_sh)">',
        f'<polygon points="-0.10,0 7.98,0 8.50,{mid_y:.2f} 7.98,{base_y:.2f} -0.10,{base_y:.2f}" fill="#EEF3FA"/>',
        '</g>',

        # SINGLE CONTINUOUS SOLID STRAIGHT HORIZONTAL BASELINE spanning full width 0..21.0 cm
        f'<rect x="0" y="{base_y:.2f}" width="{HW:.2f}" height="0.045" fill="{KERTAS_200}"/>',
        f'<rect x="0" y="{base_y - 0.015:.3f}" width="{HW:.2f}" height="0.018" fill="{BIRU}" fill-opacity="0.22"/>',

        # Left Identity Stack neatly edge-aligned (nepi at 0.95 cm matching wireframe sheet header!)
        logo_tumpuk_svg(0.95, 0.26, 1.06, dark_bg=False),
        f'<text x="2.22" y="0.78" font-family="Hubot Sans, sans-serif" font-size="{13.4 * PT:.4f}" '
        f'font-weight="900" style="font-variation-settings:\'wght\' 900, \'wdth\' 75;" letter-spacing="{0.2 * PT:.4f}">'
        f'<tspan fill="{BIRU}">ARAH</tspan><tspan fill="{BATA}">IN</tspan></text>',
        f'<text x="2.22" y="1.18" font-family="Plus Jakarta Sans, sans-serif" font-size="{6.0 * PT:.4f}" '
        f'font-weight="500" fill="{BETON}">Navigasi indoor inklusif lewat satu tautan</text>',

        # Right Stage Label & Crane Emblem neatly edge-aligned (nepi at 0.95 cm symmetric right margin!)
        f'<text x="18.60" y="{mid_y:.2f}" text-anchor="end" dominant-baseline="central" '
        f'font-family="Atkinson Hyperlegible Mono, monospace" font-size="{5.65 * PT:.4f}" '
        f'font-weight="700" letter-spacing="{0.40 * PT:.4f}" fill="{WHITE}">{stage_esc}</text>',

        # HACKVIDIA CRANE INSIDE CIRCULAR BADGE: right outer edge = 19.49 + 0.56 = 20.05 cm (exact 0.95 cm from right edge!)
        '<g filter="url(#hcrane_glow)">',
        f'<circle cx="19.49" cy="{mid_y:.2f}" r="0.56" fill="#FDFBF7" stroke="{KUNYIT}" stroke-width="0.040"/>',
        f'<image href="{b64_file(LOGOS_DIR / "logo-hackvidia-crane.png")}" x="19.06" y="{mid_y - 0.43:.2f}" width="0.86" height="0.86"/>',
        '</g>',

        "</g></svg>",
    ]
    return "\n".join(s)


# =============================================================================
# 3. 'KOTAK-KOTAK' 3D STEPPED SKYLINE FOOTER + 3D POP-OUT HOT AIR BALLOON PAGE NUMBER!
#    21.00 x 2.15 cm @ 300 DPI (alpha-transparent top 0.78 cm so the 3D low-poly hot air
#    balloon pops right OUT above the footer bar while its woven basket carries the page number!)
# =============================================================================
FW, FH = 21.0, 2.15
FOOTER_Y0 = 0.78    # Stepped skyline bar sits in y = 0.78..2.15 cm (1.37 cm height); top 0.78 cm is transparent!
FOOTER_CY = 1.48    # Optical horizontal centerline of footer bar


def bauhaus_mosaic_left(y0: float, h: float) -> str:
    """Bold Bauhaus geometric mosaic cluster (quarter-circles, circles, stripes & diagonals) on far-left footer."""
    s = h * 0.5  # 2 rows of 0.685 cm square modules
    r0, r1 = y0, y0 + s
    c0, c1, c2 = 0.0, s, 2.0 * s
    out = ['<g clip-path="url(#fbar)">']

    # Row 0 Col 0: Biru 900 square + bright white quarter-circle bottom-right + Kunyit corner wedge
    out.append(f'<rect x="{c0:.3f}" y="{r0:.3f}" width="{s:.3f}" height="{s:.3f}" fill="{BIRU_900}"/>')
    out.append(f'<path d="M {c0+s:.3f},{r0+s:.3f} L {c0:.3f},{r0+s:.3f} A {s:.3f},{s:.3f} 0 0,1 {c0+s:.3f},{r0:.3f} Z" fill="{WHITE}"/>')
    out.append(f'<circle cx="{c0+s*0.28:.3f}" cy="{r0+s*0.28:.3f}" r="{s*0.16:.3f}" fill="{KUNYIT}"/>')

    # Row 0 Col 1: Bata square + overlapping bold Kunyit circle & Biru top half-circle
    out.append(f'<rect x="{c1:.3f}" y="{r0:.3f}" width="{s:.3f}" height="{s:.3f}" fill="{BATA}"/>')
    out.append(f'<path d="M {c1:.3f},{r0:.3f} L {c1+s:.3f},{r0:.3f} A {s*0.5:.3f},{s*0.5:.3f} 0 0,1 {c1:.3f},{r0:.3f} Z" fill="{BIRU}"/>')
    out.append(f'<circle cx="{c1+s*0.52:.3f}" cy="{r0+s*0.58:.3f}" r="{s*0.34:.3f}" fill="{KUNYIT}"/>')

    # Row 0 Col 2: Full-square Kunyit tile + crisp Langit quarter-circle + Bata circle dot (complete rectangle block!)
    out.append(f'<rect x="{c2:.3f}" y="{r0:.3f}" width="{s:.3f}" height="{s:.3f}" fill="{KUNYIT}"/>')
    out.append(f'<path d="M {c2+s:.3f},{r0+s:.3f} L {c2:.3f},{r0+s:.3f} L {c2:.3f},{r0:.3f} A {s:.3f},{s:.3f} 0 0,1 {c2+s:.3f},{r0+s:.3f} Z" fill="{LANGIT}"/>')
    out.append(f'<circle cx="{c2+s*0.32:.3f}" cy="{r0+s*0.68:.3f}" r="{s*0.20:.3f}" fill="{BATA}"/>')

    # Row 1 Col 0: Crisp striped Biru-White Bauhaus square (echoing Gambar 2 striped motif)
    out.append(f'<rect x="{c0:.3f}" y="{r1:.3f}" width="{s:.3f}" height="{s:.3f}" fill="{BIRU}"/>')
    for k in range(4):
        sy = r1 + 0.08 + k * (s / 4.2)
        out.append(f'<rect x="{c0:.3f}" y="{sy:.3f}" width="{s:.3f}" height="{s*0.11:.3f}" fill="{WHITE}"/>')

    # Row 1 Col 1: Daun square + bold Kunyit quarter-circle top-left + Biru 900 triangle corner
    out.append(f'<rect x="{c1:.3f}" y="{r1:.3f}" width="{s:.3f}" height="{s:.3f}" fill="{DAUN}"/>')
    out.append(f'<path d="M {c1:.3f},{r1:.3f} L {c1+s:.3f},{r1:.3f} A {s:.3f},{s:.3f} 0 0,1 {c1:.3f},{r1+s:.3f} Z" fill="{KUNYIT}"/>')
    out.append(f'<polygon points="{c1+s:.3f},{r1:.3f} {c1+s:.3f},{r1+s:.3f} {c1:.3f},{r1+s:.3f}" fill="{BIRU_900}" fill-opacity="0.88"/>')

    # Row 1 Col 2: Full-square Biru Lorong tile + crisp Bata quarter-circle + white circle dot (squared right edge!)
    out.append(f'<rect x="{c2:.3f}" y="{r1:.3f}" width="{s:.3f}" height="{s:.3f}" fill="{BIRU}"/>')
    out.append(f'<path d="M {c2:.3f},{r1:.3f} L {c2+s:.3f},{r1:.3f} A {s:.3f},{s:.3f} 0 0,1 {c2:.3f},{r1+s:.3f} Z" fill="{BATA}"/>')
    out.append(f'<circle cx="{c2+s*0.30:.3f}" cy="{r1+s*0.32:.3f}" r="{s*0.18:.3f}" fill="{WHITE}"/>')

    out.append("</g>")
    return "\n".join(out)


# 6 Vivid Official ARAHIN GSM Low-Poly Hot Air Balloon Palettes (different color every page!)
BALLOON_PALETTES = [
    # 0 (Page 1, 7): Bata Terracotta + Kunyit Sunlit Top
    ("#F7C34E", "#E86A42", BATA,       BATA_700,   "#7A250C"),
    # 1 (Page 2, 8): Kunyit Golden Warm Ochre
    ("#FFF0B8", "#F7C854", KUNYIT,     "#CC8B10",  KUNYIT_700),
    # 2 (Page 3, 9): Langit Sky-Cyan
    ("#E0F1FF", "#7BC8EC", "#4DA6D6",  "#2E74B3",  "#1B4A7A"),
    # 3 (Page 4, 10): Daun Emerald Fresh Green
    ("#A8DF8E", "#5BB266", DAUN,       "#1C522C",  "#11381D"),
    # 4 (Page 5, L-1): Jambu Coral-Rose
    ("#FCE0E6", "#F09EAE", JAMBU,      JAMBU_DARK, "#8E3D4D"),
    # 5 (Page 6, L-2): Biru Lorong Royal Architectural Blue
    (LANGIT,    "#4876C9", BIRU,       BIRU_700,   BIRU_900),
]

# Balloon overlay SVG dimensions (cm) anchored directly into footer coordinate space [17.35..19.55, 0.00..1.35]
BALLOON_OV_X0 = 17.35
BALLOON_OV_W  = 2.20
BALLOON_OV_H  = 1.35


def build_balloon_overlay_svg(palette_idx: int) -> str:
    """Crisp alpha-transparent 3D faceted hot air balloon envelope overlay (2.20 x 1.35 cm @ 300 DPI)
    stamped onto each page via PyMuPDF so EVERY single page has a different vibrant balloon color!"""
    w_px, h_px = round(BALLOON_OV_W * PX), round(BALLOON_OV_H * PX)
    c_top, c_lit, c_mid, c_shade, c_deep = BALLOON_PALETTES[palette_idx % len(BALLOON_PALETTES)]
    cx = 18.45 - BALLOON_OV_X0  # 1.10 cm local center
    ec_y = 0.59
    sc = 0.64

    def pt(vx: float, vy: float) -> str:
        return f"{cx + vx * sc:.3f},{ec_y + vy * sc:.3f}"

    v_tl, v_tr = (-0.52, -0.82), ( 0.44, -0.86)
    v_ml, v_mr = (-0.96, -0.12), ( 0.94, -0.16)
    v_bl, v_br = (-0.54,  0.66), ( 0.48,  0.64)
    i_t,  i_l  = (-0.08, -0.44), (-0.36,  0.14)
    i_r,  i_b  = ( 0.34,  0.08), (-0.02,  0.68)

    facets = [
        ([v_tl, v_tr, i_t],  c_top),
        ([v_tl, i_t,  v_ml], c_lit),
        ([v_tr, v_mr, i_t],  c_mid),
        ([i_t,  i_r,  i_l],  c_lit),
        ([v_ml, i_t,  i_l],  c_mid),
        ([i_t,  v_mr, i_r],  c_shade),
        ([v_ml, i_l,  v_bl], c_shade),
        ([i_l,  i_r,  i_b],  c_mid),
        ([i_l,  i_b,  v_bl], c_deep),
        ([i_r,  v_mr, v_br], c_deep),
        ([i_r,  v_br, i_b],  c_shade),
    ]

    p = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w_px}" height="{h_px}" viewBox="0 0 {BALLOON_OV_W:.2f} {BALLOON_OV_H:.2f}">',
        "<defs>",
        '<filter id="fbal_sh" x="-30%" y="-25%" width="165%" height="165%">'
        '  <feDropShadow dx="0.05" dy="0.08" stdDeviation="0.07" flood-color="#060E1F" flood-opacity="0.34"/>'
        '</filter>',
        "</defs>",
        '<g filter="url(#fbal_sh)">',
        f'<rect x="{cx-0.22:.3f}" y="0.98" width="0.44" height="0.09" rx="0.03" fill="{KUNYIT}"/>',
    ]
    for verts, col in facets:
        pts_str = " ".join(pt(vx, vy) for vx, vy in verts)
        p.append(f'<polygon points="{pts_str}" fill="{col}" stroke="{col}" stroke-width="0.008" stroke-linejoin="round"/>')
    p.append(f'<polyline points="{pt(*v_tl)} {pt(*i_t)} {pt(*i_l)} {pt(*v_bl)}" fill="none" stroke="{WHITE}" stroke-width="0.022" stroke-opacity="0.40"/>')
    p.append("</g></svg>")
    return "\n".join(p)


def _footer_basket_base(cx: float = 18.45) -> str:
    """Suspension cables + woven Kertas/Kunyit balloon basket in footer-band.png (the colorful 3D balloon
    envelope itself is stamped uniquely per page via PyMuPDF from balloon-0..5.png!)."""
    bw, bh = 1.24, 0.60
    bx0, by0 = cx - bw / 2.0, 1.38
    p = ['<g filter="url(#fballoon_sh)">']
    p.append(f'<line x1="{cx-0.22:.3f}" y1="0.98" x2="{bx0+0.20:.3f}" y2="{by0+0.04:.3f}" stroke="{KERTAS}" stroke-width="0.042"/>')
    p.append(f'<line x1="{cx+0.20:.3f}" y1="0.98" x2="{bx0+bw-0.20:.3f}" y2="{by0+0.04:.3f}" stroke="{KERTAS}" stroke-width="0.042"/>')
    p.append(
        f'<path d="M {bx0:.3f},{by0+0.08:.3f} L {bx0+bw:.3f},{by0+0.08:.3f} '
        f'L {bx0+bw-0.08:.3f},{by0+bh-0.08:.3f} Q {bx0+bw-0.10:.3f},{by0+bh:.3f} {bx0+bw-0.20:.3f},{by0+bh:.3f} '
        f'L {bx0+0.20:.3f},{by0+bh:.3f} Q {bx0+0.10:.3f},{by0+bh:.3f} {bx0+0.08:.3f},{by0+bh-0.08:.3f} Z" '
        f'fill="{KERTAS}"/>'
    )
    p.append(f'<rect x="{bx0-0.04:.3f}" y="{by0:.3f}" width="{bw+0.08:.3f}" height="0.11" rx="0.045" fill="{KUNYIT}"/>')
    for wy in (by0 + 0.24, by0 + 0.36, by0 + 0.48):
        p.append(f'<line x1="{bx0+0.08:.3f}" y1="{wy:.3f}" x2="{bx0+0.22:.3f}" y2="{wy:.3f}" stroke="{KERTAS_200}" stroke-width="0.026"/>')
        p.append(f'<line x1="{bx0+bw-0.22:.3f}" y1="{wy:.3f}" x2="{bx0+bw-0.08:.3f}" y2="{wy:.3f}" stroke="{KERTAS_200}" stroke-width="0.026"/>')
    p.append("</g>")
    return "\n".join(p)


def build_footer_band_svg(team_name: str = "MBOYZ", mock_page: str | None = None) -> str:
    """Restored v3 'Kotak-Kotak' 3D Stepped Skyline Footer + 3D Pop-Out Hot Air Balloon Basket Page Number!"""
    w_px, h_px = round(FW * PX), round(FH * PX)  # 2480 x 254 (alpha transparent above y0 = 0.78!)
    y0 = FOOTER_Y0
    h = FH - y0 + 0.04
    cy = FOOTER_CY
    dy = y0 - 0.14  # +0.64 cm vertical shift from original v3 1.50cm coordinates -> exact v3 proportions!

    team_clean = team_name.strip()
    team_label = team_clean if team_clean.lower().startswith("tim ") else f"Tim {team_clean}"
    team_esc = html.escape(team_label)

    def shift_poly(pts_str: str) -> str:
        out = []
        for pair in pts_str.split():
            x_s, y_s = pair.split(",")
            out.append(f"{float(x_s):.2f},{float(y_s) + dy:.2f}")
        return " ".join(out)

    back_sky = shift_poly(
        "6.10,1.55 6.85,1.02 7.55,1.02 7.55,0.68 8.35,0.68 8.35,0.88 9.15,0.88 9.15,0.44 10.10,0.44 "
        "10.10,0.70 11.15,0.70 11.15,0.34 12.25,0.34 12.25,0.64 13.45,0.64 13.45,0.38 14.55,0.38 "
        "14.55,0.62 15.75,0.62 15.75,0.32 16.90,0.32 16.90,0.56 18.20,0.56 18.20,0.36 19.65,0.36 "
        "19.65,0.52 21.20,0.52 21.20,1.55"
    )
    mid_blue = shift_poly(
        "6.65,1.55 7.45,1.06 8.25,1.06 8.25,0.78 9.05,0.78 9.05,0.96 9.85,0.96 9.85,0.58 10.90,0.58 "
        "10.90,0.80 11.95,0.80 11.95,0.48 13.20,0.48 13.20,0.74 14.35,0.74 14.35,0.50 15.60,0.50 "
        "15.60,0.72 16.85,0.72 16.85,0.46 18.45,0.46 18.45,0.64 19.95,0.64 19.95,0.46 21.20,0.46 21.20,1.55"
    )
    deep_front = shift_poly(
        "7.55,1.55 8.55,1.10 9.65,1.10 9.65,0.76 11.10,0.76 11.10,0.64 14.40,0.64 "
        "14.40,0.56 16.70,0.56 16.70,0.48 21.20,0.48 21.20,1.55"
    )

    s = [
        svg_open(FW, FH, w_px, h_px),
        "<defs>",
        f'<clipPath id="fbar"><rect x="-0.1" y="{y0:.3f}" width="{FW + 0.2:.2f}" height="{h:.3f}"/></clipPath>',
        '<filter id="fsky_sh" x="-5%" y="-35%" width="110%" height="155%">'
        '  <feDropShadow dx="0" dy="-0.05" stdDeviation="0.06" flood-color="#121F3D" flood-opacity="0.16"/>'
        '</filter>',
        '<filter id="fballoon_sh" x="-30%" y="-20%" width="165%" height="155%">'
        '  <feDropShadow dx="0.05" dy="0.08" stdDeviation="0.07" flood-color="#060E1F" flood-opacity="0.34"/>'
        '</filter>',
        "</defs>",
        # NOTE: NO white background rect above y0! Top 0.78 cm stays 100% alpha transparent so the 3D balloon pops out cleanly!
        f'<rect x="0" y="{y0 - 0.05:.3f}" width="{FW:.2f}" height="0.05" fill="{KERTAS_200}"/>',
        f'<rect x="0" y="{y0:.3f}" width="{FW:.2f}" height="{h:.3f}" fill="{KERTAS}"/>',

        # Far-left geometric Bauhaus mosaic block (replacing stepped corridor lines + vertical ITS label)
        bauhaus_mosaic_left(y0, h),

        # Dynamic Team Name locked to 1-inch body margin (x = 2.54 cm) & centerline cy
        f'<text x="2.54" y="{cy:.3f}" dominant-baseline="central" '
        f'font-family="Plus Jakarta Sans, sans-serif" font-size="{9.5 * PT:.4f}" '
        f'font-weight="700" fill="{BIRU_900}">{team_esc}</text>',

        # 3-LAYER 'KOTAK-KOTAK' 3D PAPER-CUT STEPPED SKYLINE STRATA (clipped strictly inside y0..FH)
        '<g clip-path="url(#fbar)">',
        f'<polygon points="{back_sky}" fill="{LANGIT}" filter="url(#fsky_sh)"/>',
        '<g filter="url(#fsky_sh)">',
        f'<rect x="7.82" y="{0.72 + dy:.2f}" width="0.72" height="0.80" fill="{KUNYIT}"/>',
        f'<rect x="9.36" y="{0.54 + dy:.2f}" width="0.76" height="0.98" fill="{BATA}"/>',
        f'<rect x="11.42" y="{0.44 + dy:.2f}" width="0.78" height="1.08" fill="{KUNYIT}"/>',
        f'<rect x="13.70" y="{0.46 + dy:.2f}" width="0.74" height="1.06" fill="{DAUN}"/>',
        f'<rect x="15.96" y="{0.42 + dy:.2f}" width="0.78" height="1.10" fill="{BATA}"/>',
        f'<rect x="19.35" y="{0.48 + dy:.2f}" width="0.78" height="1.05" fill="{KUNYIT}"/>',
        '</g>',
        f'<polygon points="{mid_blue}" fill="{BIRU}" filter="url(#fsky_sh)"/>',
        # Windows belonging strictly INSIDE mid_blue facade walls (drawn BEFORE deep_front so ZERO straddling!)
        ''.join(
            f'<rect x="{wx:.2f}" y="{wy + dy:.2f}" width="0.12" height="0.11" fill="{wc}" fill-opacity="0.80"/>'
            for wx, wy, wc in [
                (8.46, 0.88, KUNYIT_100), (8.68, 0.88, KERTAS),
                (10.08, 0.63, KERTAS), (10.30, 0.63, KUNYIT), (10.52, 0.63, KERTAS),
                (12.24, 0.51, KUNYIT_100), (12.48, 0.51, KERTAS),
            ]
        ),
        f'<polygon points="{deep_front}" fill="{BIRU_900}" filter="url(#fsky_sh)"/>',
        '</g>',

        # Centered Label locked over deep Biru 900 skyline
        f'<text x="12.75" y="{cy + 0.08:.3f}" text-anchor="middle" dominant-baseline="central" '
        f'font-family="Atkinson Hyperlegible Mono, monospace" font-size="{6.2 * PT:.4f}" '
        f'font-weight="700" letter-spacing="{0.86 * PT:.4f}" fill="{WHITE}">ARAHIN · HACKVIDIA 11.0</text>',

        # Suspension cables & woven Kertas/Kunyit Basket (unique colored 3D balloon envelope stamped per page!)
        _footer_basket_base(18.45),
    ]

    if mock_page is not None:
        s.append(
            f'<text x="18.45" y="1.72" text-anchor="middle" dominant-baseline="central" '
            f'font-family="Atkinson Hyperlegible Mono, monospace" font-size="{9.0 * PT:.4f}" '
            f'font-weight="700" fill="{BIRU_900}">{html.escape(mock_page)}</text>'
        )
    s.append("</svg>")
    return "\n".join(s)


# =============================================================================
# PLAYWRIGHT CHROMIUM 300 DPI RASTERIZER
# =============================================================================
def rasterize_svgs(jobs: list[tuple[Path, Path, int, int]]) -> None:
    """Render SVG files to crisp 300 DPI PNGs via headless Playwright Chromium with verified GSM fonts."""
    with sync_playwright() as p:
        browser = p.chromium.launch()
        try:
            for svg_path, png_path, w_px, h_px in jobs:
                page = browser.new_page(
                    device_scale_factor=1,
                    viewport={"width": w_px, "height": h_px},
                )
                try:
                    page.goto(svg_path.resolve().as_uri(), wait_until="networkidle")
                    page.evaluate(
                        """async () => {
                            await document.fonts.ready;
                            await Promise.all([...document.images].map(img => img.decode?.().catch(() => {})));
                        }"""
                    )
                    page.wait_for_timeout(150)
                    page.screenshot(
                        path=str(png_path),
                        clip={"x": 0, "y": 0, "width": w_px, "height": h_px},
                        omit_background=(png_path.name == "footer-band.png" or png_path.name.startswith("balloon-")),
                    )
                finally:
                    page.close()
                # Stamp exact 300 DPI metadata into PNG header
                im = Image.open(png_path)
                im.save(png_path, "PNG", dpi=(300, 300), optimize=True)
                print(f"  [300 DPI] {png_path.name}: {im.size[0]}x{im.size[1]} px ({png_path.stat().st_size // 1024} KB)")
        finally:
            browser.close()


def build_all_bands(team_name: str = "MBOYZ", footer_only: bool = False) -> None:
    BANDS_DIR.mkdir(parents=True, exist_ok=True)
    jobs: list[tuple[Path, Path, int, int]] = []

    if not footer_only:
        from build_cover_diorama import apply_cardstock_grain, build_cover_bg_svg as build_diorama_cover_svg

        cover_svg_path = BANDS_DIR / "cover-bg.svg"
        cover_svg_path.write_text(build_diorama_cover_svg(), encoding="utf-8")
        jobs.append((cover_svg_path, BANDS_DIR / "cover-bg.png", round(W * PX), round(H * PX)))

        hdr_svg_path = BANDS_DIR / "header-band.svg"
        hdr_svg_path.write_text(build_header_band_svg("PRELIMINARY PROPOSAL"), encoding="utf-8")
        jobs.append((hdr_svg_path, BANDS_DIR / "header-band.png", round(HW * PX), round(HH * PX)))

        hdr_app_path = BANDS_DIR / "header-band-appendix.svg"
        hdr_app_path.write_text(build_header_band_svg("LAMPIRAN WIREFRAME"), encoding="utf-8")
        jobs.append((hdr_app_path, BANDS_DIR / "header-band-appendix.png", round(HW * PX), round(HH * PX)))

    ftr_svg_path = BANDS_DIR / "footer-band.svg"
    ftr_svg_path.write_text(build_footer_band_svg(team_name), encoding="utf-8")
    jobs.append((ftr_svg_path, BANDS_DIR / "footer-band.png", round(FW * PX), round(FH * PX)))
    # Render 6 unique vibrant 3D paper-cut hot air balloon overlays so EVERY page gets a different color!
    for k in range(len(BALLOON_PALETTES)):
        bsvg = BANDS_DIR / f"balloon-{k}.svg"
        bsvg.write_text(build_balloon_overlay_svg(k), encoding="utf-8")
        jobs.append((bsvg, BANDS_DIR / f"balloon-{k}.png", round(BALLOON_OV_W * PX), round(BALLOON_OV_H * PX)))
    # Record synced team name so build_deliverables.py knows when to auto-regenerate
    (BANDS_DIR / ".footer_team").write_text(team_name.strip(), encoding="utf-8")

    rasterize_svgs(jobs)
    if not footer_only:
        apply_cardstock_grain(BANDS_DIR / "cover-bg.png", strength=4.2, seed=2026)
        print("  [GRAIN]   Applied subtle 300gsm matte cotton paper texture to cover-bg.png")


def main() -> int:
    parser = argparse.ArgumentParser(description="ARAHIN 300 DPI Official GSM Band Builder")
    parser.add_argument("--team", default="MBOYZ", help="Nama tim untuk Running Footer")
    parser.add_argument("--footer-only", action="store_true", help="Hanya regenerasi footer-band.png")
    args = parser.parse_args()
    build_all_bands(team_name=args.team, footer_only=args.footer_only)
    return 0


if __name__ == "__main__":
    sys.exit(main())
