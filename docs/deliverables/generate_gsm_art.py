#!/usr/bin/env python3
"""
ARAHIN Official GSM Parametric Flat Vector Generator (ARKAVVV.zip)
Menghasilkan seluruh aset SVG 100% flat (NOL gradien, NOL bayangan, NOL blur)
ke c:/Users/arya4/ARAHIN/docs/assets/gsm/:
  - logo-tumpuk-light.svg & logo-tumpuk-dark.svg
  - icons/<11 official tilted GSM icons>.svg
  - cover-mall-blueprint.svg (Masterpiece poster mal bertingkat + morph blueprint CAD)
  - header-skyline.svg & footer-skyline.svg
  - vignette-corridor.svg, vignette-phone.svg, vignette-qr-standee.svg, vignette-visitors.svg
"""

from __future__ import annotations

import base64
from pathlib import Path

DELIVERABLES_DIR = Path(__file__).resolve().parent
DOCS_DIR = DELIVERABLES_DIR.parent
GSM_DIR = DOCS_DIR / "assets" / "gsm"
ICONS_DIR = GSM_DIR / "icons"
FONTS_DIR = DOCS_DIR / "assets" / "fonts"


def build_embedded_svg_fonts_style() -> str:
    """Sematkan font WOFF2 lokal GSM sebagai Base64 agar SVG dalam <img> tetap memakai font asli."""
    hubot = base64.b64encode((FONTS_DIR / "hubot-sans.woff2").read_bytes()).decode("ascii")
    jakarta = base64.b64encode((FONTS_DIR / "plus-jakarta-sans.woff2").read_bytes()).decode("ascii")
    atkinson = base64.b64encode((FONTS_DIR / "atkinson-hyperlegible-mono.woff2").read_bytes()).decode("ascii")
    return (
        "<defs><style>"
        f'@font-face{{font-family:"Hubot Sans";src:url("data:font/woff2;base64,{hubot}") format("woff2");font-weight:600 900;font-stretch:75% 100%;}}'
        f'@font-face{{font-family:"Plus Jakarta Sans";src:url("data:font/woff2;base64,{jakarta}") format("woff2");font-weight:400 800;}}'
        f'@font-face{{font-family:"Atkinson Hyperlegible Mono";src:url("data:font/woff2;base64,{atkinson}") format("woff2");font-weight:400 700;}}'
        "</style></defs>"
    )

# =============================================================================
# OFFICIAL ARAHIN GSM FLAT COLOR TOKENS (ARKAVVV.zip — ZERO GRADIENTS!)
# =============================================================================
BIRU = "#22468C"       # Biru Lorong (Primary brand, main background, map)
BIRU_900 = "#121F3D"   # Biru 900 (Text, dark anchor, deep blueprint)
BIRU_700 = "#1A3770"   # Biru 700 (Shaded blue facade)
BIRU_100 = "#DCE4F2"   # Biru 100 (Light blue highlight/tint)

BATA = "#D2532B"       # Bata (Route line, destination, accent)
BATA_700 = "#A63A17"   # Bata 700 (Shaded brick facade, safe white text 6.48:1)
BATA_100 = "#F8DED1"   # Bata 100 (Soft brick tint)

KUNYIT = "#F0B232"     # Kunyit (Highlight, attention — NEVER white text, use BIRU_900!)
KUNYIT_700 = "#8F6205" # Kunyit 700 (Shaded ochre facade)
KUNYIT_100 = "#FBEBC4" # Kunyit 100 (Warm sunlit interior)

KERTAS = "#F4EDE0"     # Kertas (Poster & document warm paper base)
KERTAS_200 = "#E8DECB" # Kertas 200 (Secondary paper, concrete shadow)

DAUN = "#276B3B"       # Daun (Emergency exit ISO 7010, greenery, arrived)
DAUN_LIGHT = "#3B8751" # Flat lighter foliage tier
DAUN_DARK = "#1B4E2A"  # Flat shaded foliage tier

LANGIT = "#A9C9E8"     # Langit (Skyline backdrop, glass, room fill)
LANGIT_MID = "#7EA6D4" # Flat mid skyline tier
LANGIT_PALE = "#CEE1F2"# Flat far skyline tier

JAMBU = "#E58A9B"      # Jambu (Architectural facade accent)
JAMBU_DARK = "#C4687B" # Flat shaded Jambu facade

BETON = "#646B77"      # Beton (Secondary text, dividers)
WHITE = "#FFFFFF"


# =============================================================================
# 1. OFFICIAL LOGO "TUMPUK" (Persis ARKAVVV.zip/Logo.png — ZERO shadow/gradient)
# =============================================================================
def build_logo_tumpuk(dark_bg: bool = False) -> str:
    antenna_color = KERTAS if dark_bg else BIRU
    # 3 blok bertumpuk tidak rata (slightly hand-cut tilted edges matching Logo.png)
    # Bawah: Biru Lorong | Tengah: Bata + cerobong kanan atas | Atas: Kunyit + antena atap
    # Rute menerus Kertas dari titik bawah-kiri -> kanan -> naik -> kiri -> naik masuk pintu lengkung
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" fill="none">
  <!-- Antena kampung kota di atap blok Kunyit -->
  <path d="M74 36 V14 M74 17 L91 21 M79 18 V12 M84 19 V13 M89 20 V15" stroke="{antenna_color}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Blok Bawah: Biru Lorong (geser kiri) -->
  <polygon points="15,93 103,91 106,127 12,129" fill="{BIRU}"/>
  <!-- Blok Tengah: Bata (geser kanan) + tonjolan cerobong kanan atas -->
  <polygon points="46,64 128,66 125,97 44,95" fill="{BATA}"/>
  <polygon points="103,56 116,56 117,67 102,67" fill="{BATA}"/>
  <!-- Blok Atas: Kunyit (geser kiri atas) -->
  <polygon points="28,36 85,33 87,66 29,67" fill="{KUNYIT}"/>
  <!-- Pintu lengkung di tengah blok Kunyit -->
  <path d="M49 67 V53 A9 9 0 0 1 67 53 V67 Z" fill="{KERTAS}"/>
  <!-- Garis rute menerus Kertas dari titik lantai dasar naik 2 lantai masuk ke pintu -->
  <circle cx="27" cy="113" r="4.8" fill="{KERTAS}"/>
  <path d="M27 113 H86 Q93 113 93 106 V87 Q93 81 86 81 H64 Q58 81 58 75 V63" stroke="{KERTAS}" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>"""


# =============================================================================
# 2. OFFICIAL 11 TILTED SIGNPLATE ICONS (Persis Simbol Aset.png, radius = 0)
# =============================================================================
PLATE_POINTS = "8,11 113,7 109,112 11,109"


def wrap_icon(plate_color: str, inner_svg: str) -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
  <polygon points="{PLATE_POINTS}" fill="{plate_color}"/>
  {inner_svg}
</svg>"""


