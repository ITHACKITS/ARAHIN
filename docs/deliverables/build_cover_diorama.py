#!/usr/bin/env python3
"""
ARAHIN Sculptural 4-Arc 3D Paper-Cut Cityscape Cover Generator (v2 Dense + Creative Bottom)
Inspired by minimalist concentric 3D paper-cut arc cityscapes x Official ARAHIN GSM (ARKAVVV.zip).

Upgrades:
  1. Removed upper-right diagonal arrow cleanly (pure clouds & lush skyline only).
  2. Packed ALL 4 concentric paper-cut arcs with dense, overlapping, varied 3D architectural
     structures (back-row silhouettes + front-row 3D isometric malls, towers, domes, hospital,
     campus, transit, Ferris rotunda, skybridges, awnings, spires, layered 3D trees).
  3. Redesigned the lower Team Showcase & Bottom Anchor into a bespoke ARAHIN architectural
     experience: 4 tactile 3D paper-cut wayfinding station plaques linked by a delicate spatial
     route line with official GSM tilted icons & real equalized 4:5 portraits, rising above a
     multi-layer 3D paper-cut stepped city skyline stratum with warm lit windows & organiser plaque.
"""

from __future__ import annotations

import base64
import math
from pathlib import Path

import numpy as np
from PIL import Image

DELIVERABLES_DIR = Path(__file__).resolve().parent
DOCS_DIR = DELIVERABLES_DIR.parent
ASSETS_DIR = DOCS_DIR / "assets"
FONTS_DIR = ASSETS_DIR / "fonts"
LOGOS_DIR = ASSETS_DIR / "logos"
GSM_DIR = ASSETS_DIR / "gsm"

PX = 300.0 / 2.54
PT = 2.54 / 72.0
W, H = 21.0, 29.7

# Official ARAHIN GSM Palette + crisp 3D paper light/shade folds
KERTAS        = "#F4EDE0"
KERTAS_LIT    = "#FAF6EE"
KERTAS_PURE   = "#FDFBF7"
KERTAS_200    = "#E6DAC3"
KERTAS_300    = "#CFC0A5"

BIRU          = "#22468C"
BIRU_LIT      = "#3562B8"
BIRU_700      = "#19356B"
BIRU_900      = "#121F3D"
BIRU_100      = "#DCE4F2"

BATA          = "#D2532B"
BATA_LIT      = "#E5673F"
BATA_700      = "#9E3717"

KUNYIT        = "#F0B232"
KUNYIT_LIT    = "#F7C34E"
KUNYIT_700    = "#B88110"
KUNYIT_100    = "#FBEBC4"

DAUN          = "#276B3B"
DAUN_LIT      = "#45965B"
DAUN_BRIGHT   = "#6EB454"
DAUN_DARK     = "#1A4A28"

LANGIT        = "#A9C9E8"
LANGIT_LIT    = "#C9E0F5"
LANGIT_BRIGHT = "#63B5DA"
LANGIT_DARK   = "#5B8EC2"

JAMBU         = "#E58A9B"
JAMBU_DARK    = "#BD6174"

BETON         = "#646B77"
WHITE         = "#FFFFFF"

# Concentric 4-Arc Geometry (graceful quarter-circle Wi-Fi / spatial signal sweep)
ARC_CX = 6.90
ARC_CY = 20.55
ARC_SPECS = [
    (12.35, -96.0, -9.5),    # Arc 4 (outermost top): Dense Modern Shopping Mall & CBD Skyline
    ( 8.95, -96.0, -13.0),   # Arc 3 (upper-mid): Dense Smart Campus, Hospital & Transit Hub
    ( 5.80, -96.0, -17.5),   # Arc 2 (lower-mid): Dense Grand Atrium Stadium & Panoramic Wheel
    ( 2.85, -96.0, -23.0),   # Arc 1 (innermost): Cozy Accessible Visitor Origin Plaza
]

# Shared Origami Hot-Air Balloon + Clean Typographic Cloud Layout (synced with templates/cover.html!)
TEAM_X0 = 1.65
TEAM_X1 = 19.35
TEAM_COL_W = (TEAM_X1 - TEAM_X0) / 4.0   # 4.425 cm per member column
BALLOON_BASE_CY = 22.05                  # balloons hover gracefully over layered 3D clouds
TEAM_DIR = ASSETS_DIR / "team"
# (photo, c_mid, c_lit, c_shade, c_deep, c_top, dy)
MEDAL_SPECS = [
    ("hikari.jpg", BIRU,   BIRU_LIT,   BIRU_700,   BIRU_900,   "#6391DA", -0.20),
    ("reza.jpg",   BATA,   BATA_LIT,   BATA_700,   "#7D280E",  "#F0835D", +0.24),
    ("arya.jpg",   KUNYIT, KUNYIT_LIT, KUNYIT_700, "#8A5E08",  "#FBE192", -0.16),
    ("aditya.jpg", DAUN,   DAUN_LIT,   DAUN_DARK,  "#11331C",  DAUN_BRIGHT, +0.20),
]

# Unified Warm Parchment-Gold Bridge Tones (connects Kertas #F4EDE0 smoothly to Kunyit & Biru!)
PARCHMENT_HI   = "#F7E7C4"
PARCHMENT_MID  = "#EED7A6"
PARCHMENT_DEEP = "#E2C488"


def _b64(path: Path) -> str:
    ext = path.suffix.lower().lstrip(".")
    mime = {
        "png": "image/png",
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "svg": "image/svg+xml",
        "woff2": "font/woff2",
    }.get(ext, f"application/{ext}")
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode('ascii')}"


def _poly(pts: list[tuple[float, float]]) -> str:
    return " ".join(f"{x:.3f},{y:.3f}" for x, y in pts)


def _arc_pt(r: float, deg: float) -> tuple[float, float]:
    rad = math.radians(deg)
    return ARC_CX + r * math.cos(rad), ARC_CY + r * math.sin(rad)


def _arc_y(r: float, x: float) -> float:
    dx = x - ARC_CX
    rem = max(0.0, r * r - dx * dx)
    return ARC_CY - math.sqrt(rem)


def _font_css() -> str:
    return f"""
  @font-face {{
    font-family: "Google Sans";
    src: url("{_b64(FONTS_DIR / 'google-sans-500.woff2')}") format("woff2");
    font-weight: 500;
    font-style: normal;
  }}
  @font-face {{
    font-family: "Google Sans";
    src: url("{_b64(FONTS_DIR / 'google-sans-700.woff2')}") format("woff2");
    font-weight: 700;
    font-style: normal;
  }}"""


def _logo_tumpuk_light(x: float, y: float, size: float) -> str:
    """Official pure-flat light-background Logo Tumpuk (ZERO shadow, ZERO gradient, ZERO outline)."""
    raw = (GSM_DIR / "logo-tumpuk-light.svg").read_text(encoding="utf-8")
    inner = raw.split(">", 1)[1].rsplit("</svg>", 1)[0]
    return f'<svg x="{x:.3f}" y="{y:.3f}" width="{size:.3f}" height="{size:.3f}" viewBox="0 0 120 120" fill="none">{inner}</svg>'


def _gsm_icon(fname: str, x: float, y: float, size: float) -> str:
    raw = (GSM_DIR / "icons" / fname).read_text(encoding="utf-8")
    inner = raw.split(">", 1)[1].rsplit("</svg>", 1)[0]
    return f'<svg x="{x:.3f}" y="{y:.3f}" width="{size:.3f}" height="{size:.3f}" viewBox="0 0 120 120" fill="none">{inner}</svg>'


# =============================================================================
# MINIATURE TRUE 3D ISOMETRIC BUILDING & SCULPTURE PRIMITIVES
# =============================================================================
def mini_bldg_3d(
    x: float,
    base_y: float,
    wf: float,
    ws: float,
    h: float,
    dy_s: float,
    c_front: str,
    c_side: str,
    c_roof: str = KERTAS_LIT,
    win_cols: int = 3,
    win_rows: int = 4,
    win_col: str = KERTAS_LIT,
    roof_style: str = "flat",
    roof_h: float = 0.36,
    awning_col: str | None = None,
    shadow: bool = True,
    extra: str = "",
) -> str:
    y = base_y - h
    slope = dy_s / ws if ws > 0.01 else 0.0
    filt = ' filter="url(#mini_shadow)"' if shadow else ""
    p = [f"<g{filt}>"]

    ext = 1.05
    p.append(f'<polygon points="{_poly([(x, y), (x+wf, y), (x+wf, base_y+ext), (x, base_y+ext)])}" fill="{c_front}"/>')
    p.append(
        f'<polygon points="{_poly([(x+wf, y), (x+wf+ws, y-dy_s), (x+wf+ws, base_y+ext-dy_s), (x+wf, base_y+ext)])}" fill="{c_side}"/>'
    )
    p.append(f'<line x1="{x+wf:.3f}" y1="{y:.3f}" x2="{x+wf:.3f}" y2="{base_y+ext:.3f}" stroke="{WHITE}" stroke-width="0.020" stroke-opacity="0.28"/>')

    if roof_style == "gable":
        af = (x + wf * 0.5, y - roof_h)
        ab = (x + wf * 0.5 + ws, y - roof_h - dy_s)
        p.append(f'<polygon points="{_poly([(x, y), af, (x+wf, y)])}" fill="{c_front}"/>')
        p.append(f'<polygon points="{_poly([af, ab, (x+wf+ws+0.04, y-dy_s), (x+wf+0.04, y)])}" fill="{c_roof}"/>')
        p.append(f'<polyline points="{x-0.04:.3f},{y+0.02:.3f} {af[0]:.3f},{af[1]:.3f} {x+wf+0.04:.3f},{y+0.02:.3f}" fill="none" stroke="{BIRU_900}" stroke-width="0.042"/>')
    elif roof_style == "slanted":
        t0 = (x, y - roof_h)
        t1 = (x + wf, y)
        t2 = (x + wf + ws, y - dy_s)
        t3 = (x + ws, y - roof_h - dy_s)
        p.append(f'<polygon points="{_poly([(x, y), t0, t1])}" fill="{c_front}"/>')
        p.append(f'<polygon points="{_poly([t0, t3, t2, t1])}" fill="{c_roof}"/>')
    elif roof_style == "slanted_r":
        # Upward-right slanted roof: draw recessed roof plane FIRST, then front gable and right side wall on top
        t0 = (x, y)
        t1 = (x + wf, y - roof_h)
        t2 = (x + wf + ws, y - roof_h - dy_s)
        t3 = (x + ws, y - dy_s)
        p.append(f'<polygon points="{_poly([t0, t3, t2, t1])}" fill="{c_roof}"/>')
        p.append(f'<polygon points="{_poly([(x, y), t1, (x+wf, y)])}" fill="{c_front}"/>')
        p.append(f'<polygon points="{_poly([(x+wf, y), t1, t2, (x+wf+ws, y-dy_s)])}" fill="{c_side}"/>')
    elif roof_style == "arched":
        # Smooth 3D barrel-vault roof: draw extruded vaulted shell FIRST, then clean front semicircular face ON TOP
        r_a = wf * 0.5
        p.append(
            f'<path d="M{x:.3f},{y:.3f} A{r_a:.3f},{roof_h:.3f} 0 0,1 {x+wf*0.5:.3f},{y-roof_h:.3f} '
            f'L{x+wf*0.5+ws:.3f},{y-roof_h-dy_s:.3f} '
            f'A{r_a:.3f},{roof_h:.3f} 0 0,1 {x+wf+ws:.3f},{y-dy_s:.3f} '
            f'L{x+wf:.3f},{y:.3f} Z" fill="{c_roof}"/>'
        )
        p.append(f'<path d="M{x:.3f},{y:.3f} A{r_a:.3f},{roof_h:.3f} 0 0,1 {x+wf:.3f},{y:.3f} Z" fill="{c_front}"/>')
    elif roof_style == "stepped":
        p.append(f'<polygon points="{_poly([(x, y), (x+ws, y-dy_s), (x+wf+ws, y-dy_s), (x+wf, y)])}" fill="{c_roof}"/>')
        pw = wf * 0.58
        px0 = x + wf * 0.21
        ph = roof_h
        p.append(f'<rect x="{px0:.3f}" y="{y-ph:.3f}" width="{pw:.3f}" height="{ph:.3f}" fill="{c_front}"/>')
        p.append(f'<polygon points="{_poly([(px0+pw, y-ph), (px0+pw+ws*0.6, y-ph-dy_s*0.6), (px0+pw+ws*0.6, y-dy_s*0.6), (px0+pw, y)])}" fill="{c_side}"/>')
        p.append(f'<polygon points="{_poly([(px0, y-ph), (px0+ws*0.6, y-ph-dy_s*0.6), (px0+pw+ws*0.6, y-ph-dy_s*0.6), (px0+pw, y-ph)])}" fill="{c_roof}"/>')
    elif roof_style == "sawtooth":
        # Solid full-depth roof base + right-to-left full-depth sawtooth bays (zero gaps or overlapping teeth!)
        p.append(f'<polygon points="{_poly([(x, y), (x+ws, y-dy_s), (x+wf+ws, y-dy_s), (x+wf, y)])}" fill="{c_side}"/>')
        n_s = 3
        sw = wf / n_s
        for k in reversed(range(n_s)):
            sx = x + k * sw
            peak_x = sx + sw * 0.42
            p.append(
                f'<polygon points="{_poly([(peak_x, y-roof_h), (peak_x+ws, y-roof_h-dy_s), (sx+sw+ws, y-dy_s), (sx+sw, y)])}" '
                f'fill="{c_side}"/>'
            )
            p.append(
                f'<polygon points="{_poly([(sx, y), (peak_x, y-roof_h), (sx+sw, y)])}" '
                f'fill="{c_roof}"/>'
            )
    else:
        p.append(f'<polygon points="{_poly([(x, y), (x+ws, y-dy_s), (x+wf+ws, y-dy_s), (x+wf, y)])}" fill="{c_roof}"/>')

    if win_cols > 0 and win_rows > 0:
        px = wf * 0.13
        py_t = 0.18
        av_w = wf - 2 * px
        av_h = max(0.30, h - py_t - 0.18)
        gx = av_w * 0.15
        gy = av_h * 0.17
        ww = (av_w - gx * (win_cols - 1)) / win_cols
        wh = (av_h - gy * (win_rows - 1)) / win_rows
        for r in range(win_rows):
            for c in range(win_cols):
                wx = x + px + c * (ww + gx)
                wy = y + py_t + r * (wh + gy)
                p.append(f'<rect x="{wx:.3f}" y="{wy:.3f}" width="{ww:.3f}" height="{wh:.3f}" fill="{win_col}" fill-opacity="0.88"/>')

    if awning_col:
        ay = y + h * 0.58
        p.append(f'<polygon points="{_poly([(x-0.04, ay), (x+wf+0.04, ay), (x+wf+0.08, ay+0.15), (x-0.08, ay+0.15)])}" fill="{awning_col}"/>')

    if ws >= 0.30 and win_rows > 0:
        s_cols = 2 if ws >= 0.52 else 1
        sp = ws * 0.18
        s_av = ws - 2 * sp
        s_g = s_av * 0.18
        s_ww = (s_av - s_g * (s_cols - 1)) / s_cols
        py_t = 0.18
        av_h = max(0.30, h - py_t - 0.18)
        gy = av_h * 0.17
        s_wh = (av_h - gy * (win_rows - 1)) / win_rows
        for r in range(win_rows):
            for c in range(s_cols):
                dx = sp + c * (s_ww + s_g)
                sx = x + wf + dx
                sy = y + py_t + r * (s_wh + gy) - slope * dx
                dy_w = slope * s_ww
                pts = [(sx, sy), (sx + s_ww, sy - dy_w), (sx + s_ww, sy + s_wh - dy_w), (sx, sy + s_wh)]
                p.append(f'<polygon points="{_poly(pts)}" fill="{win_col}" fill-opacity="0.56"/>')

    if extra:
        p.append(extra)
    p.append("</g>")
    return "\n".join(p)


def mini_tree_3d(cx: float, base_y: float, r: float, h_trunk: float = 0.34, col_l: str = DAUN_BRIGHT, col_r: str = DAUN) -> str:
    cy = base_y - h_trunk - r * 0.72
    return (
        f'<g filter="url(#mini_shadow)">'
        f'<line x1="{cx:.3f}" y1="{cy:.3f}" x2="{cx:.3f}" y2="{base_y+0.55:.3f}" stroke="{DAUN_DARK}" stroke-width="0.060"/>'
        f'<path d="M{cx:.3f},{cy-r*1.12:.3f} A{r:.3f},{r*1.12:.3f} 0 0,0 {cx:.3f},{cy+r*1.12:.3f} Z" fill="{col_l}"/>'
        f'<path d="M{cx:.3f},{cy-r*1.12:.3f} A{r:.3f},{r*1.12:.3f} 0 0,1 {cx:.3f},{cy+r*1.12:.3f} Z" fill="{col_r}"/>'
        f'</g>'
    )


def mini_lattice_tower(cx: float, base_y: float, h: float, w_base: float, col: str = BIRU_700) -> str:
    top_y = base_y - h
    p = ['<g filter="url(#mini_shadow)">']
    p.append(f'<line x1="{cx-w_base*0.5:.3f}" y1="{base_y+0.5:.3f}" x2="{cx:.3f}" y2="{top_y:.3f}" stroke="{col}" stroke-width="0.048"/>')
    p.append(f'<line x1="{cx+w_base*0.5:.3f}" y1="{base_y+0.5:.3f}" x2="{cx:.3f}" y2="{top_y:.3f}" stroke="{col}" stroke-width="0.048"/>')
    p.append(f'<line x1="{cx:.3f}" y1="{top_y:.3f}" x2="{cx:.3f}" y2="{top_y-0.38:.3f}" stroke="{BATA}" stroke-width="0.040"/>')
    for k in range(1, 5):
        t = k / 5.0
        ly = top_y + h * t
        lw = w_base * 0.5 * t
        p.append(f'<line x1="{cx-lw:.3f}" y1="{ly:.3f}" x2="{cx+lw:.3f}" y2="{ly:.3f}" stroke="{col}" stroke-width="0.032"/>')
    p.append("</g>")
    return "\n".join(p)


def mini_cloud(x: float, y: float, sc: float = 1.0) -> str:
    return (
        f'<g transform="translate({x:.3f} {y:.3f}) scale({sc:.3f})" filter="url(#cloud_lift)">'
        f'<path d="M0,0.34 C0.05,0.12 0.28,0.06 0.44,0.16 C0.56,-0.02 0.88,-0.02 0.98,0.16 '
        f'C1.14,0.12 1.32,0.20 1.34,0.34 Z" fill="{WHITE}"/>'
        f'</g>'
    )


def mini_carousel_3d(cx: float, base_y: float, w: float = 1.44, h: float = 1.38) -> str:
    """Miniature 3D Merry-Go-Round (Komidi Putar Kuda-Kudaan) with striped carnival canopy & leaping horses."""
    p = ['<g filter="url(#mini_shadow)">']
    hw = w * 0.5
    # Stepped circular carousel plinth anchored into arc ribbon
    p.append(f'<rect x="{cx-hw:.3f}" y="{base_y-0.16:.3f}" width="{w:.3f}" height="0.54" rx="0.06" fill="{BIRU}"/>')
    p.append(f'<rect x="{cx-hw*0.92:.3f}" y="{base_y-0.24:.3f}" width="{w*0.92:.3f}" height="0.12" rx="0.04" fill="{KUNYIT}"/>')
    # Central ornate brass pole & inner mirror column
    p.append(f'<rect x="{cx-0.10:.3f}" y="{base_y-h+0.38:.3f}" width="0.20" height="{h-0.54:.3f}" fill="{KUNYIT_100}"/>')
    p.append(f'<rect x="{cx-0.025:.3f}" y="{base_y-h-0.22:.3f}" width="0.05" height="{h+0.02:.3f}" fill="{KUNYIT_700}"/>')
    # Top flag pennant
    p.append(f'<polygon points="{_poly([(cx+0.01, base_y-h-0.22), (cx+0.26, base_y-h-0.14), (cx+0.01, base_y-h-0.06)])}" fill="{BATA}"/>')

    # 3 Jumping Miniature Carousel Horses (kuda-kudaan) on thin brass poles!
    horse_specs = [
        (cx - hw * 0.62, base_y - 0.44, KERTAS_PURE, BATA),
        (cx,             base_y - 0.54, KUNYIT_LIT,  BIRU),
        (cx + hw * 0.62, base_y - 0.42, JAMBU,       KERTAS_PURE),
    ]
    for hx, hy, hcol, saddle in horse_specs:
        p.append(f'<line x1="{hx:.3f}" y1="{base_y-0.24:.3f}" x2="{hx:.3f}" y2="{base_y-h+0.44:.3f}" stroke="{KUNYIT_700}" stroke-width="0.024"/>')
        # Charming stylized horse silhouette (barrel torso + arched neck + head + tail + leaping legs)
        horse_pts = [
            (hx - 0.16, hy + 0.04), (hx - 0.22, hy - 0.02), (hx - 0.14, hy - 0.05),
            (hx + 0.06, hy - 0.06), (hx + 0.12, hy - 0.18), (hx + 0.20, hy - 0.14),
            (hx + 0.15, hy - 0.05), (hx + 0.12, hy + 0.04), (hx + 0.18, hy + 0.12),
            (hx + 0.08, hy + 0.06), (hx - 0.08, hy + 0.06), (hx - 0.14, hy + 0.13),
        ]
        p.append(f'<polygon points="{_poly(horse_pts)}" fill="{hcol}" stroke="{BIRU_900}" stroke-width="0.012" stroke-linejoin="round"/>')
        p.append(f'<rect x="{hx-0.05:.3f}" y="{hy-0.06:.3f}" width="0.09" height="0.05" rx="0.015" fill="{saddle}"/>')

    # Striped Conical Carousel Roof Canopy (Bata + Kertas Pure + Kunyit radial facets)
    cy_rim = base_y - h + 0.46
    cy_tip = base_y - h
    stripes = 6
    roof_cols = [BATA, KERTAS_PURE, KUNYIT, BATA, KERTAS_PURE, BATA_700]
    for k in range(stripes):
        x_a = (cx - hw * 1.06) + (w * 1.06) * (k / stripes)
        x_b = (cx - hw * 1.06) + (w * 1.06) * ((k + 1) / stripes)
        p.append(f'<polygon points="{_poly([(cx, cy_tip), (x_a, cy_rim), (x_b, cy_rim)])}" fill="{roof_cols[k]}"/>')
        # Scalloped valance bead at rim
        p.append(f'<circle cx="{(x_a+x_b)*0.5:.3f}" cy="{cy_rim+0.02:.3f}" r="0.08" fill="{KUNYIT if k%2==0 else BATA}"/>')
    p.append(f'<circle cx="{cx:.3f}" cy="{cy_tip:.3f}" r="0.055" fill="{KUNYIT}"/>')
    p.append("</g>")
    return "\n".join(p)


def mini_swing_ride_3d(cx: float, base_y: float, h: float = 1.88) -> str:
    """Miniature 3D Wave Swinger / Kursi Terbang carnival ride tower with flying swings."""
    p = ['<g filter="url(#mini_shadow)">']
    # Base plinth + tapered striped column
    p.append(f'<rect x="{cx-0.36:.3f}" y="{base_y-0.14:.3f}" width="0.72" height="0.52" rx="0.05" fill="{BIRU_900}"/>')
    p.append(f'<polygon points="{_poly([(cx-0.20, base_y-0.12), (cx-0.10, base_y-h+0.26), (cx+0.10, base_y-h+0.26), (cx+0.20, base_y-0.12)])}" fill="{KERTAS_PURE}"/>')
    p.append(f'<polygon points="{_poly([(cx-0.16, base_y-0.48), (cx-0.13, base_y-0.84), (cx+0.13, base_y-0.84), (cx+0.16, base_y-0.48)])}" fill="{BATA}"/>')
    p.append(f'<polygon points="{_poly([(cx-0.12, base_y-1.14), (cx-0.10, base_y-1.42), (cx+0.10, base_y-1.42), (cx+0.12, base_y-1.14)])}" fill="{KUNYIT}"/>')

    # Angled rotating top crown & compact hanging flying swings clear of adjacent buildings!
    top_y = base_y - h
    rim_l = (cx - 0.54, top_y + 0.28)
    rim_r = (cx + 0.54, top_y + 0.22)
    apex  = (cx + 0.01, top_y)
    swings = [
        (cx - 0.48, top_y + 0.27, cx - 0.58, top_y + 0.88, BATA),
        (cx - 0.18, top_y + 0.26, cx - 0.22, top_y + 0.90, BIRU),
        (cx + 0.18, top_y + 0.24, cx + 0.24, top_y + 0.88, KUNYIT),
        (cx + 0.48, top_y + 0.22, cx + 0.60, top_y + 0.84, DAUN_BRIGHT),
    ]
    for sx0, sy0, sx1, sy1, scol in swings:
        p.append(f'<line x1="{sx0:.3f}" y1="{sy0:.3f}" x2="{sx1:.3f}" y2="{sy1:.3f}" stroke="{BIRU_900}" stroke-width="0.020" stroke-opacity="0.72"/>')
        p.append(f'<rect x="{sx1-0.06:.3f}" y="{sy1:.3f}" width="0.12" height="0.08" rx="0.02" fill="{scol}"/>')
    # Tilted canopy cone
    p.append(f'<polygon points="{_poly([apex, rim_l, (cx, top_y+0.26)])}" fill="{KUNYIT_LIT}"/>')
    p.append(f'<polygon points="{_poly([apex, (cx, top_y+0.26), rim_r])}" fill="{BATA}"/>')
    p.append(f'<line x1="{rim_l[0]:.3f}" y1="{rim_l[1]:.3f}" x2="{rim_r[0]:.3f}" y2="{rim_r[1]:.3f}" stroke="{KERTAS_PURE}" stroke-width="0.055"/>')
    p.append(f'<circle cx="{apex[0]:.3f}" cy="{apex[1]:.3f}" r="0.055" fill="{BIRU_900}"/>')
    p.append("</g>")
    return "\n".join(p)