def build_all_icons() -> dict[str, str]:
    icons: dict[str, str] = {}

    # 1. Anda di sini: Biru Lorong + cincin Kunyit + titik Kertas
    icons["anda-di-sini"] = wrap_icon(
        BIRU,
        f'<circle cx="60" cy="60" r="30" fill="{KUNYIT}"/>'
        f'<circle cx="60" cy="60" r="14" fill="{BIRU}"/>'
        f'<circle cx="60" cy="60" r="7" fill="{KERTAS}"/>',
    )

    # 2. Tujuan: Bata ONLY + pintu Kertas + titik Bata
    icons["tujuan"] = wrap_icon(
        BATA,
        f'<path d="M37 92 V54 A23 23 0 0 1 83 54 V92 Z" fill="{KERTAS}"/>'
        f'<circle cx="60" cy="66" r="8.5" fill="{BATA}"/>',
    )

    # 3. Lift: Biru Lorong + kotak Kertas + panah atas-bawah
    icons["lift"] = wrap_icon(
        BIRU,
        f'<rect x="31" y="27" width="58" height="66" fill="{KERTAS}"/>'
        f'<polygon points="60,36 45,54 75,54" fill="{BIRU}"/>'
        f'<polygon points="60,84 45,66 75,66" fill="{BIRU}"/>',
    )

    # 4. Tangga: Biru Lorong + tangga 4 anak Kertas + pegangan Kunyit
    icons["tangga"] = wrap_icon(
        BIRU,
        f'<polygon points="27,90 27,76 44,76 44,61 61,61 61,46 78,46 78,31 93,31 93,90" fill="{KERTAS}"/>'
        f'<line x1="25" y1="68" x2="77" y2="25" stroke="{KUNYIT}" stroke-width="6.5" stroke-linecap="square"/>',
    )

    # 5. Eskalator: Biru Lorong + lintasan miring Kertas + segitiga Kunyit
    icons["eskalator"] = wrap_icon(
        BIRU,
        f'<polygon points="24,89 24,75 41,75 74,35 96,35 96,49 81,49 48,89" fill="{KERTAS}"/>'
        f'<polygon points="35,51 54,32 54,51" fill="{KUNYIT}"/>',
    )

    # 6. Akses kursi roda: Biru Lorong + ikon kursi roda Kertas tebal
    icons["kursi-roda"] = wrap_icon(
        BIRU,
        f'<circle cx="54" cy="30" r="8.5" fill="{KERTAS}"/>'
        f'<path d="M54 42 V64 H76 L85 87" stroke="{KERTAS}" stroke-width="8.5" stroke-linecap="square" stroke-linejoin="miter"/>'
        f'<path d="M46 56 A19 19 0 1 0 71 79" stroke="{KERTAS}" stroke-width="8.5" stroke-linecap="square"/>',
    )

    # 7. Keluar darurat: Daun ONLY + bingkai pintu & panah Kertas
    icons["keluar-darurat"] = wrap_icon(
        DAUN,
        f'<path d="M56 27 H89 V93 H56" stroke="{KERTAS}" stroke-width="8.5" stroke-linecap="square" stroke-linejoin="miter"/>'
        f'<line x1="22" y1="60" x2="68" y2="60" stroke="{KERTAS}" stroke-width="8.5"/>'
        f'<polygon points="79,60 57,43 57,77" fill="{KERTAS}"/>',
    )

    # 8. Tanya suara: Biru Lorong + mikrofon Kertas
    icons["tanya-suara"] = wrap_icon(
        BIRU,
        f'<rect x="48" y="23" width="24" height="40" rx="12" fill="{KERTAS}"/>'
        f'<path d="M36 53 A24 24 0 0 0 84 53" stroke="{KERTAS}" stroke-width="7.5" stroke-linecap="square"/>'
        f'<line x1="60" y1="77" x2="60" y2="93" stroke="{KERTAS}" stroke-width="7.5"/>'
        f'<line x1="44" y1="93" x2="76" y2="93" stroke="{KERTAS}" stroke-width="7.5"/>',
    )

    # 9. Pindai QR: Biru Lorong + 4 sudut Kertas + kotak QR Kertas & Kunyit
    icons["pindai-qr"] = wrap_icon(
        BIRU,
        f'<path d="M25 44 V25 H44 M76 25 H95 V44 M95 76 V95 H76 M44 95 H25 V76" stroke="{KERTAS}" stroke-width="7.5" stroke-linecap="square"/>'
        f'<rect x="44" y="44" width="13" height="13" fill="{KUNYIT}"/>'
        f'<rect x="63" y="44" width="13" height="13" fill="{KERTAS}"/>'
        f'<rect x="44" y="63" width="13" height="13" fill="{KERTAS}"/>'
        f'<rect x="63" y="63" width="13" height="13" fill="{KUNYIT}"/>',
    )

    # 10. Kamera AR: Biru Lorong + bodi kamera Kertas + segitiga arah Kunyit
    icons["kamera-ar"] = wrap_icon(
        BIRU,
        f'<polygon points="24,42 42,42 48,31 72,31 78,42 96,42 96,86 24,86" fill="{KERTAS}"/>'
        f'<circle cx="60" cy="64" r="16" fill="{BIRU}"/>'
        f'<polygon points="60,52 50,71 70,71" fill="{KUNYIT}"/>',
    )

    # 11. Pindah lantai: Biru Lorong + 3 tumpukan lantai Kunyit, Bata, Kertas
    icons["pindah-lantai"] = wrap_icon(
        BIRU,
        f'<polygon points="32,29 76,27 77,45 31,46" fill="{KUNYIT}"/>'
        f'<polygon points="44,51 92,52 90,69 43,68" fill="{BATA}"/>'
        f'<polygon points="26,74 82,73 84,91 25,92" fill="{KERTAS}"/>',
    )

    return icons


def inline_tilted_icon(name: str, x: float, y: float, size: float, icons_map: dict[str, str]) -> str:
    """Sematkan ikon GSM miring sebagai nested <svg> tanpa duplikasi xmlns."""
    raw = icons_map[name]
    inner = raw.split('fill="none">', 1)[1].rsplit("</svg>", 1)[0]
    return f'<svg x="{x:.1f}" y="{y:.1f}" width="{size:.1f}" height="{size:.1f}" viewBox="0 0 120 120">{inner}</svg>'


# =============================================================================
# 3. MASTERPIECE COVER POSTER: MODERN SHOPPING MALL + BOTTOM-TO-TOP BLUEPRINT
# Gaya flat geometric architectural poster (Referensi PAKE INI.png) — NOL GRADIEN!
# =============================================================================
def draw_human(x: float, y: float, scale: float = 1.0, shirt: str = BIRU_900, bag: str = "") -> str:
    """Siluet manusia arsitektur flat (skala poster Referensi PAKE INI.png)."""
    s = scale
    out = [f'<g transform="translate({x:.1f},{y:.1f}) scale({s:.2f})">']
    out.append(f'<circle cx="0" cy="-26" r="4.2" fill="{BIRU_900}"/>')
    out.append(f'<polygon points="-4,-20 4,-20 5,-8 -5,-8" fill="{shirt}"/>')
    out.append(f'<polygon points="-4,-8 -1,-8 -2,0 -5,0" fill="{BIRU_900}"/>')
    out.append(f'<polygon points="1,-8 4,-8 6,0 3,0" fill="{BIRU_900}"/>')
    if bag:
        out.append(f'<rect x="5" y="-13" width="5" height="7" fill="{bag}"/>')
    out.append("</g>")
    return "".join(out)


def draw_wheelchair_visitor(x: float, y: float, scale: float = 1.0) -> str:
    """Siluet pengguna kursi roda inklusif skala arsitektur."""
    return (
        f'<g transform="translate({x:.1f},{y:.1f}) scale({scale:.2f})">'
        f'<circle cx="2" cy="-25" r="4.2" fill="{BIRU_900}"/>'
        f'<polygon points="-2,-19 6,-19 8,-10 -2,-10" fill="{BATA}"/>'
        f'<polyline points="2,-12 11,-12 14,-2" stroke="{BIRU_900}" stroke-width="3" fill="none"/>'
        f'<circle cx="0" cy="-6" r="7.5" stroke="{BIRU_900}" stroke-width="2.6" fill="{KERTAS}"/>'
        f'<circle cx="0" cy="-6" r="2.2" fill="{KUNYIT}"/>'
        f'<circle cx="13" cy="-2" r="2.4" fill="{BIRU_900}"/>'
        f"</g>"
    )


def draw_elderly_visitor(x: float, y: float, scale: float = 1.0) -> str:
    """Siluet lansia bertongkat skala arsitektur."""
    return (
        f'<g transform="translate({x:.1f},{y:.1f}) scale({scale:.2f})">'
        f'<circle cx="1" cy="-24" r="4" fill="{BIRU_900}"/>'
        f'<polygon points="-4,-19 4,-19 6,-7 -4,-7" fill="{KUNYIT_700}"/>'
        f'<line x1="-2" y1="-7" x2="-3" y2="0" stroke="{BIRU_900}" stroke-width="2.8"/>'
        f'<line x1="2" y1="-7" x2="4" y2="0" stroke="{BIRU_900}" stroke-width="2.8"/>'
        f'<line x1="8" y1="-14" x2="10" y2="0" stroke="{BIRU_900}" stroke-width="1.8"/>'
        f"</g>"
    )


def draw_flat_tree(x: float, y: float, scale: float = 1.0, accent: str = DAUN_LIGHT) -> str:
    """Pohon arsitektur flat 2-lapis gaya poster Referensi (PAKE INI).png."""
    return (
        f'<g transform="translate({x:.1f},{y:.1f}) scale({scale:.2f})">'
        f'<rect x="-3" y="-22" width="6" height="22" fill="{BIRU_900}"/>'
        f'<circle cx="-10" cy="-28" r="14" fill="{DAUN_DARK}"/>'
        f'<circle cx="10" cy="-26" r="13" fill="{DAUN}"/>'
        f'<circle cx="0" cy="-40" r="16" fill="{DAUN}"/>'
        f'<circle cx="-6" cy="-43" r="10" fill="{accent}"/>'
        f"</g>"
    )


def build_cover_mall_blueprint(icons_map: dict[str, str]) -> str:
    """
    MASTERPIECE POSTER ARSITEKTUR FLAT PENUH WARNA (viewBox 0 0 1200 1000):
    - Atas: Langit flat + 2 lapis skyline kota modern + awan geometris flat
    - Tengah: Mal Modern 4 Lantai Bertumpuk Dinamis (Skylight Kaca L4, Skybridge & Fasad Ritel
      Warna-Warni L3, Eskalator Silang + Poros Lift Kaca L2, Atrium & Ramp Aksesibel L1,
      Pepohonan Daun, 13 Siluet Pengunjung Inklusif)
    - Bawah: Blueprint Denah Lantai CAD Biru 900/Biru Lorong dengan kolom & dinding yang
      terekstrusi naik secara nyata menjadi struktur mal berwarna di atasnya!
    - Rute Navigasi Kontinu Bata/Kertas + 5 Ikon Pelat Miring Resmi GSM!
    """
    p: list[str] = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1000" fill="none">',
        build_embedded_svg_fonts_style(),
        # Warm paper backdrop top + flat sky block
        f'<rect x="0" y="0" width="1200" height="1000" fill="{KERTAS}"/>',
        # Stepped geometric flat sky window (like DHAKA SLUM / PARK evolutionary!)
        f'<polygon points="0,36 1200,12 1200,680 0,680" fill="{LANGIT}"/>',
        # Crisp flat geometric clouds (zero blur)
        f'<polygon points="48,92 215,92 232,74 318,74 332,92 385,92 385,112 48,112" fill="{KERTAS}"/>',
        f'<polygon points="790,62 930,62 948,44 1060,44 1078,62 1148,62 1148,84 790,84" fill="{WHITE}"/>',
        f'<polygon points="455,48 565,48 580,34 655,34 670,48 725,48 725,64 455,64" fill="{BIRU_100}"/>',
        # Sun disc flat Kunyit (warm afternoon sun like Color Pallete.png story!)
        f'<circle cx="1015" cy="118" r="34" fill="{KUNYIT}"/>',
        f'<circle cx="1015" cy="118" r="24" fill="{KUNYIT_100}"/>',
    ]

    # --- FAR SKYLINE LAYER 1 (Pale Blue flat silhouette) ---
    far_towers = [
        (0, 215, 76), (72, 165, 62), (130, 235, 78), (204, 150, 56),
        (256, 195, 72), (324, 130, 50), (370, 178, 84), (450, 112, 62),
        (508, 168, 70), (574, 140, 58), (628, 188, 78), (702, 118, 66),
        (764, 162, 60), (820, 205, 80), (896, 148, 66), (958, 185, 72),
        (1026, 158, 74), (1096, 196, 104),
    ]
    for tx, ty, tw in far_towers:
        p.append(f'<rect x="{tx}" y="{ty}" width="{tw}" height="{680 - ty}" fill="{LANGIT_PALE}"/>')

    # --- MID SKYLINE LAYER 2 (Mid Steel Blue + architectural spires & micro-windows) ---
    mid_towers = [
        (14, 260, 82, False), (106, 208, 64, True), (186, 280, 74, False),
        (280, 224, 62, False), (792, 218, 68, True), (878, 250, 78, False),
        (974, 210, 64, False), (1054, 248, 86, True), (1146, 286, 54, False),
    ]
    for tx, ty, tw, has_spire in mid_towers:
        p.append(f'<polygon points="{tx},{ty} {tx+tw},{ty-8} {tx+tw},680 {tx},680" fill="{LANGIT_MID}"/>')
        if has_spire:
            cx = tx + tw * 0.5
            p.append(f'<line x1="{cx:.1f}" y1="{ty-4}" x2="{cx:.1f}" y2="{ty-38}" stroke="{BIRU}" stroke-width="2.5"/>')
        # Rhythmic architectural micro-windows
        for wy in range(ty + 18, 390, 22):
            for wx in range(tx + 12, tx + tw - 14, 16):
                p.append(f'<rect x="{wx}" y="{wy}" width="7" height="10" fill="{BIRU_100}"/>')

    # =========================================================================
    # CENTERPIECE: MODERN 4-STORY SHOPPING MALL (CUTAWAY TERRACED ARCHITECTURE)
    # =========================================================================

    # --- L4: GRAND SKYLIGHT ATRIUM CANOPY & ROOFTOP GARDEN (y = 148..272) ---
    # Back roof wing dark navy shadow framing
    p.append(f'<polygon points="222,262 276,178 924,172 978,262" fill="{BIRU_900}"/>')
    # Skylight steel arch trapezoid dome center (x=365..835, y=148..258)
    p.append(f'<polygon points="362,258 432,150 768,148 838,258" fill="{BIRU_900}"/>')
    # Glass panels flat Langit + diagonal bright sky highlights
    p.append(f'<polygon points="378,250 440,162 760,160 822,250" fill="{LANGIT}"/>')
    p.append(f'<polygon points="418,250 472,162 528,162 478,250" fill="{BIRU_100}"/>')
    p.append(f'<polygon points="562,250 612,161 644,161 596,250" fill="{WHITE}"/>')
    p.append(f'<polygon points="690,250 734,161 756,161 716,250" fill="{BIRU_100}"/>')
    # Structural roof steel ribs (no gradient, razor-sharp architecture!)
    for rx_top, rx_bot in [(492, 456), (562, 540), (638, 660), (708, 744)]:
        p.append(f'<line x1="{rx_top}" y1="160" x2="{rx_bot}" y2="254" stroke="{BIRU_900}" stroke-width="5"/>')
    p.append(f'<line x1="406" y1="205" x2="794" y2="205" stroke="{BIRU_900}" stroke-width="4.5"/>')

    # L4 Left Rooftop Pavilion (Kunyit + shaded Kunyit 700 + antenna echoing Tumpuk!)
    p.append(f'<polygon points="184,264 358,258 358,196 196,202" fill="{KUNYIT}"/>')
    p.append(f'<polygon points="358,196 392,206 392,262 358,258" fill="{KUNYIT_700}"/>')
    p.append(f'<rect x="212" y="218" width="126" height="32" fill="{BIRU_900}"/>')
    for wx in range(220, 328, 28):
        p.append(f'<rect x="{wx}" y="222" width="20" height="24" fill="{KUNYIT_100}"/>')
    # Urban rooftop antenna on L4 Kunyit wing
    p.append(f'<path d="M238 200 V168 M238 172 L262 178 M245 174 V165 M252 176 V167 M259 178 V170" stroke="{BIRU_900}" stroke-width="3.2" stroke-linecap="square"/>')

    # L4 Right Rooftop Destination Pavilion (Bata + Bata 700 + warm glowing gallery)
    p.append(f'<polygon points="820,258 1004,264 996,192 820,186" fill="{BATA}"/>')
    p.append(f'<polygon points="1004,264 1036,274 1028,204 996,192" fill="{BATA_700}"/>')
    p.append(f'<rect x="840" y="206" width="138" height="44" fill="{BIRU_900}"/>')
    p.append(f'<rect x="846" y="212" width="58" height="34" fill="{KUNYIT_100}"/>')
    p.append(f'<rect x="912" y="212" width="58" height="34" fill="{KERTAS}"/>')
    # Rooftop garden trees on L4
    p.append(draw_flat_tree(334, 260, 0.72, DAUN_LIGHT))
    p.append(draw_flat_tree(808, 258, 0.76, KUNYIT))
    p.append(draw_flat_tree(1048, 280, 0.68, DAUN_LIGHT))

    # --- L3: TERRACED RETAIL GALLERIES, SKYBRIDGE & CULINARY WING (y = 262..414) ---
    # Main L3 Structural Floor Slab (Kertas + Kertas 200 underside)
    p.append(f'<polygon points="118,262 1082,262 1088,278 112,278" fill="{KERTAS}"/>')
    p.append(f'<polygon points="112,278 1088,278 1088,288 112,288" fill="{KERTAS_200}"/>')

    # Atrium Hollow Interior Back Wall (Deep Blue-Langit depth inside mall!)
    p.append(f'<rect x="366" y="288" width="468" height="392" fill="{BIRU_700}"/>')
    p.append(f'<rect x="394" y="288" width="412" height="392" fill="{BIRU_100}"/>')
    # Interior atrium back gallery arches / storefront dividers
    for ay in (398, 536):
        p.append(f'<rect x="394" y="{ay}" width="412" height="14" fill="{KERTAS}"/>')
        p.append(f'<rect x="394" y="{ay+14}" width="412" height="6" fill="{KERTAS_200}"/>')
        # Glass balustrade lines inside atrium
        p.append(f'<rect x="394" y="{ay-18}" width="412" height="18" fill="{LANGIT}" fill-opacity="0.72"/>')
        p.append(f'<line x1="394" y1="{ay-18}" x2="806" y2="{ay-18}" stroke="{BIRU_900}" stroke-width="2.5"/>')

    # L3 Left Wing: Stacked Bata & Jambu Retail Gallery (x=126..374, y=288..412)
    p.append(f'<polygon points="126,288 372,288 372,412 118,412" fill="{BATA}"/>')
    p.append(f'<polygon points="372,288 394,296 394,412 372,412" fill="{BATA_700}"/>')
    # Recessed Jambu Boutique Bay inside L3 Left
    p.append(f'<rect x="144" y="308" width="102" height="94" fill="{JAMBU}"/>')
    p.append(f'<rect x="154" y="324" width="82" height="70" fill="{KUNYIT_100}"/>')
    # Striped Shop Awning (Bata 700 + Kertas)
    for i in range(6):
        ax = 148 + i * 16
        ac = BATA_700 if i % 2 == 0 else KERTAS
        p.append(f'<polygon points="{ax},312 {ax+16},312 {ax+12},328 {ax-4},328" fill="{ac}"/>')
    # Bookstore Window Bay right half of L3 Left
    p.append(f'<rect x="260" y="308" width="96" height="94" fill="{BIRU_900}"/>')
    p.append(f'<rect x="268" y="316" width="80" height="78" fill="{KERTAS}"/>')
    # Crisp vertical mall sign fin on L3 Left
    p.append(f'<rect x="92" y="300" width="34" height="68" fill="{BIRU_900}"/>')
    p.append(f'<rect x="92" y="300" width="6" height="68" fill="{KUNYIT}"/>')
    p.append(f'<text x="112" y="330" fill="{KERTAS}" font-family="Atkinson Hyperlegible Mono, monospace" font-size="13" font-weight="700" text-anchor="middle">L3</text>')
    p.append(f'<text x="112" y="350" fill="{KUNYIT}" font-family="Atkinson Hyperlegible Mono, monospace" font-size="10" font-weight="700" text-anchor="middle">BOOK</text>')

    # L3 Right Wing: Stacked Kunyit & Jambu Culinary Terrace (x=826..1074, y=288..412)
    p.append(f'<polygon points="826,288 1076,288 1084,412 826,412" fill="{JAMBU}"/>')
    p.append(f'<polygon points="806,296 826,288 826,412 806,412" fill="{JAMBU_DARK}"/>')
    p.append(f'<rect x="844" y="306" width="110" height="96" fill="{KUNYIT}"/>')
    p.append(f'<rect x="854" y="320" width="90" height="74" fill="{KERTAS}"/>')
    # Hanging balcony greenery on L3 Right
    for gx in range(852, 1052, 28):
        p.append(f'<circle cx="{gx}" cy="408" r="10" fill="{DAUN}"/>')
        p.append(f'<circle cx="{gx+9}" cy="405" r="7" fill="{DAUN_LIGHT}"/>')
    # Right culinary bay
    p.append(f'<rect x="968" y="306" width="94" height="96" fill="{BIRU_900}"/>')
    p.append(f'<rect x="976" y="314" width="78" height="80" fill="{KUNYIT_100}"/>')
    # Vertical mall sign fin on L3 Right
    p.append(f'<rect x="1074" y="300" width="36" height="72" fill="{BATA}"/>')
    p.append(f'<text x="1092" y="330" fill="{KERTAS}" font-family="Atkinson Hyperlegible Mono, monospace" font-size="13" font-weight="700" text-anchor="middle">L3</text>')
    p.append(f'<text x="1092" y="350" fill="{KERTAS}" font-family="Atkinson Hyperlegible Mono, monospace" font-size="10" font-weight="700" text-anchor="middle">FOOD</text>')

    # ICONIC GLASS SKYBRIDGE SPANNING L3 ATRIUM (x=372..826, y=344..404)
    p.append(f'<rect x="372" y="388" width="454" height="16" fill="{KUNYIT}"/>')
    p.append(f'<rect x="372" y="404" width="454" height="8" fill="{KUNYIT_700}"/>')
    p.append(f'<rect x="372" y="352" width="454" height="36" fill="{LANGIT}" fill-opacity="0.65"/>')
    # Steel truss diagonals on skybridge
    p.append(f'<line x1="372" y1="352" x2="826" y2="352" stroke="{BIRU_900}" stroke-width="3.5"/>')
    for sx in range(392, 810, 48):
        p.append(f'<line x1="{sx}" y1="352" x2="{sx+24}" y2="388" stroke="{BIRU_900}" stroke-width="2.2"/>')
        p.append(f'<line x1="{sx+24}" y1="388" x2="{sx+48}" y2="352" stroke="{BIRU_900}" stroke-width="2.2"/>')

    # --- L2: RETAIL CONCOURSE, PANORAMIC GLASS ELEVATOR & CRISSCROSS ESCALATORS (y = 412..556) ---
    p.append(f'<polygon points="94,412 1106,412 1112,428 88,428" fill="{KERTAS}"/>')
    p.append(f'<polygon points="88,428 1112,428 1112,438 88,438" fill="{KERTAS_200}"/>')

    # L2 Left Wing: Vibrant Kunyit & Biru Lorong Tech/Fashion Gallery
    p.append(f'<polygon points="98,438 372,438 372,556 90,556" fill="{KUNYIT}"/>')
    p.append(f'<polygon points="372,438 394,446 394,556 372,556" fill="{KUNYIT_700}"/>')
    p.append(f'<rect x="116" y="454" width="118" height="90" fill="{BIRU}"/>')
    p.append(f'<rect x="126" y="464" width="98" height="72" fill="{LANGIT}"/>')
    p.append(f'<polygon points="134,536 168,464 192,464 158,536" fill="{BIRU_100}"/>')
    p.append(f'<rect x="248" y="454" width="108" height="90" fill="{BATA}"/>')
    p.append(f'<rect x="258" y="464" width="88" height="72" fill="{KERTAS}"/>')

    # L2 Right Wing: Deep Biru Lorong Flagship Store + Daun Emergency Stairwell Core!
    p.append(f'<polygon points="826,438 1004,438 1004,556 826,556" fill="{BIRU}"/>')
    p.append(f'<polygon points="806,446 826,438 826,556 806,556" fill="{BIRU_700}"/>')
    p.append(f'<rect x="842" y="454" width="144" height="90" fill="{KUNYIT_100}"/>')
    p.append(f'<rect x="842" y="454" width="144" height="18" fill="{BATA}"/>')
    for vx in (890, 938):
        p.append(f'<line x1="{vx}" y1="472" x2="{vx}" y2="544" stroke="{BIRU_900}" stroke-width="3"/>')

    # Right Edge Emergency Stairwell Core (ISO Daun #276B3B — L1 to L3!)
    p.append(f'<polygon points="1004,438 1104,438 1110,680 1004,680" fill="{DAUN}"/>')
    p.append(f'<rect x="1020" y="456" width="68" height="206" fill="{DAUN_DARK}"/>')
    # Stylized zig-zag emergency stairs inside green stairwell
    p.append(f'<polyline points="1032,650 1076,612 1032,574 1076,536 1032,498 1076,468" stroke="{KERTAS}" stroke-width="5.5" fill="none" stroke-linejoin="miter"/>')

    # CRISSCROSSING DIAGONAL ESCALATORS INSIDE CENTRAL ATRIUM (x=518..768, y=402..680)
    # Escalator 1 (L1 bottom-right -> L2 mid-left)
    p.append(f'<polygon points="752,680 712,680 544,548 584,548" fill="{KERTAS_200}"/>')
    p.append(f'<polygon points="742,680 712,680 544,548 574,548" fill="{BIRU_900}"/>')
    p.append(f'<line x1="748" y1="670" x2="578" y2="538" stroke="{KUNYIT}" stroke-width="5"/>')
    # Escalator 2 (L2 mid-left -> L3 upper-right)
    p.append(f'<polygon points="560,548 600,548 764,412 724,412" fill="{KERTAS_200}"/>')
    p.append(f'<polygon points="568,548 598,548 762,412 732,412" fill="{BIRU_900}"/>')
    p.append(f'<line x1="564" y1="538" x2="728" y2="402" stroke="{BATA}" stroke-width="5"/>')

    # PANORAMIC GLASS ELEVATOR SHAFT (Left-center atrium, x=416..498, y=262..680)
    p.append(f'<rect x="416" y="262" width="82" height="418" fill="{BIRU_900}"/>')
    p.append(f'<rect x="424" y="272" width="66" height="398" fill="{LANGIT}"/>')
    # Diagonal glass specular slice
    p.append(f'<polygon points="424,338 490,288 490,322 424,372" fill="{WHITE}"/>')
    p.append(f'<polygon points="424,522 490,472 490,502 424,552" fill="{BIRU_100}"/>')
    # Vertical steel elevator guide rails
    p.append(f'<line x1="444" y1="272" x2="444" y2="670" stroke="{BIRU_700}" stroke-width="2.5"/>')
    p.append(f'<line x1="470" y1="272" x2="470" y2="670" stroke="{BIRU_700}" stroke-width="2.5"/>')
    # Illuminated Kunyit Elevator Cabin ascending at L2.5!
    p.append(f'<rect x="430" y="454" width="54" height="62" fill="{KUNYIT}"/>')
    p.append(f'<rect x="436" y="462" width="42" height="40" fill="{KUNYIT_100}"/>')
    p.append(f'<rect x="430" y="454" width="54" height="8" fill="{BIRU_900}"/>')
    # Floor markers on shaft
    for ly, lbl in [(302, "L4"), (428, "L3"), (562, "L2"), (658, "L1")]:
        p.append(f'<rect x="424" y="{ly-14}" width="26" height="16" fill="{BIRU_900}"/>')
        p.append(f'<text x="437" y="{ly-2}" fill="{KUNYIT}" font-family="Atkinson Hyperlegible Mono, monospace" font-size="10.5" font-weight="700" text-anchor="middle">{lbl}</text>')

    # --- L1: GRAND ENTRANCE ATRIUM, RECEPTION & ACCESSIBLE RAMP (y = 556..684) ---
    p.append(f'<polygon points="74,556 1004,556 1004,572 70,572" fill="{KERTAS}"/>')
    p.append(f'<polygon points="70,572 1004,572 1004,580 70,580" fill="{KERTAS_200}"/>')

    # L1 Left Wing: Grand Open Concourse + Accessible Ramp
    p.append(f'<polygon points="76,580 394,580 394,684 68,684" fill="{BIRU}"/>')
    p.append(f'<rect x="96" y="596" width="128" height="88" fill="{KERTAS}"/>')
    p.append(f'<rect x="240" y="596" width="136" height="88" fill="{KUNYIT_100}"/>')
    # Accessible Wheelchair Ramp sloping cleanly into L1 Concourse
    p.append(f'<polygon points="96,684 268,684 268,656 140,684" fill="{BIRU_100}"/>')
    p.append(f'<line x1="138" y1="672" x2="268" y2="644" stroke="{KUNYIT}" stroke-width="4"/>')

    # L1 Center Reception / Info Island
    p.append(f'<rect x="520" y="638" width="118" height="46" fill="{BATA}"/>')
    p.append(f'<rect x="514" y="632" width="130" height="9" fill="{KERTAS}"/>')
    p.append(f'<text x="579" y="666" fill="{KERTAS}" font-family="Atkinson Hyperlegible Mono, monospace" font-size="13" font-weight="700" text-anchor="middle">ATRIUM L1</text>')

    # L1 Right Wing: Warm Jambu & Bata Flagship Entrance Portal
    p.append(f'<polygon points="806,580 1004,580 1004,684 806,684" fill="{BATA}"/>')
    p.append(f'<rect x="826" y="598" width="158" height="86" fill="{KERTAS}"/>')
    p.append(f'<rect x="854" y="616" width="102" height="68" fill="{BIRU_100}"/>')

    # Lush Flat Plaza Trees Flanking Mall Ground Level (Referensi PAKE INI.png)
    p.append(draw_flat_tree(48, 684, 1.05, DAUN_LIGHT))
    p.append(draw_flat_tree(94, 684, 0.78, KUNYIT))
    p.append(draw_flat_tree(1148, 684, 1.08, DAUN_LIGHT))
    p.append(draw_flat_tree(1106, 684, 0.80, DAUN_LIGHT))

    # --- 13 INCLUSIVE HUMAN SILHOUETTES ACROSS ALL 4 FLOORS ---
    p.append(draw_wheelchair_visitor(198, 668, 1.05))           # Wheelchair user on L1 ramp!
    p.append(draw_elderly_visitor(298, 682, 1.02))              # Elderly visitor with cane L1!
    p.append(draw_human(352, 682, 1.0, KUNYIT, BATA))           # Shopper L1
    p.append(draw_human(672, 682, 1.02, BIRU_900, KUNYIT))      # Visitor checking phone L1
    p.append(draw_human(882, 682, 0.98, BATA))                  # Visitor entering right portal
    p.append(draw_human(910, 682, 0.92, JAMBU))                 # Companion L1
    p.append(draw_human(186, 554, 0.92, BATA, KERTAS))          # L2 gallery visitor
    p.append(draw_human(314, 554, 0.92, BIRU_900))              # L2 visitor near lift
    p.append(draw_human(892, 554, 0.92, KUNYIT))                # L2 flagship shopper
    p.append(draw_human(510, 388, 0.88, BATA))                  # Walker on L3 skybridge
    p.append(draw_human(548, 388, 0.84, BIRU_900, KUNYIT))      # Companion on L3 skybridge
    p.append(draw_human(696, 388, 0.88, DAUN))                  # Walker on L3 skybridge
    p.append(draw_human(278, 260, 0.82, BATA))                  # L4 rooftop garden visitor

    # =========================================================================
    # BOTTOM-TO-TOP TRANSFORMATION: 2D CAD BLUEPRINT FLOORPLAN -> 3D MALL!
    # =========================================================================
    # Stepped architectural cutaway line separating real mall from deep CAD blueprint
    p.append(
        f'<polygon points="0,680 185,680 185,696 416,696 416,680 806,680 806,696 1004,696 1004,680 1200,680 1200,1000 0,1000" '
        f'fill="{BIRU_900}"/>'
    )
    # Secondary structural blueprint fill zone (Biru Lorong flat)
    p.append(f'<polygon points="56,724 1144,724 1180,968 20,968" fill="{BIRU}"/>')

    # Perspective-angled CAD Coordinate Grid inside Blueprint Floorplan
    for gx in range(80, 1140, 66):
        dx = (gx - 600) * 0.08
        p.append(f'<line x1="{gx:.1f}" y1="724" x2="{gx+dx:.1f}" y2="968" stroke="{LANGIT}" stroke-width="0.9" stroke-opacity="0.34"/>')
    for gy in range(748, 968, 36):
        p.append(f'<line x1="36" y1="{gy}" x2="1164" y2="{gy}" stroke="{LANGIT}" stroke-width="0.9" stroke-opacity="0.34"/>')

    # CAD Double-Wall Architectural Floorplan Rooms (matching exact mall wings above!)
    # Left Wing Room Block (R-101 & R-102)
    p.append(f'<polygon points="74,734 388,734 374,942 42,942" fill="{BIRU_700}" stroke="{LANGIT}" stroke-width="2.6"/>')
    p.append(f'<polygon points="86,746 376,746 364,844 64,844" fill="none" stroke="{KERTAS}" stroke-width="1.8"/>')
    p.append(f'<polygon points="64,844 224,844 212,930 54,930" fill="none" stroke="{KERTAS}" stroke-width="1.8"/>')
    # Door Swing Arcs (authentic architectural CAD symbols!)
    p.append(f'<path d="M224 844 A34 34 0 0 1 258 878 L224 878 Z" fill="{LANGIT}" fill-opacity="0.22" stroke="{KERTAS}" stroke-width="1.6"/>')
    p.append(f'<path d="M364 812 A32 32 0 0 1 396 844 L364 844 Z" fill="{LANGIT}" fill-opacity="0.22" stroke="{KERTAS}" stroke-width="1.6"/>')

    # Center Atrium CAD Concourse & Elevator Footprint (LIFT-01)
    p.append(f'<polygon points="416,734 498,734 494,826 410,826" fill="{BIRU_900}" stroke="{KUNYIT}" stroke-width="2.6"/>')
    p.append(f'<line x1="416" y1="734" x2="494" y2="826" stroke="{KUNYIT}" stroke-width="1.4" stroke-dasharray="6 4"/>')
    p.append(f'<line x1="498" y1="734" x2="410" y2="826" stroke="{KUNYIT}" stroke-width="1.4" stroke-dasharray="6 4"/>')
    # Central Atrium Polygon + Escalator CAD Footprint
    p.append(f'<polygon points="524,742 782,742 794,942 512,942" fill="none" stroke="{LANGIT}" stroke-width="2.2"/>')
    p.append(f'<rect x="556" y="758" width="194" height="58" fill="{BIRU_900}" stroke="{KERTAS}" stroke-width="1.6"/>')
    for ex in range(572, 742, 16):
        p.append(f'<line x1="{ex}" y1="758" x2="{ex}" y2="816" stroke="{LANGIT}" stroke-width="1.2"/>')

    # Right Wing Room Block (R-108 & Emergency Stair Core CAD)
    p.append(f'<polygon points="812,734 1004,734 1020,942 824,942" fill="{BIRU_700}" stroke="{LANGIT}" stroke-width="2.6"/>')
    p.append(f'<polygon points="1016,734 1126,734 1152,942 1032,942" fill="{DAUN_DARK}" stroke="{KERTAS}" stroke-width="2.2"/>')
    for sy in range(752, 928, 18):
        p.append(f'<line x1="1028" y1="{sy}" x2="1132" y2="{sy}" stroke="{KERTAS}" stroke-width="1.4"/>')

    # EXTRUSION MORPH RISERS: Vertical CAD projection columns rising from Blueprint straight into Real Mall!
    riser_xs = [74, 388, 416, 498, 806, 1004, 1104]
    for rx in riser_xs:
        p.append(f'<line x1="{rx}" y1="734" x2="{rx}" y2="626" stroke="{KUNYIT}" stroke-width="1.6" stroke-dasharray="6 4"/>')
        p.append(f'<circle cx="{rx}" cy="680" r="4.2" fill="{KUNYIT}"/>')
        p.append(f'<circle cx="{rx}" cy="734" r="3.6" fill="{KERTAS}"/>')

    # Blueprint CAD Dimension Lines & Atkinson Hyperlegible Mono Technical Labels
    p.append(f'<line x1="74" y1="976" x2="1126" y2="976" stroke="{LANGIT}" stroke-width="1.5"/>')
    p.append(f'<line x1="74" y1="968" x2="74" y2="984" stroke="{LANGIT}" stroke-width="1.5"/>')
    p.append(f'<line x1="1126" y1="968" x2="1126" y2="984" stroke="{LANGIT}" stroke-width="1.5"/>')
    p.append(f'<rect x="444" y="964" width="312" height="24" fill="{BIRU_900}"/>')
    p.append(f'<text x="600" y="981" fill="{KUNYIT}" font-family="Atkinson Hyperlegible Mono, monospace" font-size="13.5" font-weight="700" text-anchor="middle" letter-spacing="1.2">DENAH 2D CAD  ->  EKSTRUSI 3D ARAHIN  ·  48.0 M</text>')

    cad_labels = [
        (218, 798, "R-101 GALERI BARAT", KERTAS),
        (454, 786, "LIFT-01", KUNYIT),
        (652, 872, "L1-ATRIUM UTAMA · RUTE A*", KERTAS),
        (912, 842, "R-108 KORIDOR TIMUR", KERTAS),
        (1082, 842, "DARURAT", KERTAS),
    ]
    for lx, ly, ltxt, lcol in cad_labels:
        p.append(f'<text x="{lx}" y="{ly}" fill="{lcol}" font-family="Atkinson Hyperlegible Mono, monospace" font-size="12.5" font-weight="700" text-anchor="middle">{ltxt}</text>')

    # =========================================================================
    # CONTINUOUS ARAHIN NAVIGATION ROUTE THREAD (Bata framed in Kertas!)
    # Echoing Logo Tumpuk: L1 Blueprint Start -> Corridor -> Lift -> L3 Skybridge -> L4 Tujuan!
    # =========================================================================
    route_d = (
        "M 232 894 H 454 V 786 "       # Blueprint corridor to Lift-01
        "V 372 "                        # Straight up panoramic elevator shaft to L3
        "H 886 "                        # Across L3 Glass Skybridge to Right Wing
        "V 248"                         # Up to L4 Destination Pavilion!
    )
    # Thick Kertas casing + crisp Bata inner route line (ZERO gradient, high contrast!)
    p.append(f'<path d="{route_d}" stroke="{KERTAS}" stroke-width="16" stroke-linecap="square" stroke-linejoin="miter"/>')
    p.append(f'<path d="{route_d}" stroke="{BATA}" stroke-width="8.5" stroke-linecap="square" stroke-linejoin="miter"/>')
    # Waypoint nodes along the route (sharp architectural squares + Kunyit center)
    for wx, wy in [(454, 786), (454, 372), (886, 372)]:
        p.append(f'<rect x="{wx-9}" y="{wy-9}" width="18" height="18" fill="{KERTAS}"/>')
        p.append(f'<rect x="{wx-5}" y="{wy-5}" width="10" height="10" fill="{KUNYIT}"/>')

    # =========================================================================
    # 5 PROPORTIONAL OFFICIAL TILTED GSM SIGNPLATE ICONS (Simbol Aset.png)
    # =========================================================================
    # 1. Start node "Anda di sini" on L1 Blueprint
    p.append(inline_tilted_icon("anda-di-sini", 198, 860, 68, icons_map))
    # 2. Destination "Tujuan" (Bata) on L4 Right Pavilion
    p.append(inline_tilted_icon("tujuan", 852, 180, 72, icons_map))
    # 3. Wheelchair access near L1 accessible ramp
    p.append(inline_tilted_icon("kursi-roda", 122, 608, 52, icons_map))
    # 4. Voice AI on L2 Left gallery
    p.append(inline_tilted_icon("tanya-suara", 274, 474, 52, icons_map))
    # 5. AR Camera near L2/L3 right concourse + Emergency Exit (Daun) on stairwell
    p.append(inline_tilted_icon("kamera-ar", 888, 480, 52, icons_map))
    p.append(inline_tilted_icon("keluar-darurat", 1028, 392, 54, icons_map))

    p.append("</svg>")
    return "\n".join(p)