def mini_carnival_tent_3d(cx: float, base_y: float, w: float = 1.12, h: float = 1.04, c1: str = BATA, c2: str = KERTAS_PURE) -> str:
    """Striped Carnival Pavilion Tent with draped entrance & pennant flag."""
    p = ['<g filter="url(#mini_shadow)">']
    hw = w * 0.5
    body_top = base_y - h * 0.54
    p.append(f'<rect x="{cx-hw:.3f}" y="{body_top:.3f}" width="{w:.3f}" height="{h*0.54+0.36:.3f}" fill="{c2}"/>')
    # Alternating tent body stripes & arched dark entrance
    for s in (0, 2, 4):
        sx = cx - hw + w * (s / 5.0)
        p.append(f'<rect x="{sx:.3f}" y="{body_top:.3f}" width="{w/5.0:.3f}" height="{h*0.54+0.36:.3f}" fill="{c1}" fill-opacity="0.88"/>')
    p.append(f'<path d="M{cx-0.16:.3f},{base_y+0.20:.3f} L{cx-0.16:.3f},{body_top+0.22:.3f} A0.16,0.16 0 0,1 {cx+0.16:.3f},{body_top+0.22:.3f} L{cx+0.16:.3f},{base_y+0.20:.3f} Z" fill="{BIRU_900}"/>')
    # Conical tent roof stripes + flag
    tip_y = base_y - h
    p.append(f'<line x1="{cx:.3f}" y1="{tip_y:.3f}" x2="{cx:.3f}" y2="{tip_y-0.28:.3f}" stroke="{BIRU_900}" stroke-width="0.028"/>')
    p.append(f'<polygon points="{_poly([(cx, tip_y-0.28), (cx+0.24, tip_y-0.20), (cx, tip_y-0.12)])}" fill="{KUNYIT}"/>')
    for k in range(5):
        xa = (cx - hw * 1.06) + (w * 1.06) * (k / 5.0)
        xb = (cx - hw * 1.06) + (w * 1.06) * ((k + 1) / 5.0)
        col = c1 if k % 2 == 0 else c2
        p.append(f'<polygon points="{_poly([(cx, tip_y), (xa, body_top+0.02), (xb, body_top+0.02)])}" fill="{col}"/>')
    p.append("</g>")
    return "\n".join(p)


def mini_roller_coaster_3d(r: float) -> str:
    """Thrilling Looping 3D Roller Coaster sweeping along Arc 4 with support lattice & 3-car coaster train."""
    p = ['<g filter="url(#mini_shadow)">']
    # Build curved coaster spline hugging Arc 4 from x=13.55 to x=17.45 with a steep climb, 360-loop, and airtime hill!
    lx, ly = 15.35, _arc_y(r, 15.35) - 1.24
    lr = 0.72
    track_d = (
        f"M 13.45,{_arc_y(r, 13.45)-0.42:.3f} "
        f"C 13.95,{_arc_y(r, 13.95)-1.45:.3f} 14.35,{_arc_y(r, 14.35)-1.50:.3f} 14.78,{ly+lr*0.86:.3f} "
        f"C {lx-lr*0.18:.3f},{ly+lr*1.06:.3f} {lx+lr:.3f},{ly+lr*0.65:.3f} {lx+lr:.3f},{ly:.3f} "
        f"A {lr:.3f},{lr:.3f} 0 1,0 {lx-lr:.3f},{ly:.3f} "
        f"C {lx-lr:.3f},{ly+lr*0.82:.3f} {lx+lr*0.15:.3f},{ly+lr*1.04:.3f} 16.08,{_arc_y(r, 16.08)-0.66:.3f} "
        f"C 16.45,{_arc_y(r, 16.45)-1.18:.3f} 16.85,{_arc_y(r, 16.85)-1.15:.3f} 17.45,{_arc_y(r, 17.45)-0.36:.3f}"
    )

    # Support steel trestle struts anchored down into Arc 4 curve
    strut_pts = [
        (13.65, _arc_y(r, 13.65) - 0.78),
        (14.08, _arc_y(r, 14.08) - 1.38),
        (14.55, _arc_y(r, 14.55) - 1.18),
        (lx - 0.42, ly + lr * 0.80),
        (lx + 0.42, ly + lr * 0.80),
        (16.12, _arc_y(r, 16.12) - 0.68),
        (16.58, _arc_y(r, 16.58) - 1.10),
        (17.12, _arc_y(r, 17.12) - 0.80),
    ]
    for sx, sy in strut_pts:
        by = _arc_y(r, sx) + 0.45
        p.append(f'<line x1="{sx:.3f}" y1="{sy:.3f}" x2="{sx-0.08:.3f}" y2="{by:.3f}" stroke="{BIRU_700}" stroke-width="0.042"/>')
        p.append(f'<line x1="{sx:.3f}" y1="{sy:.3f}" x2="{sx+0.08:.3f}" y2="{by:.3f}" stroke="{BIRU_700}" stroke-width="0.032"/>')
        p.append(f'<line x1="{sx-0.05:.3f}" y1="{(sy+by)*0.5:.3f}" x2="{sx+0.05:.3f}" y2="{(sy+by)*0.5:.3f}" stroke="{LANGIT_DARK}" stroke-width="0.025"/>')

    # Main bright Bata steel coaster rail + crisp cream highlight rail
    p.append(f'<path d="{track_d}" fill="none" stroke="{BATA}" stroke-width="0.115" stroke-linecap="round"/>')
    p.append(f'<path d="{track_d}" fill="none" stroke="{KERTAS_PURE}" stroke-width="0.036" stroke-dasharray="0.08 0.08" stroke-linecap="round"/>')

    # Cute 3-car Coaster Train zooming right near the top of the loop & climb!
    cars = [
        (lx - 0.24, ly - lr + 0.01, -14.0, KUNYIT),
        (lx + 0.02, ly - lr - 0.02,   2.0, BIRU),
        (lx + 0.28, ly - lr + 0.04,  18.0, BATA),
    ]
    for cx_c, cy_c, rot_c, col_c in cars:
        p.append(
            f'<g transform="translate({cx_c:.3f} {cy_c:.3f}) rotate({rot_c:.1f})">'
            f'<rect x="-0.12" y="-0.11" width="0.24" height="0.14" rx="0.04" fill="{col_c}" stroke="{BIRU_900}" stroke-width="0.018"/>'
            f'<circle cx="-0.05" cy="-0.14" r="0.04" fill="{KERTAS_PURE}"/>'
            f'<circle cx="0.05"  cy="-0.14" r="0.04" fill="{KERTAS_PURE}"/>'
            f'</g>'
        )
    p.append("</g>")
    return "\n".join(p)


# =============================================================================
# LOW-POLY 3D PAPER-CUT HOT AIR BALLOONS (GAMBAR 1) & GEOMETRIC ORIGAMI BIRDS (GAMBAR 2)
# =============================================================================
def paper_balloon_3d(
    cx: float,
    cy: float,
    sc: float,
    c_top: str,
    c_lit: str,
    c_mid: str,
    c_shade: str,
    c_deep: str,
    rot: float = 0.0,
) -> str:
    """Crisp low-poly faceted 3D origami hot air balloon with suspension cords & ribbed white paper basket
    (inspired directly by Gambar 1 'UP and AWAY' in official ARAHIN GSM colors!)."""
    # Normalized ~1.9 cm wide x 2.6 cm tall faceted polyhedron centered at (0, 0)
    # Outer hexagonal-icosahedron silhouette vertices
    v_tl = (-0.52, -0.82)
    v_tr = ( 0.44, -0.86)
    v_ml = (-0.96, -0.12)
    v_mr = ( 0.94, -0.16)
    v_bl = (-0.54,  0.66)
    v_br = ( 0.48,  0.64)
    # Inner 3D ridge vertices creating authentic origami light/shade facets!
    i_t  = (-0.08, -0.44)
    i_l  = (-0.36,  0.14)
    i_r  = ( 0.34,  0.08)
    i_b  = (-0.02,  0.68)

    facets = [
        # (points, color)
        ([v_tl, v_tr, i_t],          c_top),
        ([v_tl, i_t,  v_ml],         c_lit),
        ([v_tr, v_mr, i_t],          c_mid),
        ([i_t,  i_r,  i_l],          c_lit),
        ([v_ml, i_t,  i_l],          c_mid),
        ([i_t,  v_mr, i_r],          c_shade),
        ([v_ml, i_l,  v_bl],         c_shade),
        ([i_l,  i_r,  i_b],          c_mid),
        ([i_l,  i_b,  v_bl],         c_deep),
        ([i_r,  v_mr, v_br],         c_deep),
        ([i_r,  v_br, i_b],          c_shade),
    ]

    p = [f'<g transform="translate({cx:.3f} {cy:.3f}) rotate({rot:.1f}) scale({sc:.3f})" filter="url(#balloon_sh)">']
    # Crisp fine white suspension lines connecting balloon base to ribbed paper basket
    p.append(f'<line x1="-0.22" y1="0.62" x2="-0.16" y2="1.18" stroke="{KERTAS_300}" stroke-width="0.036"/>')
    p.append(f'<line x1="0.18"  y1="0.62" x2="0.14"  y2="1.18" stroke="{KERTAS_300}" stroke-width="0.036"/>')
    # Ribbed white origami paper basket (Gambar 1 signature white stacked-coil basket!)
    p.append(f'<rect x="-0.27" y="1.16" width="0.52" height="0.44" rx="0.06" fill="{KERTAS_PURE}" stroke="{KERTAS_200}" stroke-width="0.024"/>')
    for ry in (1.26, 1.36, 1.46):
        p.append(f'<line x1="-0.26" y1="{ry:.2f}" x2="0.24" y2="{ry:.2f}" stroke="{KERTAS_300}" stroke-width="0.022"/>')
    # Faceted 3D polyhedron envelope
    for pts, col in facets:
        p.append(f'<polygon points="{_poly(pts)}" fill="{col}" stroke="{col}" stroke-width="0.008" stroke-linejoin="round"/>')
    # Delicate paper fold highlights along front lit ridges
    p.append(f'<polyline points="{_poly([v_tl, i_t, i_l, v_bl])}" fill="none" stroke="{WHITE}" stroke-width="0.020" stroke-opacity="0.32"/>')
    p.append(f'<line x1="{i_t[0]:.3f}" y1="{i_t[1]:.3f}" x2="{i_r[0]:.3f}" y2="{i_r[1]:.3f}" stroke="{WHITE}" stroke-width="0.018" stroke-opacity="0.28"/>')
    p.append("</g>")
    return "\n".join(p)


def origami_bird_3d(
    cx: float,
    cy: float,
    sc: float,
    c_main: str,
    c_wing: str,
    c_shade: str,
    c_accent: str,
    flip: bool = False,
    rot: float = 0.0,
) -> str:
    """Geometric faceted origami soaring bird (inspired directly by Gambar 2 'Wunder Faire' IDEO!)."""
    sx = -sc if flip else sc
    p = [f'<g transform="translate({cx:.3f} {cy:.3f}) rotate({rot:.1f}) scale({sx:.3f} {sc:.3f})" filter="url(#bird_sh)">']
    # Back lifted origami wing
    p.append(f'<polygon points="-0.28,-0.08 -0.96,-0.92 0.16,-0.34" fill="{c_wing}" fill-opacity="0.92"/>')
    # Pointed tail facet
    p.append(f'<polygon points="-0.42,0.14 -0.98,0.58 -0.62,0.70 -0.18,0.30" fill="{c_shade}"/>')
    # Core folded body prism
    p.append(f'<polygon points="-0.44,0.14 0.16,-0.34 0.62,0.06 -0.16,0.34" fill="{c_main}"/>')
    # Front translucent sweeping wing overlap (Wunder Faire multiply-style geometric depth!)
    p.append(f'<polygon points="-0.14,0.02 0.34,-0.84 0.72,-0.16 0.18,0.22" fill="{c_accent}" fill-opacity="0.88"/>')
    # Folded head & sharp beak
    p.append(f'<polygon points="0.46,-0.10 0.84,-0.14 1.06,0.06 0.56,0.14" fill="{c_shade}"/>')
    # Tiny crisp geometric accent shard floating beside wing (signature Gambar 2 touch!)
    p.append(f'<polygon points="-0.92,0.06 -1.16,-0.08 -1.04,0.20" fill="{c_accent}" fill-opacity="0.82"/>')
    p.append("</g>")
    return "\n".join(p)