# =============================================================================
# 4. FLAT SKYLINE MOTIFS FOR HEADER, FOOTER & LEAN CANVAS (Echoing Lean Canvas.png)
# =============================================================================
def build_header_skyline() -> str:
    """Mini flat architectural skyline untuk Running Header kanan (NOL gradien)."""
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 44" fill="none">']
    # Back Langit layer
    for x, y, w in [(10, 18, 22), (38, 12, 18), (62, 20, 26), (94, 8, 20), (122, 16, 24), (154, 10, 22), (186, 18, 28), (222, 14, 24)]:
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{44-y}" fill="{LANGIT}"/>')
    # Mid Biru 100 & Biru Lorong colorful urban blocks
    blocks = [
        (20, 24, 20, BIRU_100), (46, 18, 22, BIRU), (74, 26, 18, BATA),
        (98, 14, 24, BIRU), (128, 22, 20, KUNYIT), (154, 18, 24, BIRU_900),
        (184, 24, 18, JAMBU), (208, 16, 26, BIRU), (238, 26, 18, DAUN),
    ]
    for x, y, w, col in blocks:
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{44-y}" fill="{col}"/>')
    # Tiny Kertas windows on dark blocks
    for wx, wy in [(52, 24), (58, 24), (52, 32), (104, 20), (112, 20), (104, 28), (112, 28), (160, 24), (168, 24), (214, 22), (222, 22)]:
        parts.append(f'<rect x="{wx}" y="{wy}" width="3.5" height="4.5" fill="{KERTAS}"/>')
    parts.append("</svg>")
    return "\n".join(parts)