def build_sky_balloons_and_birds() -> str:
    """Fills the open sky areas naturally with 3 faceted 3D paper-cut hot air balloons (Gambar 1)
    & 4 soaring geometric origami birds (Gambar 2) in strictly harmonized ARAHIN GSM colors!"""
    return "\n".join([
        # --- UPPER-RIGHT HERO CLUSTER (fills the main empty corner gracefully!) ---
        # Hero Bata faceted 3D paper balloon floating high upper-right
        paper_balloon_3d(
            18.05, 4.45, sc=0.92, rot=-3.0,
            c_top="#F0835D", c_lit=BATA_LIT, c_mid=BATA, c_shade=BATA_700, c_deep="#7D280E",
        ),
        # Warm Kunyit faceted 3D paper balloon drifting slightly lower-left of Bata balloon
        paper_balloon_3d(
            15.48, 6.28, sc=0.72, rot=4.0,
            c_top=KUNYIT_100, c_lit=KUNYIT_LIT, c_mid=KUNYIT, c_shade="#D49214", c_deep=KUNYIT_700,
        ),
        # Fresh Langit/Biru faceted 3D paper balloon gliding along the right flank above Arc 4/3
        paper_balloon_3d(
            19.15, 8.65, sc=0.62, rot=-4.5,
            c_top=LANGIT_LIT, c_lit=LANGIT_BRIGHT, c_mid=LANGIT_DARK, c_shade=BIRU, c_deep=BIRU_700,
        ),

        # --- SOARING GEOMETRIC ORIGAMI BIRDS (Gambar 2 Wunder Faire style, echoing Hackvidia Crane!) ---
        # Bird 1: Bold Biru & Langit origami bird soaring high in the open sky beside ARAHIN (clear of subtitle!)
        origami_bird_3d(
            14.85, 2.85, sc=0.78, rot=-14.0,
            c_main=BIRU, c_wing=LANGIT_BRIGHT, c_shade=BIRU_900, c_accent=LANGIT,
        ),
        # Bird 2: Vibrant Bata & Jambu origami bird gliding cleanly in the mid-right sky beside Arc 4
        origami_bird_3d(
            18.42, 12.15, sc=0.68, rot=-8.0, flip=True,
            c_main=BATA, c_wing=JAMBU, c_shade=BATA_700, c_accent=KUNYIT,
        ),
        # Bird 3: Warm Kunyit & Bata origami bird drifting cleanly in the open lower-right sky pocket
        origami_bird_3d(
            16.85, 17.65, sc=0.64, rot=-16.0,
            c_main=KUNYIT, c_wing=KUNYIT_LIT, c_shade=BATA, c_accent=BATA_LIT,
        ),
        # Bird 4: Delicate Daun & Langit tiny origami bird balancing upper-left sky above Arc 3/4
        origami_bird_3d(
            5.62, 7.05, sc=0.52, rot=-12.0,
            c_main=DAUN, c_wing=DAUN_BRIGHT, c_shade=DAUN_DARK, c_accent=LANGIT,
        ),
    ])


def _outer_arc_clip_path(r: float, a0: float, a1: float) -> str:
    x_s, y_s = _arc_pt(r, a0)
    x_e, y_e = _arc_pt(r, a1)
    x_s_out, y_s_out = _arc_pt(r + 6.5, a0 - 6.0)
    x_e_out, y_e_out = _arc_pt(r + 6.5, a1 + 6.0)
    return (
        f"M {x_s_out:.3f},{y_s_out:.3f} "
        f"L {x_s:.3f},{y_s:.3f} "
        f"A {r:.3f},{r:.3f} 0 0,1 {x_e:.3f},{y_e:.3f} "
        f"L {x_e_out:.3f},{y_e_out:.3f} "
        f"A {r+6.5:.3f},{r+6.5:.3f} 0 0,0 {x_s_out:.3f},{y_s_out:.3f} Z"
    )


def _slit_crescent_path(r: float, a0: float, a1: float, depth: float = 0.36) -> str:
    xs, ys = _arc_pt(r, a0)
    xe, ye = _arc_pt(r, a1)
    r_out = r + depth * 1.15
    return (
        f"M {xs:.3f},{ys:.3f} "
        f"A {r_out:.3f},{r_out:.3f} 0 0,1 {xe:.3f},{ye:.3f} "
        f"A {r:.3f},{r:.3f} 0 0,0 {xs:.3f},{ys:.3f} Z"
    )


def _paper_lip_shadow_arc(r: float, a0: float, a1: float) -> str:
    xs, ys = _arc_pt(r, a0)
    xe, ye = _arc_pt(r, a1)
    r_sh = r - 0.18
    xs2, ys2 = _arc_pt(r_sh, a0 + 1.5)
    xe2, ye2 = _arc_pt(r_sh, a1 - 1.5)
    return (
        f'<path d="M {xs:.3f},{ys:.3f} A {r:.3f},{r:.3f} 0 0,1 {xe:.3f},{ye:.3f}" '
        f'fill="none" stroke="{WHITE}" stroke-width="0.065" stroke-opacity="0.88"/>'
        f'<path d="M {xs2:.3f},{ys2:.3f} A {r_sh:.3f},{r_sh:.3f} 0 0,1 {xe2:.3f},{ye2:.3f}" '
        f'fill="none" stroke="{BIRU_900}" stroke-width="0.22" stroke-opacity="0.08" filter="url(#lip_blur)"/>'
    )


# =============================================================================
# 4 DENSE, OVERLAPPING, VARIED 3D ARCHITECTURAL ARC WORLDS (NO ARROW!)
# =============================================================================
def build_arc4_mall_towers() -> str:
    r, a0, a1 = ARC_SPECS[0]
    p = ['<g clip-path="url(#clip_arc_0)">']
    p.append(f'<path d="{_slit_crescent_path(r, a0, a1, 0.44)}" fill="{BIRU_900}"/>')

    p.append(mini_bldg_3d(
        7.55, _arc_y(r, 8.05) + 0.12, wf=0.92, ws=0.34, h=1.82, dy_s=0.18,
        c_front=BIRU_100, c_side=LANGIT, c_roof=KERTAS_PURE,
        win_cols=3, win_rows=5, win_col=WHITE, roof_style="slanted_r", roof_h=0.28, shadow=False,
    ))
    x_sp = 9.95
    y_sp = _arc_y(r, x_sp + 0.55) + 0.18
    p.append('<g filter="url(#mini_shadow)">')
    p.append(f'<polygon points="{_poly([(x_sp, y_sp+0.8), (x_sp+0.34, y_sp-2.92), (x_sp+1.30, y_sp-2.92), (x_sp+0.96, y_sp+0.8)])}" fill="{KERTAS_PURE}"/>')
    p.append(f'<polygon points="{_poly([(x_sp+0.96, y_sp+0.8), (x_sp+1.30, y_sp-2.92), (x_sp+1.68, y_sp-2.66), (x_sp+1.38, y_sp+0.8)])}" fill="{BIRU_100}"/>')
    # Subtle glass fins strictly aligned inside slanted front and side walls
    for col_dx in (0.22, 0.46, 0.70):
        p.append(
            f'<line x1="{x_sp+0.34+col_dx:.3f}" y1="{y_sp-2.66:.3f}" '
            f'x2="{x_sp+0.12+col_dx:.3f}" y2="{y_sp-0.24:.3f}" '
            f'stroke="{BIRU_100}" stroke-width="0.065" stroke-opacity="0.72"/>'
        )
    for k in range(1, 10):
        t = k / 11.0
        lx1 = (x_sp + 1.30) + t * ((x_sp + 0.96) - (x_sp + 1.30))
        ly1 = (y_sp - 2.92) + t * ((y_sp + 0.8) - (y_sp - 2.92))
        lx2 = (x_sp + 1.68) + t * ((x_sp + 1.38) - (x_sp + 1.68))
        ly2 = (y_sp - 2.66) + t * ((y_sp + 0.8) - (y_sp - 2.66))
        p.append(f'<line x1="{lx1+0.04:.3f}" y1="{ly1:.3f}" x2="{lx2-0.04:.3f}" y2="{ly2:.3f}" stroke="{LANGIT_DARK}" stroke-width="0.026" stroke-opacity="0.72"/>')
    p.append("</g>")
    p.append(mini_bldg_3d(
        11.20, _arc_y(r, 11.75) + 0.24, wf=1.22, ws=0.46, h=2.62, dy_s=0.22,
        c_front=BIRU_900, c_side=BIRU_700, c_roof=BIRU,
        win_cols=4, win_rows=8, win_col=LANGIT, roof_style="stepped", roof_h=0.28,
    ))
    p.append(mini_bldg_3d(
        12.78, _arc_y(r, 13.15) + 0.25, wf=0.88, ws=0.34, h=2.22, dy_s=0.18,
        c_front=JAMBU, c_side=JAMBU_DARK, c_roof=KERTAS_LIT,
        win_cols=3, win_rows=6, win_col=KERTAS_PURE, roof_style="slanted", roof_h=0.30,
    ))
    p.append(mini_bldg_3d(
        14.15, _arc_y(r, 14.65) + 0.30, wf=1.02, ws=0.38, h=1.96, dy_s=0.18,
        c_front=LANGIT, c_side=LANGIT_DARK, c_roof=BIRU_100,
        win_cols=3, win_rows=5, win_col=WHITE, roof_style="stepped", roof_h=0.24,
    ))
    p.append(mini_lattice_tower(16.82, _arc_y(r, 16.82) + 0.38, 2.35, 0.44, BATA_700))
    p.append(mini_bldg_3d(
        15.62, _arc_y(r, 16.05) + 0.38, wf=0.92, ws=0.36, h=1.88, dy_s=0.18,
        c_front=BIRU_700, c_side=BIRU_900, c_roof=LANGIT,
        win_cols=3, win_rows=5, win_col=KUNYIT_100, roof_style="slanted_r", roof_h=0.26,
    ))

    p.append(mini_tree_3d(6.28, _arc_y(r, 6.28) + 0.08, 0.28, 0.42, DAUN_BRIGHT, DAUN))
    p.append(mini_tree_3d(6.78, _arc_y(r, 6.78) + 0.12, 0.22, 0.28, DAUN_LIT, DAUN_DARK))
    y_van = _arc_y(r, 7.38)
    p.append(
        f'<g filter="url(#mini_shadow)">'
        f'<rect x="7.02" y="{y_van-0.44:.3f}" width="0.98" height="0.46" rx="0.16" fill="{BATA}"/>'
        f'<rect x="7.18" y="{y_van-0.36:.3f}" width="0.46" height="0.18" rx="0.05" fill="{KERTAS_LIT}"/>'
        f'</g>'
    )
    p.append(mini_bldg_3d(
        8.08, _arc_y(r, 8.65) + 0.18, wf=1.28, ws=0.44, h=1.42, dy_s=0.20,
        c_front=LANGIT_BRIGHT, c_side=LANGIT_DARK, c_roof=LANGIT_LIT,
        win_cols=5, win_rows=3, win_col=KERTAS_PURE, roof_style="slanted", roof_h=0.34,
    ))
    p.append(mini_bldg_3d(
        9.42, _arc_y(r, 9.85) + 0.20, wf=0.92, ws=0.34, h=1.08, dy_s=0.16,
        c_front=KUNYIT, c_side=KUNYIT_700, c_roof=KUNYIT_LIT,
        win_cols=3, win_rows=2, win_col=BIRU_900, roof_style="gable", roof_h=0.28, awning_col=BATA,
    ))
    p.append(mini_tree_3d(10.82, _arc_y(r, 10.82) + 0.16, 0.26, 0.42, DAUN_LIT, DAUN_DARK))
    p.append(mini_bldg_3d(
        11.68, _arc_y(r, 12.25) + 0.28, wf=1.26, ws=0.46, h=1.68, dy_s=0.20,
        c_front=BATA, c_side=BATA_700, c_roof=BATA_LIT,
        win_cols=4, win_rows=3, win_col=KUNYIT_100, roof_style="flat", awning_col=KERTAS_PURE,
    ))
    p.append(mini_bldg_3d(
        13.10, _arc_y(r, 13.62) + 0.32, wf=1.14, ws=0.42, h=1.40, dy_s=0.18,
        c_front=BIRU, c_side=BIRU_700, c_roof=LANGIT,
        win_cols=4, win_rows=3, win_col=LANGIT_LIT, roof_style="arched", roof_h=0.44,
    ))
    p.append(mini_cloud(14.15, 7.82, 0.72))
    p.append(mini_tree_3d(14.32, _arc_y(r, 14.32) + 0.26, 0.24, 0.38, DAUN_BRIGHT, DAUN))
    p.append(mini_bldg_3d(
        14.48, _arc_y(r, 15.05) + 0.36, wf=1.22, ws=0.44, h=1.42, dy_s=0.18,
        c_front=KUNYIT, c_side=KUNYIT_700, c_roof=DAUN_LIT,
        win_cols=4, win_rows=3, win_col=KERTAS_PURE, roof_style="sawtooth", roof_h=0.28,
    ))
    p.append(mini_bldg_3d(
        15.88, _arc_y(r, 16.38) + 0.42, wf=1.08, ws=0.38, h=1.34, dy_s=0.18,
        c_front=JAMBU, c_side=JAMBU_DARK, c_roof=KERTAS_LIT,
        win_cols=3, win_rows=3, win_col=BIRU_900, roof_style="arched", roof_h=0.32, awning_col=BIRU,
    ))
    p.append(mini_bldg_3d(
        17.10, _arc_y(r, 17.50) + 0.45, wf=0.92, ws=0.34, h=1.18, dy_s=0.16,
        c_front=KERTAS_PURE, c_side=KERTAS_200, c_roof=BIRU,
        win_cols=3, win_rows=2, win_col=BIRU_900, roof_style="gable", roof_h=0.36,
    ))
    p.append(mini_bldg_3d(
        17.98, _arc_y(r, 18.30) + 0.50, wf=0.78, ws=0.28, h=1.02, dy_s=0.14,
        c_front=BATA, c_side=BATA_700, c_roof=KUNYIT,
        win_cols=2, win_rows=2, win_col=KUNYIT_100, roof_style="slanted", roof_h=0.24,
    ))
    p.append(mini_tree_3d(18.78, _arc_y(r, 18.78) + 0.36, 0.28, 0.38, DAUN_BRIGHT, DAUN))
    p.append(mini_tree_3d(17.02, _arc_y(r, 17.02) + 0.26, 0.20, 0.28, DAUN_LIT, DAUN_DARK))
    p.append("</g>")

    p.append(mini_cloud(6.05, 6.08, 0.58))
    p.append(mini_cloud(14.85, 9.28, 0.72))
    p.append(mini_cloud(16.95, 10.62, 0.52))
    return "\n".join(p)


def build_arc3_hospital_campus() -> str:
    r, a0, a1 = ARC_SPECS[1]
    p = ['<g clip-path="url(#clip_arc_1)">']
    p.append(f'<path d="{_slit_crescent_path(r, a0, a1, 0.38)}" fill="{BIRU_900}"/>')

    p.append(mini_bldg_3d(
        7.05, _arc_y(r, 7.45) + 0.16, wf=0.88, ws=0.34, h=1.72, dy_s=0.16,
        c_front=BIRU_100, c_side=LANGIT, c_roof=KERTAS_PURE,
        win_cols=3, win_rows=4, win_col=BIRU, roof_style="stepped", roof_h=0.22, shadow=False,
    ))
    for tx, th in [(8.42, 1.38), (8.92, 1.20), (9.38, 1.30)]:
        ty = _arc_y(r, tx) + 0.14
        p.append(f'<line x1="{tx:.3f}" y1="{ty:.3f}" x2="{tx:.3f}" y2="{ty-th:.3f}" stroke="{BETON}" stroke-width="0.036"/>')
        for a_b in (30, 150, 270):
            bx = tx + 0.32 * math.cos(math.radians(a_b))
            by = (ty - th) + 0.32 * math.sin(math.radians(a_b))
            p.append(f'<line x1="{tx:.3f}" y1="{ty-th:.3f}" x2="{bx:.3f}" y2="{by:.3f}" stroke="{BIRU_700}" stroke-width="0.034"/>')
    p.append(mini_bldg_3d(
        12.48, _arc_y(r, 12.88) + 0.32, wf=0.88, ws=0.34, h=1.76, dy_s=0.16,
        c_front=KUNYIT, c_side=KUNYIT_700, c_roof=KUNYIT_LIT,
        win_cols=3, win_rows=4, win_col=KERTAS_PURE, roof_style="slanted_r", roof_h=0.20,
    ))

    x_h = 5.95
    y_h = _arc_y(r, x_h + 0.50) + 0.16
    cross_svg = (
        f'<rect x="{x_h+0.42:.3f}" y="{y_h-1.08:.3f}" width="0.28" height="0.10" fill="{BATA}"/>'
        f'<rect x="{x_h+0.51:.3f}" y="{y_h-1.17:.3f}" width="0.10" height="0.28" fill="{BATA}"/>'
    )
    p.append(mini_bldg_3d(
        x_h, y_h, wf=1.12, ws=0.38, h=1.22, dy_s=0.18,
        c_front=KERTAS_PURE, c_side=KERTAS_200, c_roof=BIRU,
        win_cols=3, win_rows=2, win_col=KUNYIT, roof_style="gable", roof_h=0.34, extra=cross_svg,
    ))
    p.append(mini_tree_3d(7.52, _arc_y(r, 7.52) + 0.14, 0.24, 0.36, DAUN_BRIGHT, DAUN))
    x_tr = 7.92
    y_tr = _arc_y(r, x_tr + 0.5) + 0.14
    p.append(
        f'<g filter="url(#mini_shadow)">'
        f'<rect x="{x_tr:.3f}" y="{y_tr-0.50:.3f}" width="1.12" height="0.52" rx="0.06" fill="{BATA}"/>'
        f'<rect x="{x_tr+1.12:.3f}" y="{y_tr-0.42:.3f}" width="0.30" height="0.44" rx="0.05" fill="{BATA_700}"/>'
        f'<rect x="{x_tr+1.17:.3f}" y="{y_tr-0.34:.3f}" width="0.16" height="0.15" fill="{KERTAS_LIT}"/>'
        f'</g>'
    )
    p.append(mini_bldg_3d(
        9.45, _arc_y(r, 9.85) + 0.22, wf=0.82, ws=0.30, h=1.06, dy_s=0.14,
        c_front=JAMBU, c_side=JAMBU_DARK, c_roof=KERTAS_LIT,
        win_cols=2, win_rows=2, win_col=BIRU_900, roof_style="arched", roof_h=0.26,
    ))
    x_au = 10.22
    y_au = _arc_y(r, x_au + 0.60) + 0.26
    p.append(mini_bldg_3d(
        x_au, y_au, wf=1.32, ws=0.44, h=1.22, dy_s=0.18,
        c_front=LANGIT_BRIGHT, c_side=LANGIT_DARK, c_roof=KERTAS_LIT,
        win_cols=4, win_rows=2, win_col=BIRU_900, roof_style="flat",
        extra=f'<path d="M{x_au+0.20:.3f},{y_au-1.22:.3f} A0.46,0.42 0 0,1 {x_au+1.12:.3f},{y_au-1.22:.3f} Z" fill="{BATA}"/>',
    ))
    p.append(mini_swing_ride_3d(12.22, _arc_y(r, 12.22) + 0.24, h=1.84))
    p.append(mini_carnival_tent_3d(13.84, _arc_y(r, 13.84) + 0.34, w=1.08, h=1.06, c1=BATA, c2=KERTAS_PURE))
    p.append(mini_bldg_3d(
        14.42, _arc_y(r, 14.78) + 0.44, wf=0.78, ws=0.30, h=1.08, dy_s=0.15,
        c_front=BIRU, c_side=BIRU_700, c_roof=KUNYIT,
        win_cols=2, win_rows=3, win_col=LANGIT_LIT, roof_style="sawtooth", roof_h=0.22,
    ))
    p.append(mini_tree_3d(15.05, _arc_y(r, 15.05) + 0.38, 0.26, 0.34, DAUN_BRIGHT, DAUN))
    p.append("</g>")

    p.append(mini_cloud(6.85, 10.62, 0.56))
    p.append(mini_cloud(15.72, 14.18, 0.54))
    return "\n".join(p)


def build_arc2_atrium_rotunda() -> str:
    r, a0, a1 = ARC_SPECS[2]
    p = ['<g clip-path="url(#clip_arc_2)">']
    p.append(f'<path d="{_slit_crescent_path(r, a0, a1, 0.34)}" fill="{BIRU_900}"/>')

    p.append(mini_bldg_3d(
        7.95, _arc_y(r, 8.35) + 0.20, wf=0.86, ws=0.32, h=1.58, dy_s=0.15,
        c_front=BIRU_100, c_side=LANGIT, c_roof=KERTAS_PURE,
        win_cols=3, win_rows=4, win_col=BIRU, roof_style="stepped", roof_h=0.22, shadow=False,
    ))
    p.append(mini_bldg_3d(
        9.45, _arc_y(r, 9.85) + 0.26, wf=0.84, ws=0.32, h=1.42, dy_s=0.16,
        c_front=JAMBU, c_side=JAMBU_DARK, c_roof=KERTAS_LIT,
        win_cols=2, win_rows=3, win_col=KERTAS_PURE, roof_style="gable", roof_h=0.28,
    ))

    p.append(mini_tree_3d(6.50, _arc_y(r, 6.50) + 0.14, 0.20, 0.30, DAUN_BRIGHT, DAUN))
    x_st = 6.62
    y_st = _arc_y(r, x_st + 1.05) + 0.22
    masts = (
        f'<line x1="{x_st+0.30:.3f}" y1="{y_st-1.20:.3f}" x2="{x_st+0.20:.3f}" y2="{y_st-1.64:.3f}" stroke="{BIRU_700}" stroke-width="0.042" stroke-linecap="round"/>'
        f'<rect x="{x_st+0.11:.3f}" y="{y_st-1.70:.3f}" width="0.20" height="0.08" rx="0.03" fill="{KUNYIT}" stroke="{BIRU_700}" stroke-width="0.018"/>'
        f'<line x1="{x_st+1.76:.3f}" y1="{y_st-1.20:.3f}" x2="{x_st+1.86:.3f}" y2="{y_st-1.64:.3f}" stroke="{BIRU_700}" stroke-width="0.042" stroke-linecap="round"/>'
        f'<rect x="{x_st+1.75:.3f}" y="{y_st-1.70:.3f}" width="0.20" height="0.08" rx="0.03" fill="{KUNYIT}" stroke="{BIRU_700}" stroke-width="0.018"/>'
    )
    p.append(mini_bldg_3d(
        x_st, y_st, wf=2.06, ws=0.44, h=1.18, dy_s=0.16,
        c_front=LANGIT_BRIGHT, c_side=LANGIT_DARK, c_roof=KERTAS_LIT,
        win_cols=6, win_rows=2, win_col=KERTAS_PURE, roof_style="arched", roof_h=0.28, extra=masts,
    ))
    p.append(mini_carousel_3d(9.05, _arc_y(r, 9.05) + 0.28, w=1.52, h=1.44))
    wcx = 10.82
    wcy = _arc_y(r, wcx) - 0.14
    wr = 1.06
    p.append('<g filter="url(#mini_shadow)">')
    for k in range(14):
        ang = math.radians(k * (360.0 / 14.0))
        p.append(
            f'<line x1="{wcx:.3f}" y1="{wcy:.3f}" x2="{wcx+wr*math.cos(ang):.3f}" y2="{wcy+wr*math.sin(ang):.3f}" '
            f'stroke="{BIRU}" stroke-width="0.032"/>'
        )
    p.append(f'<circle cx="{wcx:.3f}" cy="{wcy:.3f}" r="{wr:.3f}" fill="none" stroke="{BIRU}" stroke-width="0.065"/>')
    p.append(f'<circle cx="{wcx:.3f}" cy="{wcy:.3f}" r="{wr*0.62:.3f}" fill="none" stroke="{LANGIT_DARK}" stroke-width="0.032"/>')
    for k in range(10):
        ang = math.radians(-110 + k * 24.0)
        gx = wcx + (wr + 0.10) * math.cos(ang)
        gy = wcy + (wr + 0.10) * math.sin(ang)
        p.append(f'<rect x="{gx-0.11:.3f}" y="{gy-0.10:.3f}" width="0.22" height="0.20" rx="0.04" fill="{BATA}"/>')
    p.append("</g>")
    p.append(mini_tree_3d(10.12, _arc_y(r, 10.12) + 0.26, 0.22, 0.28, DAUN_LIT, DAUN_DARK))
    p.append("</g>")

    p.append(mini_cloud(11.78, 13.98, 0.46))
    return "\n".join(p)