def build_footer_skyline() -> str:
    """Siluet flat skyline berlapis (persis sudut kanan bawah ARKAVVV.zip/Lean Canvas.png)."""
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 56" fill="none">']
    # Back Langit tier
    for x, y, w in [(8, 22, 28), (44, 14, 24), (76, 26, 32), (116, 10, 26), (150, 20, 34), (192, 8, 28), (228, 18, 30), (266, 12, 34), (308, 22, 44)]:
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{56-y}" fill="{LANGIT}"/>')
    # Front Biru Lorong & GSM color accent blocks
    front = [
        (0, 34, 24, BIRU), (28, 26, 28, BIRU), (62, 32, 22, BATA),
        (90, 20, 30, BIRU_900), (126, 28, 26, BIRU), (158, 22, 22, KUNYIT),
        (186, 18, 32, BIRU), (224, 30, 24, JAMBU), (254, 22, 30, BIRU_900),
        (290, 28, 26, BIRU), (322, 24, 38, DAUN),
    ]
    for x, y, w, col in front:
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{56-y}" fill="{col}"/>')
    # Rhythmic Kertas micro windows
    for wx in (34, 42, 96, 104, 112, 132, 140, 194, 202, 260, 268, 296, 304):
        parts.append(f'<rect x="{wx}" y="34" width="4" height="6" fill="{KERTAS}"/>')
        parts.append(f'<rect x="{wx}" y="44" width="4" height="6" fill="{KERTAS}"/>')
    parts.append("</svg>")
    return "\n".join(parts)