def build_arc1_origin_pavilion() -> str:
    r, a0, a1 = ARC_SPECS[3]
    p = ['<g clip-path="url(#clip_arc_3)">']
    p.append(f'<path d="{_slit_crescent_path(r, a0, a1, 0.28)}" fill="{BIRU_900}"/>')

    p.append(mini_bldg_3d(
        7.35, _arc_y(r, 7.65) + 0.20, wf=0.72, ws=0.26, h=1.08, dy_s=0.12,
        c_front=LANGIT, c_side=LANGIT_DARK, c_roof=KERTAS_PURE,
        win_cols=2, win_rows=2, win_col=WHITE, roof_style="flat", shadow=False,
    ))
    p.append(mini_bldg_3d(
        6.55, _arc_y(r, 6.95) + 0.20, wf=0.88, ws=0.32, h=0.92, dy_s=0.14,
        c_front=KERTAS_PURE, c_side=KERTAS_200, c_roof=BIRU,
        win_cols=2, win_rows=2, win_col=KUNYIT, roof_style="gable", roof_h=0.28,
    ))
    p.append(mini_carnival_tent_3d(7.85, _arc_y(r, 7.85) + 0.24, w=0.86, h=0.82, c1=KUNYIT, c2=KERTAS_PURE))
    p.append(mini_bldg_3d(
        8.22, _arc_y(r, 8.50) + 0.28, wf=0.72, ws=0.26, h=0.78, dy_s=0.12,
        c_front=BATA, c_side=BATA_700, c_roof=BATA_LIT,
        win_cols=2, win_rows=1, win_col=KERTAS_LIT, roof_style="gable", roof_h=0.24,
    ))
    p.append(mini_tree_3d(7.42, _arc_y(r, 7.42) + 0.20, 0.20, 0.36, DAUN_BRIGHT, DAUN))
    p.append(mini_tree_3d(9.05, _arc_y(r, 9.05) + 0.30, 0.20, 0.24, DAUN_LIT, DAUN_DARK))
    p.append("</g>")

    p.append(mini_cloud(6.48, 16.45, 0.50))
    p.append(f'<circle cx="7.92" cy="16.32" r="0.14" fill="{KUNYIT}" filter="url(#cloud_lift)"/>')
    return "\n".join(p)


# =============================================================================
# SCULPTURAL PAPER-CUT VERTICAL '2 0 2 6' COLUMN ON LEFT MARGIN
# =============================================================================
def build_papercut_2026_column() -> str:
    """Compact high-contrast 2 0 2 6 column finishing cleanly above the layered paper cloud bank!"""
    digits = [
        ("2", 10.05, BIRU,   "L4"),
        ("0", 12.70, BATA,   "L3"),
        ("2", 15.35, KUNYIT, "L2"),
        ("6", 18.00, DAUN,   "L1"),
    ]
    x_center = 2.82
    p = [f'<line x1="4.70" y1="8.15" x2="4.70" y2="18.55" stroke="{KERTAS_300}" stroke-width="0.028"/>']

    for ch, y_base, fill_col, fl_lbl in digits:
        p.append(
            f'<g filter="url(#digit_depth)">'
            f'<text x="{x_center+0.07:.3f}" y="{y_base+0.08:.3f}" text-anchor="middle" '
            f'font-family="Google Sans" font-size="{67 * PT:.4f}" font-weight="700" fill="{BIRU_900}" fill-opacity="0.16">{ch}</text>'
            f'<text x="{x_center:.3f}" y="{y_base:.3f}" text-anchor="middle" '
            f'font-family="Google Sans" font-size="{67 * PT:.4f}" font-weight="700" fill="{fill_col}">{ch}</text>'
            f'<text x="{x_center-0.025:.3f}" y="{y_base-0.025:.3f}" text-anchor="middle" '
            f'font-family="Google Sans" font-size="{67 * PT:.4f}" font-weight="700" fill="none" stroke="{WHITE}" stroke-width="0.024" stroke-opacity="0.55">{ch}</text>'
            f'</g>'
        )
        tick_y = y_base - 0.84
        p.append(f'<line x1="4.44" y1="{tick_y:.3f}" x2="4.90" y2="{tick_y:.3f}" stroke="{fill_col}" stroke-width="0.045"/>')
        p.append(
            f'<text x="4.54" y="{tick_y-0.12:.3f}" text-anchor="end" font-family="Google Sans" '
            f'font-size="{5.2*PT:.4f}" font-weight="700" fill="{BETON}">{fl_lbl}</text>'
        )
    return "\n".join(p)


# =============================================================================
# STAGGERED ASYMMETRIC 3D PAPER-CUT LAYERED CLOUD BANK (EXACT media_1796496522682_3afbcdb3.jpg!)
# Replaces ugly vertical building silhouettes & horizontal parallel bands with ONE unified,
# breathtaking multi-layer scalloped 3D paper-cut cloud universe flowing all the way to y=29.7cm!
# =============================================================================
def _cloud_cluster(circles: list[tuple[float, float, float]], bottom_y: float = 30.0) -> str:
    """Single sculpted asymmetric diagonal 3D paper-cut cloud cluster (large varied radii,
    ordered cleanly left-to-right so fill polygons never self-intersect)."""
    ordered = sorted(circles, key=lambda c: c[0])
    pts = [
        (ordered[0][0] - ordered[0][2] * 0.55, bottom_y),
        (ordered[0][0] - ordered[0][2] * 0.55, ordered[0][1]),
    ]
    pts.extend((cx, cy) for cx, cy, _ in ordered)
    pts.extend([
        (ordered[-1][0] + ordered[-1][2] * 0.55, ordered[-1][1]),
        (ordered[-1][0] + ordered[-1][2] * 0.55, bottom_y),
    ])
    out = [f'<polygon points="{_poly(pts)}"/>']
    for cx, cy, r in ordered:
        out.append(f'<circle cx="{cx:.3f}" cy="{cy:.3f}" r="{r:.3f}"/>')
    return "".join(out)


def build_creative_team_stations() -> str:
    """TRUE gallery-grade multi-layered 3D paper-cut cloud sculpture (EXACT media_1796496522682_3afbcdb3.jpg
    spirit!): generous, billowing, overlapping diagonal clouds in graduated sky-blue -> pale-blue ->
    warm Kertas-Pure cascading freely RIGHT ACROSS & BEHIND the 4 circular team portraits (no forced flat
    white strip!), with deep tactile 3D paper shadows between EVERY layer and high contrast for all text!"""
    p = []

    # 1. Right Far-Back Deep Steel-Blue: dramatic giant-small-big-tiny asymmetric ridge
    p.append(
        f'<g fill="#5788C2" filter="url(#cloud_bank_sh)">'
        f'{_cloud_cluster([(21.4, 19.35, 2.35), (18.9, 19.65, 1.35), (17.5, 20.55, 2.25), (15.3, 21.15, 0.95), (14.2, 22.05, 1.60), (12.6, 23.10, 0.88)])}'
        f'</g>'
    )
    # 2. Left Mid-Back Steel-Blue: tucks beside left edge, dips cleanly below Tim, swells asymmetrically behind 01/02
    p.append(
        f'<g fill="#6191C9" filter="url(#cloud_bank_sh)">'
        f'{_cloud_cluster([(-0.6, 21.15, 1.40), (0.5, 22.45, 0.92), (2.4, 23.25, 1.55), (4.6, 22.80, 1.15), (6.8, 22.90, 2.15), (9.1, 23.85, 0.92), (10.3, 24.45, 1.35)])}'
        f'</g>'
    )

    # 3. Right-Center Mid-Blue: starts lower on right, expands into wide belly + small valley knuckles
    p.append(
        f'<g fill="#7AA7DA" filter="url(#cloud_bank_sh)">'
        f'{_cloud_cluster([(21.5, 21.15, 2.10), (19.3, 21.65, 1.45), (17.2, 22.45, 2.65), (14.3, 23.15, 1.05), (12.9, 23.90, 1.45), (11.4, 24.85, 0.85)])}'
        f'</g>'
    )
    # 4. Independent Central Valley Pop-Up Clump: distinct middle cloud island between 02 and 03
    p.append(
        f'<g fill="#6D9CD3" filter="url(#cloud_bank_sh)">'
        f'{_cloud_cluster([(8.2, 24.65, 1.15), (9.5, 23.55, 1.55), (11.1, 23.15, 1.25), (12.2, 23.80, 0.95), (13.3, 24.60, 1.20)])}'
        f'</g>'
    )

    # 5. Left Mid Sky-Blue: low left edge exploding into giant dome behind 01, then small tight steps
    p.append(
        f'<g fill="#90B9E4" filter="url(#cloud_bank_sh)">'
        f'{_cloud_cluster([(-0.5, 23.20, 1.55), (1.3, 23.35, 1.10), (3.5, 23.10, 2.55), (6.2, 24.05, 1.00), (7.6, 24.45, 1.55), (9.4, 25.35, 1.05)])}'
        f'</g>'
    )
    # 6. Right Pale-Blue Billowing Shelf: dramatic large-tiny-large contrast behind 03 and 04
    p.append(
        f'<g fill="#BBD6F2" filter="url(#cloud_bank_sh)">'
        f'{_cloud_cluster([(21.4, 22.45, 2.40), (18.8, 23.35, 1.15), (17.1, 23.95, 2.25), (14.6, 24.55, 0.95), (13.1, 24.90, 1.95), (11.0, 25.75, 1.10), (9.6, 26.55, 1.45)])}'
        f'</g>'
    )

    # 7. Left-Center Soft Ice-Blue: giant bulge under 02 Reza + quirky small terraced curls in middle
    p.append(
        f'<g fill="#D2E4F7" filter="url(#cloud_bank_sh)">'
        f'{_cloud_cluster([(-0.5, 23.90, 1.75), (1.7, 24.30, 1.25), (4.0, 24.75, 1.90), (6.6, 25.00, 2.65), (9.3, 25.75, 1.05), (10.6, 26.25, 1.40), (11.9, 26.95, 0.88)])}'
        f'</g>'
    )
    # 8. Center-Right Bright Ice-White Bridging Puff: gently cushions 03 Arya's zone cleanly
    p.append(
        f'<g fill="#F0F6FC" filter="url(#cloud_bank_sh)">'
        f'{_cloud_cluster([(10.4, 26.85, 1.35), (12.3, 25.85, 2.05), (14.4, 25.95, 1.55), (16.4, 26.25, 1.30), (18.6, 26.30, 1.70), (21.2, 25.85, 2.10)])}'
        f'</g>'
    )

    # 9. Foreground Bottom-Left Giant Asymmetric White Dome + small terraced corner puffs below 01-02
    p.append(
        f'<g fill="{WHITE}" filter="url(#cloud_bank_sh)">'
        f'{_cloud_cluster([(-0.6, 26.45, 2.55), (2.8, 27.15, 3.25), (6.0, 26.95, 1.50), (8.1, 26.75, 2.25), (10.1, 27.55, 1.35), (11.3, 28.15, 0.95)])}'
        f'</g>'
    )
    # 10. Foreground Bottom-Right Tight Sculpted White Cluster: cushions 03-04 text naturally
    p.append(
        f'<g fill="#FAFBFD" filter="url(#cloud_bank_sh)">'
        f'{_cloud_cluster([(21.5, 25.95, 2.35), (19.1, 26.35, 1.45), (17.1, 26.55, 2.50), (14.5, 26.95, 1.45), (12.9, 27.15, 1.85), (11.5, 28.05, 1.00)])}'
        f'</g>'
    )

    # 4 Staggered 3D Faceted Origami Hot-Air Balloons with Classic Woven Hot-Air Balloon Baskets framing Centered White Nameplates
    for i, (photo_file, c_mid, c_lit, c_shade, c_deep, c_top, dy) in enumerate(MEDAL_SPECS):
        cx = TEAM_X0 + (i + 0.5) * TEAM_COL_W
        cy = BALLOON_BASE_CY + dy
        by0 = cy + 1.72

        # --- 1. High-Contrast Suspension Rigging Cords connecting Balloon Neck to Basket Rim ---
        p.append('<g filter="url(#balloon_sh)">')
        for x1, x2 in [
            (cx - 0.38, cx - 1.68),
            (cx - 0.16, cx - 0.78),
            (cx + 0.16, cx + 0.78),
            (cx + 0.38, cx + 1.68),
        ]:
            p.append(f'<line x1="{x1:.3f}" y1="{cy + 1.18:.3f}" x2="{x2:.3f}" y2="{by0 + 0.08:.3f}" stroke="{BIRU_900}" stroke-opacity="0.72" stroke-width="0.052" stroke-linecap="round"/>')
            p.append(f'<line x1="{x1:.3f}" y1="{cy + 1.18:.3f}" x2="{x2:.3f}" y2="{by0 + 0.08:.3f}" stroke="{KERTAS}" stroke-width="0.024" stroke-linecap="round"/>')

        # --- 2. Authentic 3D Interlaced Woven Rattan Hot-Air Balloon Basket (Anyaman Rotan Asli!) ---
        bw, bh = 3.88, 1.46
        bx0 = cx - bw / 2.0
        basket_body_d = (
            f"M {bx0:.3f},{by0 + 0.14:.3f} L {bx0 + bw:.3f},{by0 + 0.14:.3f} "
            f"L {bx0 + bw - 0.16:.3f},{by0 + bh - 0.20:.3f} "
            f"Q {bx0 + bw - 0.22:.3f},{by0 + bh:.3f} {bx0 + bw - 0.44:.3f},{by0 + bh:.3f} "
            f"L {bx0 + 0.44:.3f},{by0 + bh:.3f} "
            f"Q {bx0 + 0.22:.3f},{by0 + bh:.3f} {bx0 + 0.16:.3f},{by0 + bh - 0.20:.3f} Z"
        )
        # Clipped rich interlaced brick-bond woven rattan texture with cylindrical 3D lighting
        p.append(
            f'<defs>'
            f'<clipPath id="basket_weave_clip_{i}"><path d="{basket_body_d}"/></clipPath>'
            f'<linearGradient id="basket_cyl_{i}" x1="0%" y1="0%" x2="100%" y2="0%">'
            f'<stop offset="0%" stop-color="#D7B47A" stop-opacity="0.28"/>'
            f'<stop offset="28%" stop-color="#FFF4DA" stop-opacity="0.22"/>'
            f'<stop offset="68%" stop-color="#C89F62" stop-opacity="0.10"/>'
            f'<stop offset="100%" stop-color="#7B5624" stop-opacity="0.46"/>'
            f'</linearGradient>'
            f'</defs>'
        )
        # Warm dark rattan under-layer (visible in weave crevices)
        p.append(f'<path d="{basket_body_d}" fill="#9D7743"/>')
        p.append(f'<g clip-path="url(#basket_weave_clip_{i})">')
        # Vertical structural wicker warp stakes behind horizontal reeds
        stake_step = 0.22
        sx = bx0 + 0.06
        while sx < bx0 + bw:
            p.append(
                f'<rect x="{sx:.3f}" y="{by0 + 0.14:.3f}" width="0.075" height="{bh - 0.14:.3f}" '
                f'fill="#B58E57" stroke="#856232" stroke-width="0.012"/>'
            )
            sx += stake_step
        # 10 alternating brick-bond interlaced horizontal rattan weave strips (over-under cushions!)
        row_h = 0.125
        cell_w = 0.22
        for r_idx in range(11):
            ry = by0 + 0.16 + r_idx * row_h
            offset = (cell_w * 0.5) if (r_idx % 2 == 1) else 0.0
            cx_cell = bx0 - 0.12 + offset
            c_idx = 0
            while cx_cell < bx0 + bw + 0.10:
                reed_fill = "#ECD2A4" if ((r_idx + c_idx) % 2 == 0) else "#DFC08B"
                p.append(
                    f'<rect x="{cx_cell:.3f}" y="{ry:.3f}" width="{cell_w - 0.022:.3f}" height="{row_h - 0.018:.3f}" '
                    f'rx="0.032" fill="{reed_fill}" stroke="#8F6A38" stroke-width="0.016"/>'
                )
                # Top warm fiber highlight thread on each woven reed
                p.append(
                    f'<line x1="{cx_cell + 0.03:.3f}" y1="{ry + 0.024:.3f}" '
                    f'x2="{cx_cell + cell_w - 0.05:.3f}" y2="{ry + 0.024:.3f}" '
                    f'stroke="#FFF6E0" stroke-width="0.016" stroke-opacity="0.58" stroke-linecap="round"/>'
                )
                cx_cell += cell_w
                c_idx += 1
        # Diagonal braided rattan trim band directly beneath top rim collar
        braid_y = by0 + 0.19
        bx_t = bx0 - 0.08
        while bx_t < bx0 + bw + 0.08:
            p.append(
                f'<polygon points="{_poly([(bx_t, braid_y+0.075), (bx_t+0.09, braid_y), (bx_t+0.19, braid_y), (bx_t+0.10, braid_y+0.075)])}" '
                f'fill="#F0D8AC" stroke="#8A6533" stroke-width="0.015"/>'
            )
            bx_t += 0.13
        # Bottom woven rattan foot braid band
        foot_y = by0 + bh - 0.115
        fx_t = bx0 + 0.10
        while fx_t < bx0 + bw - 0.10:
            p.append(
                f'<polygon points="{_poly([(fx_t, foot_y+0.09), (fx_t+0.08, foot_y), (fx_t+0.18, foot_y), (fx_t+0.10, foot_y+0.09)])}" '
                f'fill="#D9B67E" stroke="#825E2E" stroke-width="0.014"/>'
            )
            fx_t += 0.13
        # Cylindrical 3D light-to-shadow shading overlay across entire woven surface
        p.append(f'<rect x="{bx0:.3f}" y="{by0 + 0.14:.3f}" width="{bw:.3f}" height="{bh:.3f}" fill="url(#basket_cyl_{i})"/>')
        p.append("</g>")
        # Crisp outer basket contour outline
        p.append(f'<path d="{basket_body_d}" fill="none" stroke="#8C6837" stroke-width="0.028"/>')

        # Rounded overhanging top basket rim collar in balloon's accent color (mirroring footer basket!)
        p.append(f'<rect x="{bx0 - 0.07:.3f}" y="{by0:.3f}" width="{bw + 0.14:.3f}" height="0.21" rx="0.095" fill="{c_mid}" stroke="{c_shade}" stroke-width="0.020"/>')
        p.append(f'<line x1="{bx0 + 0.04:.3f}" y1="{by0 + 0.045:.3f}" x2="{bx0 + bw - 0.04:.3f}" y2="{by0 + 0.045:.3f}" stroke="{WHITE}" stroke-width="0.024" stroke-opacity="0.38" stroke-linecap="round"/>')

        # Centered crisp Kertas Pure nameplate mounted neatly over woven rattan basket (with subtle shadow)
        pw, ph = 3.22, 0.96
        px0, py0 = cx - pw / 2.0, by0 + 0.28
        p.append(f'<rect x="{px0 + 0.03:.3f}" y="{py0 + 0.04:.3f}" width="{pw:.3f}" height="{ph:.3f}" rx="0.16" fill="#5D421B" fill-opacity="0.24"/>')
        p.append(f'<rect x="{px0:.3f}" y="{py0:.3f}" width="{pw:.3f}" height="{ph:.3f}" rx="0.16" fill="{KERTAS_PURE}" stroke="#9C7A47" stroke-width="0.028"/>')
        p.append(f'<rect x="{px0 + 0.05:.3f}" y="{py0 + 0.05:.3f}" width="{pw - 0.10:.3f}" height="{ph - 0.10:.3f}" rx="0.12" fill="none" stroke="{c_mid}" stroke-opacity="0.30" stroke-width="0.020"/>')

        # --- 2. 3D Faceted Origami Hot-Air Balloon Envelope Framing Member Portrait ---
        p_top   = (cx - 0.04, cy - 1.62)
        p_ul    = (cx - 0.88, cy - 1.24)
        p_ur    = (cx + 0.84, cy - 1.26)
        p_ml    = (cx - 1.38, cy - 0.16)
        p_mr    = (cx + 1.36, cy - 0.20)
        p_bl    = (cx - 1.00, cy + 0.72)
        p_br    = (cx + 0.98, cy + 0.70)
        p_nl    = (cx - 0.44, cy + 1.24)
        p_nr    = (cx + 0.42, cy + 1.22)
        p_nb    = (cx - 0.01, cy + 1.28)

        w_tl = (cx - 0.42, cy - 0.78)
        w_tr = (cx + 0.42, cy - 0.78)
        w_lt = (cx - 0.86, cy - 0.30)
        w_rt = (cx + 0.86, cy - 0.30)
        w_lb = (cx - 0.86, cy + 0.36)
        w_rb = (cx + 0.86, cy + 0.36)
        w_bl = (cx - 0.42, cy + 0.80)
        w_br = (cx + 0.42, cy + 0.80)
        c_pv = (cx - 0.06, cy - 1.12)

        balloon_facets = [
            ([p_top, p_ul, c_pv],          c_top),
            ([p_top, c_pv, p_ur],          c_lit),
            ([p_ul,  w_tl, c_pv],          c_lit),
            ([c_pv,  w_tl, w_tr],          c_mid),
            ([c_pv,  w_tr, p_ur],          c_shade),
            ([p_ul,  p_ml, w_lt],          c_lit),
            ([p_ul,  w_lt, w_tl],          c_mid),
            ([p_ur,  w_tr, w_rt],          c_mid),
            ([p_ur,  w_rt, p_mr],          c_shade),
            ([p_ml,  p_bl, w_lb],          c_mid),
            ([p_ml,  w_lb, w_lt],          c_shade),
            ([p_mr,  w_rt, w_rb],          c_shade),
            ([p_mr,  w_rb, p_br],          c_deep),
            ([p_bl,  p_nl, w_bl],          c_shade),
            ([p_bl,  w_bl, w_lb],          c_deep),
            ([w_bl,  p_nl, p_nb],          c_mid),
            ([w_bl,  p_nb, w_br],          c_shade),
            ([w_br,  p_nb, p_nr],          c_deep),
            ([w_br,  p_nr, p_br],          c_deep),
            ([w_br,  p_br, w_rb],          c_shade),
        ]

        for fpts, fcol in balloon_facets:
            p.append(f'<polygon points="{_poly(fpts)}" fill="{fcol}" stroke="{fcol}" stroke-width="0.008" stroke-linejoin="round"/>')

        # Delicate paper fold highlights along front-lit origami ridges
        p.append(f'<polyline points="{_poly([p_top, c_pv, w_tl, w_lt, w_lb, w_bl, p_nl])}" fill="none" stroke="{WHITE}" stroke-width="0.018" stroke-opacity="0.34"/>')
        p.append(f'<line x1="{c_pv[0]:.3f}" y1="{c_pv[1]:.3f}" x2="{w_tr[0]:.3f}" y2="{w_tr[1]:.3f}" stroke="{WHITE}" stroke-width="0.016" stroke-opacity="0.28"/>')

        # Folded cream origami octagon bezel + clipped equalized portrait inside balloon facet
        win_outer = [w_tl, w_tr, w_rt, w_rb, w_br, w_bl, w_lb, w_lt]
        p.append(f'<polygon points="{_poly(win_outer)}" fill="{KERTAS_PURE}" stroke="{c_deep}" stroke-opacity="0.24" stroke-width="0.024" stroke-linejoin="round"/>')
        win_inner = [
            (cx - 0.38, cy - 0.72), (cx + 0.38, cy - 0.72),
            (cx + 0.79, cy - 0.27), (cx + 0.79, cy + 0.33),
            (cx + 0.38, cy + 0.74), (cx - 0.38, cy + 0.74),
            (cx - 0.79, cy + 0.33), (cx - 0.79, cy - 0.27),
        ]
        p.append(
            f'<clipPath id="team_oct_{i}"><polygon points="{_poly(win_inner)}"/></clipPath>'
            f'<image clip-path="url(#team_oct_{i})" href="{_b64(TEAM_DIR / photo_file)}" '
            f'x="{cx - 0.80:.3f}" y="{cy - 0.80:.3f}" '
            f'width="1.600" height="1.940" preserveAspectRatio="xMidYMin slice"/>'
        )
        p.append(f'<polygon points="{_poly(win_inner)}" fill="none" stroke="{KERTAS_PURE}" stroke-width="0.030" stroke-linejoin="round"/>')
        p.append("</g>")

    return "\n".join(p)