# =============================================================================
# 5. FOUR FLAT GSM VECTOR VIGNETTES FOR LEAN CANVAS (Replacing Empty Placeholders!)
# =============================================================================
def build_vignette_corridor() -> str:
    """Vignette 1 (Problem): Koridor gedung membingungkan + rambu bertumpuk."""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 112" fill="none">
  {build_embedded_svg_fonts_style()}
  <rect width="260" height="112" fill="{KERTAS}"/>
  <!-- Perspective corridor walls -->
  <polygon points="0,0 78,24 78,86 0,112" fill="{BIRU_100}"/>
  <polygon points="260,0 182,24 182,86 260,112" fill="{KERTAS_200}"/>
  <rect x="78" y="24" width="104" height="62" fill="{LANGIT}"/>
  <polygon points="0,112 78,86 182,86 260,112" fill="{BIRU_100}"/>
  <!-- Confusing stacked hanging signboards -->
  <line x1="106" y1="0" x2="106" y2="28" stroke="{BIRU_900}" stroke-width="2"/>
  <line x1="154" y1="0" x2="154" y2="28" stroke="{BIRU_900}" stroke-width="2"/>
  <rect x="86" y="16" width="88" height="14" fill="{BIRU}"/>
  <rect x="92" y="21" width="38" height="4" fill="{KERTAS}"/>
  <polygon points="164,23 156,19 156,27" fill="{KUNYIT}"/>
  <rect x="94" y="33" width="76" height="12" fill="{BATA}"/>
  <polygon points="100,39 108,35 108,43" fill="{KERTAS}"/>
  <rect x="114" y="37" width="46" height="4" fill="{KERTAS}"/>
  <!-- Door portals left & right -->
  <polygon points="20,34 52,40 52,92 20,102" fill="{BIRU}"/>
  <polygon points="240,34 208,40 208,92 240,102" fill="{BATA}"/>
  <!-- Confused visitor silhouette + question badge -->
  {draw_human(130, 98, 1.15, BIRU_900, KUNYIT)}
  <polygon points="148,54 168,52 166,72 146,71" fill="{KUNYIT}"/>
  <text x="157" y="66" fill="{BIRU_900}" font-family="Hubot Sans, sans-serif" font-size="13" font-weight="900" text-anchor="middle">?</text>
  <!-- Weak GPS crossed signal badge (generous horizontal room so GPS -61dB never clips) -->
  <rect x="6" y="7" width="66" height="17" fill="{BATA_700}"/>
  <text x="39" y="18.5" fill="{WHITE}" font-family="Atkinson Hyperlegible Mono, monospace" font-size="8.2" font-weight="700" text-anchor="middle">GPS -61dB</text>