# =============================================================================
# UNIFIED BOTTOM INTERLOCKING DIAGONAL CLOUD CLUSTERS + WARM KERTAS LOGO PILL
# ZERO parallel rows! Interlocking diagonal left & right cloud clusters tumbling to y=29.7cm!
# =============================================================================
def build_creative_3d_skyline_footer() -> str:
    """Interlocking asymmetric diagonal 3D paper-cut cloud clusters flowing to the page base,
    completely clear of team text above, with warm Kertas full-pill logo capsule!"""
    p = []

    # 1. Far-Right diagonal Langit cloud sweeping DOWN-LEFT from right edge (cleanly below Aditya's label!)
    p.append(f'<g fill="{LANGIT}" filter="url(#cloud_bank_sh)">{_cloud_cluster([(21.4, 27.65, 2.35), (18.9, 28.05, 1.95), (16.4, 28.65, 1.70), (13.8, 29.25, 1.50)])}</g>')
    # 2. Far-Left diagonal Biru 100/Langit cloud sweeping DOWN-RIGHT from left edge (cleanly below Hikari's label!)
    p.append(f'<g fill="#B9D4EE" filter="url(#cloud_bank_sh)">{_cloud_cluster([(-0.4, 27.85, 2.15), (2.2, 28.25, 1.85), (4.8, 28.75, 1.65), (7.6, 29.25, 1.50)])}</g>')

    # 3. Mid-Left Rich Biru Lorong varied asymmetric puffs tumbling DOWN-RIGHT
    p.append(f'<g fill="{BIRU}" filter="url(#cloud_bank_sh)">{_cloud_cluster([(-0.4, 28.35, 2.25), (2.3, 28.70, 1.35), (4.2, 28.90, 2.05), (6.8, 29.40, 1.10), (8.6, 29.55, 1.60)])}</g>')
    # 4. Mid-Right Rich Biru Lorong varied asymmetric puffs interlocking DOWN-LEFT
    p.append(f'<g fill="#1B3C7A" filter="url(#cloud_bank_sh)">{_cloud_cluster([(21.4, 28.05, 2.40), (18.7, 28.55, 1.35), (16.8, 28.65, 2.10), (14.0, 29.20, 1.25), (12.1, 29.50, 1.65)])}</g>')

    # 5. Hero Foreground Deep Biru 900 giant + small asymmetric organic mounds anchoring bottom text & pill
    p.append(
        f'<g fill="{BIRU_900}" filter="url(#cloud_bank_sh)">'
        f'{_cloud_cluster([(0.3, 29.15, 2.85), (3.4, 29.25, 1.60), (5.8, 29.55, 2.45), (8.7, 29.85, 1.20), (11.0, 29.75, 1.75), (13.8, 29.45, 2.35), (16.9, 29.35, 1.45), (19.3, 28.95, 2.95), (21.5, 29.25, 1.80)])}'
        f'</g>'
    )

    # Warm Kertas-tinted Full-Pill Organiser Capsule (harmonizes directly with top Kertas #F4EDE0 paper!)
    itb_w, itb_h = 1.18, 1.18
    hmif_im = Image.open(LOGOS_DIR / "logo-hmif-itb.png")
    hmif_h = 1.06
    hmif_w = hmif_h * (hmif_im.width / hmif_im.height)
    crane_im = Image.open(LOGOS_DIR / "logo-hackvidia-crane.png")
    crane_h = 1.24
    crane_w = crane_h * (crane_im.width / crane_im.height)

    ph = 1.62
    rx = ph / 2.0
    pad_x, gap, div_w = 0.64, 0.34, 0.028
    pw = pad_x + itb_w + gap + div_w + gap + hmif_w + gap + div_w + gap + crane_w + pad_x
    px0 = TEAM_X1 - pw
    py0 = 27.68

    p.append('<g filter="url(#pill_lift)">')
    p.append(
        f'<rect x="{px0:.3f}" y="{py0:.3f}" width="{pw:.3f}" height="{ph:.3f}" rx="{rx:.3f}" ry="{rx:.3f}" '
        f'fill="{KERTAS}" stroke="{KERTAS_PURE}" stroke-width="0.065"/>'
    )
    xc = px0 + pad_x
    p.append(f'<image href="{_b64(LOGOS_DIR / "logo-itb.png")}" x="{xc:.3f}" y="{py0 + (ph-itb_h)/2.0:.3f}" width="{itb_w:.3f}" height="{itb_h:.3f}"/>')
    xc += itb_w + gap
    p.append(f'<rect x="{xc:.3f}" y="{py0+0.34:.3f}" width="{div_w:.3f}" height="{ph-0.68:.3f}" fill="{KERTAS_300}"/>')
    xc += div_w + gap
    p.append(f'<image href="{_b64(LOGOS_DIR / "logo-hmif-itb.png")}" x="{xc:.3f}" y="{py0 + (ph-hmif_h)/2.0:.3f}" width="{hmif_w:.3f}" height="{hmif_h:.3f}"/>')
    xc += hmif_w + gap
    p.append(f'<rect x="{xc:.3f}" y="{py0+0.34:.3f}" width="{div_w:.3f}" height="{ph-0.68:.3f}" fill="{KERTAS_300}"/>')
    xc += div_w + gap
    p.append(f'<image href="{_b64(LOGOS_DIR / "logo-hackvidia-crane.png")}" x="{xc:.3f}" y="{py0 + (ph-crane_h)/2.0:.3f}" width="{crane_w:.3f}" height="{crane_h:.3f}"/>')
    p.append("</g>")

    return "\n".join(p)


# =============================================================================
# MASTER COVER BUILDER
# =============================================================================
def build_cover_bg_svg() -> str:
    w_px, h_px = round(W * PX), round(H * PX)
    s = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w_px}" height="{h_px}" viewBox="0 0 {W:.2f} {H:.2f}">',
        f"<style>{_font_css()}</style>",
        "<defs>",
        f'<clipPath id="page_clip"><rect width="{W:.2f}" height="{H:.2f}"/></clipPath>',
    ]
    for idx, (r, a0, a1) in enumerate(ARC_SPECS):
        s.append(f'<clipPath id="clip_arc_{idx}"><path d="{_outer_arc_clip_path(r, a0, a1)}"/></clipPath>')

    s.extend([
        '<linearGradient id="kertas_paper" x1="0" y1="0" x2="0.4" y2="1">'
        f'  <stop offset="0" stop-color="{KERTAS_PURE}"/>'
        f'  <stop offset="0.58" stop-color="{KERTAS}"/>'
        f'  <stop offset="1" stop-color="{KERTAS_200}"/>'
        '</linearGradient>',
        '<linearGradient id="kertas_dome" x1="0" y1="0" x2="0" y2="1">'
        f'  <stop offset="0" stop-color="{KERTAS_PURE}"/>'
        f'  <stop offset="0.55" stop-color="{KERTAS}"/>'
        f'  <stop offset="1" stop-color="#ECE1CC"/>'
        '</linearGradient>',
        '<linearGradient id="overseas_deep_blue" x1="0" y1="0" x2="1" y2="0.4">'
        f'  <stop offset="0" stop-color="{BIRU_900}"/>'
        f'  <stop offset="0.58" stop-color="{BIRU_700}"/>'
        f'  <stop offset="1" stop-color="{BIRU_900}"/>'
        '</linearGradient>',
        '<clipPath id="v_valley_clip">'
        '  <path d="M 9.2,19.6 L 13.6,19.6 L 13.6,21.6 L 9.2,21.6 Z"/>'
        '</clipPath>',
        '<clipPath id="footer_wave_clip">'
        '  <path d="M -0.2,26.82 C 4.8,26.32 9.4,27.20 14.4,26.66 C 17.5,26.32 19.5,26.44 21.2,26.68 L 21.2,29.9 L -0.2,29.9 Z"/>'
        '</clipPath>',
        '<filter id="cloud_bank_sh" x="-12%" y="-28%" width="124%" height="156%">'
        '  <feDropShadow dx="0.06" dy="-0.10" stdDeviation="0.18" flood-color="#1A3A6E" flood-opacity="0.28"/>'
        '  <feDropShadow dx="-0.06" dy="0.06" stdDeviation="0.12" flood-color="#1A3A6E" flood-opacity="0.14"/>'
        '</filter>',
        '<filter id="mini_shadow" x="-25%" y="-25%" width="155%" height="155%">'
        '  <feDropShadow dx="0.08" dy="0.11" stdDeviation="0.09" flood-color="#121F3D" flood-opacity="0.24"/>'
        '</filter>',
        '<filter id="balloon_sh" x="-30%" y="-25%" width="165%" height="165%">'
        '  <feDropShadow dx="0.10" dy="0.16" stdDeviation="0.12" flood-color="#121F3D" flood-opacity="0.22"/>'
        '</filter>',
        '<filter id="bird_sh" x="-30%" y="-30%" width="165%" height="165%">'
        '  <feDropShadow dx="0.06" dy="0.10" stdDeviation="0.08" flood-color="#121F3D" flood-opacity="0.18"/>'
        '</filter>',
        '<filter id="cloud_lift" x="-30%" y="-30%" width="165%" height="165%">'
        '  <feDropShadow dx="0.05" dy="0.09" stdDeviation="0.08" flood-color="#121F3D" flood-opacity="0.16"/>'
        '</filter>',
        '<filter id="lip_blur" x="-15%" y="-15%" width="130%" height="130%">'
        '  <feGaussianBlur stdDeviation="0.10"/>'
        '</filter>',
        '<filter id="digit_depth" x="-18%" y="-18%" width="140%" height="140%">'
        '  <feDropShadow dx="0.06" dy="0.10" stdDeviation="0.08" flood-color="#121F3D" flood-opacity="0.14"/>'
        '</filter>',
        '<filter id="hill_sh" x="-5%" y="-25%" width="110%" height="135%">'
        '  <feDropShadow dx="0" dy="-0.08" stdDeviation="0.12" flood-color="#121F3D" flood-opacity="0.14"/>'
        '</filter>',
        '<filter id="medal_lift" x="-25%" y="-20%" width="150%" height="150%">'
        '  <feDropShadow dx="0.04" dy="0.10" stdDeviation="0.10" flood-color="#121F3D" flood-opacity="0.18"/>'
        '</filter>',
        '<filter id="pill_lift" x="-12%" y="-20%" width="126%" height="145%">'
        '  <feDropShadow dx="0" dy="0.09" stdDeviation="0.10" flood-color="#060E1F" flood-opacity="0.34"/>'
        '</filter>',
        '<filter id="sky_lift" x="-5%" y="-35%" width="110%" height="155%">'
        '  <feDropShadow dx="0" dy="-0.08" stdDeviation="0.09" flood-color="#121F3D" flood-opacity="0.18"/>'
        '</filter>',
        "</defs>",
        '<g clip-path="url(#page_clip)">',
        f'<rect width="{W:.2f}" height="{H:.2f}" fill="url(#kertas_paper)"/>',
        f'<path d="M 14.8,-0.2 C 16.8,0.45 18.8,1.25 21.3,1.55 L 21.3,-0.2 Z" fill="{KERTAS_200}"/>',
        f'<path d="M 16.2,-0.2 C 17.9,0.35 19.5,0.98 21.3,1.18 L 21.3,-0.2 Z" fill="{KUNYIT}"/>',
        f'<path d="M 17.0,-0.2 C 18.5,0.26 19.8,0.78 21.3,0.92 L 21.3,-0.2 Z" fill="{BATA}"/>',
        f'<path d="M 17.7,-0.2 C 19.0,0.18 20.1,0.58 21.3,0.68 L 21.3,-0.2 Z" fill="{BIRU}"/>',

        _logo_tumpuk_light(1.62, 2.02, 1.98),
        build_sky_balloons_and_birds(),
        build_papercut_2026_column(),

        build_arc4_mall_towers(),
        _paper_lip_shadow_arc(*ARC_SPECS[0]),
        build_arc3_hospital_campus(),
        _paper_lip_shadow_arc(*ARC_SPECS[1]),
        build_arc2_atrium_rotunda(),
        _paper_lip_shadow_arc(*ARC_SPECS[2]),
        build_arc1_origin_pavilion(),
        _paper_lip_shadow_arc(*ARC_SPECS[3]),

        build_creative_team_stations(),
        build_creative_3d_skyline_footer(),
        "</g></svg>",
    ])
    return "\n".join(s)


def apply_cardstock_grain(png_path: Path, strength: float = 4.2, seed: int = 2026) -> None:
    im = Image.open(png_path).convert("RGB")
    arr = np.asarray(im, dtype=np.float32)
    h, w, _ = arr.shape
    rng = np.random.default_rng(seed)

    fine = rng.normal(0.0, strength, (h, w, 1)).astype(np.float32)
    coarse_small = rng.normal(0.0, strength * 0.45, (h // 3 + 1, w // 3 + 1)).astype(np.float32)
    coarse = np.asarray(
        Image.fromarray(coarse_small, mode="F").resize((w, h), Image.BILINEAR),
        dtype=np.float32,
    )[:, :, None]
    grain = fine + coarse

    cut_y = int(h * (27.20 / 29.70))
    grain[cut_y:, :, :] *= 0.20

    out = np.clip(arr + grain, 0, 255).astype(np.uint8)
    Image.fromarray(out, mode="RGB").save(png_path, "PNG", dpi=(300, 300), optimize=True)