</svg>"""


def build_vignette_phone() -> str:
    """Vignette 2 (UVP Hero): Layar ponsel ARAHIN di atas latar Biru Lorong."""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" fill="none">
  {build_embedded_svg_fonts_style()}
  <rect width="240" height="160" fill="{BIRU_700}"/>
  <!-- Architectural grid lines behind phone -->
  <line x1="0" y1="36" x2="240" y2="36" stroke="{LANGIT}" stroke-opacity="0.22" stroke-width="1"/>
  <line x1="0" y1="80" x2="240" y2="80" stroke="{LANGIT}" stroke-opacity="0.22" stroke-width="1"/>
  <line x1="0" y1="124" x2="240" y2="124" stroke="{LANGIT}" stroke-opacity="0.22" stroke-width="1"/>
  <!-- Phone Frame (sharp industrial GSM aesthetic) -->
  <rect x="64" y="8" width="112" height="146" fill="{BIRU_900}"/>
  <rect x="70" y="16" width="100" height="130" fill="{KERTAS}"/>
  <!-- Browser URL Bar (Mobile-First Web!) -->
  <rect x="70" y="16" width="100" height="15" fill="{BIRU}"/>
  <text x="120" y="26.5" fill="{KERTAS}" font-family="Atkinson Hyperlegible Mono, monospace" font-size="7.2" font-weight="700" text-anchor="middle">arahin.app/r-402</text>
  <!-- Indoor 2D/3D Map View inside screen -->
  <rect x="76" y="36" width="40" height="28" fill="{LANGIT}"/>
  <rect x="122" y="36" width="42" height="28" fill="{BIRU_100}"/>
  <rect x="76" y="76" width="38" height="32" fill="{KERTAS_200}"/>
  <rect x="126" y="76" width="38" height="32" fill="{KUNYIT_100}"/>
  <!-- Continuous Bata A* Route inside phone -->
  <path d="M88 100 H118 V50 H144" stroke="{BATA}" stroke-width="4.5" stroke-linecap="square" stroke-linejoin="miter"/>
  <circle cx="88" cy="100" r="5" fill="{KUNYIT}"/>
  <circle cx="88" cy="100" r="2.2" fill="{BIRU_900}"/>
  <!-- Destination pin Bata -->
  <polygon points="136,42 153,41 152,57 137,56" fill="{BATA}"/>
  <circle cx="144.5" cy="49" r="3" fill="{KERTAS}"/>
  <!-- Bottom AR Direction Banner inside phone -->
  <rect x="74" y="116" width="92" height="24" fill="{BIRU_900}"/>
  <rect x="78" y="121" width="14" height="14" fill="{DAUN}"/>
  <polygon points="85,123 89,131 81,131" fill="{KERTAS}"/>
  <text x="97" y="127" fill="{KERTAS}" font-family="Plus Jakarta Sans, sans-serif" font-size="6.8" font-weight="700">Lurus 18m · L4</text>
  <text x="97" y="136" fill="{KUNYIT}" font-family="Atkinson Hyperlegible Mono, monospace" font-size="6.2" font-weight="700">R-402 TUJUAN</text>
</svg>"""


def build_vignette_qr_standee() -> str:
    """Vignette 3 (Channels): Kartu Standee QR & Tautan WhatsApp ARAHIN."""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 112" fill="none">
  {build_embedded_svg_fonts_style()}
  <rect width="260" height="112" fill="{KERTAS}"/>
  <!-- Desk/Wall strip -->
  <rect x="0" y="92" width="260" height="20" fill="{KERTAS_200}"/>
  <!-- Standee Base -->
  <polygon points="48,96 154,96 148,88 54,88" fill="{BIRU_900}"/>
  <!-- Standee Card -->
  <rect x="56" y="10" width="90" height="78" fill="{WHITE}" stroke="{BIRU}" stroke-width="2.5"/>
  <rect x="56" y="10" width="90" height="18" fill="{BIRU}"/>
  <text x="101" y="22" fill="{KERTAS}" font-family="Hubot Sans, sans-serif" font-size="9.5" font-weight="900" text-anchor="middle">ARAHIN</text>
  <!-- Crisp Flat QR Pattern -->
  <rect x="78" y="34" width="46" height="46" fill="{KERTAS}"/>
  <rect x="82" y="38" width="12" height="12" fill="{BIRU_900}"/>
  <rect x="85" y="41" width="6" height="6" fill="{KERTAS}"/>
  <rect x="108" y="38" width="12" height="12" fill="{BIRU_900}"/>
  <rect x="111" y="41" width="6" height="6" fill="{KERTAS}"/>
  <rect x="82" y="64" width="12" height="12" fill="{BIRU_900}"/>
  <rect x="85" y="67" width="6" height="6" fill="{KERTAS}"/>
  <rect x="98" y="54" width="8" height="8" fill="{BATA}"/>
  <rect x="110" y="56" width="8" height="8" fill="{KUNYIT}"/>
  <rect x="102" y="66" width="14" height="8" fill="{BIRU_900}"/>
  <!-- WhatsApp Share Bubble right side -->
  <rect x="162" y="20" width="86" height="46" fill="{DAUN}"/>
  <polygon points="162,56 152,66 170,66" fill="{DAUN}"/>
  <text x="205" y="37" fill="{KERTAS}" font-family="Plus Jakarta Sans, sans-serif" font-size="8.2" font-weight="700" text-anchor="middle">Bagikan Tautan</text>
  <rect x="170" y="44" width="70" height="14" fill="{KERTAS}"/>
  <text x="205" y="53.5" fill="{BIRU_900}" font-family="Atkinson Hyperlegible Mono, monospace" font-size="7.2" font-weight="700" text-anchor="middle">arahin.app/poli</text>
</svg>"""


def build_vignette_visitors() -> str:
    """Vignette 4 (Customer Segments): Pengunjung inklusif (kursi roda, lansia, mahasiswa)."""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 108" fill="none">
  <rect width="260" height="108" fill="{KERTAS}"/>
  <!-- Stylized hospital/campus building backdrop -->
  <rect x="14" y="18" width="64" height="68" fill="{LANGIT}"/>
  <rect x="84" y="10" width="74" height="76" fill="{BIRU_100}"/>
  <rect x="164" y="24" width="82" height="62" fill="{BATA_100}"/>
  <!-- Hospital cross + campus blocks -->
  <rect x="38" y="28" width="16" height="5" fill="{BATA}"/>
  <rect x="43.5" y="22.5" width="5" height="16" fill="{BATA}"/>
  <rect x="96" y="24" width="16" height="12" fill="{BIRU}"/>
  <rect x="120" y="24" width="16" height="12" fill="{BIRU}"/>
  <rect x="96" y="44" width="16" height="12" fill="{KUNYIT}"/>
  <rect x="120" y="44" width="16" height="12" fill="{BIRU}"/>
  <!-- Promenade Floor -->
  <rect x="0" y="86" width="260" height="22" fill="{KERTAS_200}"/>
  <line x1="0" y1="86" x2="260" y2="86" stroke="{BIRU}" stroke-width="2.5"/>
  <!-- Tree & Diverse Inclusive Visitors -->
  {draw_flat_tree(234, 86, 0.72, DAUN_LIGHT)}
  {draw_wheelchair_visitor(56, 88, 1.15)}
  {draw_elderly_visitor(114, 90, 1.12)}
  {draw_human(158, 90, 1.12, BIRU, KUNYIT)}
  {draw_human(192, 90, 1.06, BATA)}
</svg>"""


def main() -> None:
    GSM_DIR.mkdir(parents=True, exist_ok=True)
    ICONS_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Logo Tumpuk (Light & Dark)
    (GSM_DIR / "logo-tumpuk-light.svg").write_text(build_logo_tumpuk(dark_bg=False), encoding="utf-8")
    (GSM_DIR / "logo-tumpuk-dark.svg").write_text(build_logo_tumpuk(dark_bg=True), encoding="utf-8")

    # 2. 11 Official Tilted GSM Icons
    icons_map = build_all_icons()
    for name, svg in icons_map.items():
        (ICONS_DIR / f"{name}.svg").write_text(svg, encoding="utf-8")

    # 3. Masterpiece Cover Art (Modern Shopping Mall + Bottom-to-Top Blueprint)
    (GSM_DIR / "cover-mall-blueprint.svg").write_text(
        build_cover_mall_blueprint(icons_map), encoding="utf-8"
    )

    # 4. Header & Footer Flat Skylines
    (GSM_DIR / "header-skyline.svg").write_text(build_header_skyline(), encoding="utf-8")
    (GSM_DIR / "footer-skyline.svg").write_text(build_footer_skyline(), encoding="utf-8")

    # 5. Four Lean Canvas Flat Vector Vignettes
    (GSM_DIR / "vignette-corridor.svg").write_text(build_vignette_corridor(), encoding="utf-8")
    (GSM_DIR / "vignette-phone.svg").write_text(build_vignette_phone(), encoding="utf-8")
    (GSM_DIR / "vignette-qr-standee.svg").write_text(build_vignette_qr_standee(), encoding="utf-8")
    (GSM_DIR / "vignette-visitors.svg").write_text(build_vignette_visitors(), encoding="utf-8")

    print(f"Generated {len(icons_map) + 9} official flat GSM SVG assets in {GSM_DIR}")


if __name__ == "__main__":
    main()
