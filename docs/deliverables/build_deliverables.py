#!/usr/bin/env python3
"""
ARAHIN Editorial 3-Pass PDF Build & Compliance Verification Engine (Official GSM Edition)
Kompetisi : Hackvidia Arkavidia 11.0 HMIF ITB
Subtema   : AI for Inclusive Access

100% Patuh Graphic Standard Manual (ARKAVVV.zip):
  - Warna flat murni tanpa gradien (#22468C, #121F3D, #D2532B, #F0B232, #F4EDE0, #276B3B, #A9C9E8, #E58A9B)
  - Logo resmi Tumpuk + wordmark Hubot Sans Condensed Black
  - 300 DPI Header & Footer Band PNG hasil Chromium (Hubot Sans, Plus Jakarta Sans, Atkinson Hyperlegible Mono)
  - Font asli Windows Times New Roman 12pt spasi 1,5 margin 25.4mm pada 10 halaman isi & Daftar Pustaka

Pipeline 3-Pass Deterministik (Chromium Playwright Native Windows + pypdf + PyMuPDF):
  Pass 1 : templates/cover.html        -> cover.pdf    (A4 full-bleed, margin 0)
  Pass 2 : NamaTim_Proposal.html       -> body.pdf     (A4, margin 25.4mm, tepat 10 halaman)
  Pass 3 : templates/appendix.html     -> appendix.pdf (A4, margin 25.4mm, 2 halaman L-1, L-2)
  Merge  : cover + body + appendix     -> <Prefix>_Proposal.pdf (13 halaman)
  Bonus  : NamaTim_LeanCanvas.html     -> <Prefix>_LeanCanvas.pdf (A4 Landscape tepat 1 halaman)
"""

from __future__ import annotations

import argparse
import base64
import html
import re
import sys
import tempfile
from pathlib import Path

import fitz  # PyMuPDF
from pypdf import PdfReader
from playwright.sync_api import sync_playwright

DELIVERABLES_DIR = Path(__file__).resolve().parent
DOCS_DIR = DELIVERABLES_DIR.parent
ASSETS_DIR = DOCS_DIR / "assets"
LOGOS_DIR = ASSETS_DIR / "logos"
GSM_DIR = ASSETS_DIR / "gsm"
BANDS_DIR = GSM_DIR / "bands"
FONTS_DIR = ASSETS_DIR / "fonts"
TEMPLATES_DIR = DELIVERABLES_DIR / "templates"


def encode_file_b64(path: Path) -> str:
    data = path.read_bytes()
    ext = path.suffix.lower().lstrip(".")
    mime_map = {
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "png": "image/png",
        "svg": "image/svg+xml",
        "woff2": "font/woff2",
    }
    mime = mime_map.get(ext, f"application/{ext}")
    return f"data:{mime};base64,{base64.b64encode(data).decode('ascii')}"


def ensure_gsm_bands(team_name: str) -> None:
    """Pastikan 300 DPI GSM band PNG & 6 balon warna per halaman tersedia serta sinkron dengan --team."""
    required = [
        BANDS_DIR / "cover-bg.png",
        BANDS_DIR / "header-band.png",
        BANDS_DIR / "header-band-appendix.png",
        BANDS_DIR / "footer-band.png",
        *[BANDS_DIR / f"balloon-{k}.png" for k in range(6)],
    ]
    team_stamp_path = BANDS_DIR / ".footer_team"
    current_team = team_stamp_path.read_text(encoding="utf-8").strip() if team_stamp_path.exists() else ""

    missing_any = any(not p.exists() for p in required)
    team_changed = current_team != team_name.strip()

    if missing_any or team_changed:
        sys.path.insert(0, str(DELIVERABLES_DIR))
        import build_gsm_bands

        build_gsm_bands.build_all_bands(
            team_name=team_name,
            footer_only=(not missing_any and team_changed),
        )


def build_atkinson_font_css() -> str:
    """Sematkan Atkinson Hyperlegible Mono WOFF2 sebagai Base64 khusus angka halaman live."""
    atkinson = encode_file_b64(FONTS_DIR / "atkinson-hyperlegible-mono.woff2")
    return f"""
  @font-face {{
    font-family: "Atkinson Hyperlegible Mono";
    src: url("{atkinson}") format("woff2");
    font-weight: 400 700;
    font-style: normal;
  }}"""


def build_header_template(appendix: bool = False) -> str:
    """
    Running Header 300 DPI Flat GSM (210mm x 19mm) di dalam zona margin atas 25.4mm.
    KRITIS: html, body, #header wajib background: transparent !important agar Chromium tidak
    menimpa isi halaman dengan latar putih polos!
    """
    band_name = "header-band-appendix.png" if appendix else "header-band.png"
    hdr_b64 = encode_file_b64(BANDS_DIR / band_name)

    return f"""
<style>
  html, body, #header {{
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
    background: transparent !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }}
  .hdr-wrap {{
    position: relative;
    width: 100%;
    margin: 0;
    padding: 0;
    overflow: hidden;
    background: transparent;
    line-height: 0;
  }}
  .hdr-wrap img {{
    width: calc(100% + 2px);
    max-width: none;
    margin-left: -1px;
    height: auto;
    display: block;
  }}
</style>
<div class="hdr-wrap">
  <img src="{hdr_b64}" alt="" />
</div>
""".strip()


def build_footer_template(page_prefix: str = "") -> str:
    """
    Running Footer 300 DPI Flat GSM (210mm x 15mm) + live <span class="pageNumber"></span>
    terkunci secara persentase matematis tepat di pusat pelat miring Kertas #F4EDE0
    (x = 17.16..18.51 cm -> 81.714%..88.143%, y = 0.52..1.16 cm -> 34.667%..77.333%).
    """
    font_css = build_atkinson_font_css()
    ftr_b64 = encode_file_b64(BANDS_DIR / "footer-band.png")
    prefix_esc = html.escape(page_prefix)

    return f"""
<style>
  {font_css}
  html, body, #footer {{
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
    background: transparent !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }}
  .ftr-wrap {{
    position: relative;
    width: 100%;
    margin: 0;
    padding: 0;
    overflow: hidden;
    background: transparent;
    line-height: 0;
  }}
  .ftr-wrap img {{
    width: calc(100% + 2px);
    max-width: none;
    margin-left: -1px;
    height: auto;
    display: block;
  }}
  /* Live page number terkunci dead-center di dalam keranjang balon udara 3D (x=184.5mm, y=14.8..19.8mm dari 21.5mm!) */
  .ftr-page-num {{
    position: absolute;
    left: 84.905%;
    width: 5.905%;
    top: 68.837%;
    height: 23.256%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: "Atkinson Hyperlegible Mono", "Consolas", "Courier New", monospace;
    font-size: 8.8pt;
    font-weight: 700;
    line-height: 1;
    color: #121F3D;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
  }}
</style>
<div class="ftr-wrap">
  <img src="{ftr_b64}" alt="" />
  <div class="ftr-page-num"><span>{prefix_esc}</span><span class="pageNumber"></span></div>
</div>
""".strip()


def render_pdf_pass(
    browser,
    html_path: Path,
    pdf_out: Path,
    *,
    landscape: bool = False,
    margin_mm: float = 25.4,
    display_header_footer: bool = False,
    header_html: str = "",
    footer_html: str = "",
) -> None:
    page = browser.new_page()
    try:
        page.goto(html_path.resolve().as_uri(), wait_until="networkidle")
        page.evaluate("async () => { await document.fonts.ready; }")
        page.emulate_media(media="print")
        m_str = f"{margin_mm}mm"
        page.pdf(
            path=str(pdf_out),
            format="A4",
            landscape=landscape,
            print_background=True,
            prefer_css_page_size=not display_header_footer,
            margin={
                "top": m_str,
                "right": m_str,
                "bottom": m_str,
                "left": m_str,
            },
            display_header_footer=display_header_footer,
            header_template=header_html if display_header_footer else "",
            footer_template=footer_html if display_header_footer else "",
        )
    finally:
        page.close()


def stamp_per_page_balloons(pdf_path: Path) -> None:
    """Tempelkan balon udara 3D warna berbeda di tiap halaman isi & lampiran (p2..p13)
    terkunci presisi 0.00mm langsung ke koordinat aktual footer-band.png hasil Chromium!"""
    doc = fitz.open(str(pdf_path))
    balloon_paths = [BANDS_DIR / f"balloon-{k}.png" for k in range(6)]

    for idx in range(1, len(doc)):  # Skip Cover (idx=0); stamp Body 1..10 & Appendix L-1..L-2
        page = doc[idx]
        # Segel celah subpiksel kanan Chromium (595.28pt Form XObject clip vs 595.92pt @page) pada pita header
        hdr_base_y = 1.62 * 72.0 / 25.4
        hdr_rule_h = 0.045 * 72.0 / 25.4
        pw = page.rect.width
        page.draw_rect(
            fitz.Rect(pw - 1.5, 0.0, pw + 0.5, hdr_base_y),
            color=None,
            fill=(21 / 255.0, 27 / 255.0, 60 / 255.0),
            overlay=True,
        )
        page.draw_rect(
            fitz.Rect(pw - 1.5, hdr_base_y, pw + 0.5, hdr_base_y + hdr_rule_h),
            color=None,
            fill=(232 / 255.0, 222 / 255.0, 203 / 255.0),
            overlay=True,
        )
        # Temukan rect aktual footer-band.png (gambar paling bawah yang menempel lebar penuh halaman)
        ftr_rect = None
        for info in page.get_image_info(xrefs=True):
            r = fitz.Rect(info["bbox"])
            if r.width > page.rect.width * 0.85 and r.y1 > page.rect.height * 0.90:
                if ftr_rect is None or r.y1 > ftr_rect.y1:
                    ftr_rect = r

        if ftr_rect is None:
            # Fallback matematis persis A4 bottom 21.5mm
            fh_pt = 21.5 * 72.0 / 25.4
            ftr_rect = fitz.Rect(0, page.rect.height - fh_pt, page.rect.width, page.rect.height)

        fw, fh = ftr_rect.width, ftr_rect.height
        b_rect = fitz.Rect(
            ftr_rect.x0 + fw * (17.35 / 21.00),
            ftr_rect.y0 + fh * (0.00 / 2.15),
            ftr_rect.x0 + fw * (19.55 / 21.00),
            ftr_rect.y0 + fh * (1.35 / 2.15),
        )
        b_png = balloon_paths[(idx - 1) % len(balloon_paths)]
        page.insert_image(b_rect, filename=str(b_png), overlay=True)

    # Simpan atomik lewat file sementara agar fitz menulis ulang bersih
    tmp_out = pdf_path.with_suffix(".stamped.pdf")
    doc.save(str(tmp_out), garbage=3, deflate=True)
    doc.close()
    tmp_out.replace(pdf_path)


def merge_pdfs(pdf_paths: list[Path], output_path: Path) -> None:
    """Gabungkan PDF via PyMuPDF dan pertahankan tautan eksternal + internal (#ref-N)."""
    merged = fitz.open()
    pending_named: list[tuple[int, fitz.Rect, str, int]] = []
    for p in pdf_paths:
        src = fitz.open(str(p))
        offset = len(merged)
        for i in range(len(src)):
            for lnk in src[i].get_links():
                nd = lnk.get("nameddest", "")
                if lnk.get("kind") == fitz.LINK_NAMED and nd and "page" in lnk and lnk["page"] >= 0:
                    pending_named.append(
                        (offset + i, fitz.Rect(lnk["from"]), nd, offset + lnk["page"])
                    )
        merged.insert_pdf(src, links=True)
        src.close()

    # Konversi LINK_NAMED (#ref-N) menjadi LINK_GOTO eksplisit pada halaman tujuan yang benar
    ref_coords: dict[str, tuple[int, float]] = {}
    for src_page_idx, from_rect, nd, dest_page_idx in pending_named:
        if nd not in ref_coords:
            ref_num = nd.replace("ref-", "") if nd.startswith("ref-") else nd
            probe = f"[{ref_num}]"
            y_target = 72.0
            if 0 <= dest_page_idx < len(merged):
                hits = [r for r in merged[dest_page_idx].search_for(probe) if r.x0 < 100.0]
                if hits:
                    y_target = max(54.0, hits[0].y0 - 10.0)
            ref_coords[nd] = (dest_page_idx, y_target)
        tgt_page, tgt_y = ref_coords[nd]
        if 0 <= src_page_idx < len(merged) and 0 <= tgt_page < len(merged):
            merged[src_page_idx].insert_link(
                {
                    "kind": fitz.LINK_GOTO,
                    "from": from_rect,
                    "page": tgt_page,
                    "to": fitz.Point(72.0, tgt_y),
                }
            )

    merged.set_metadata(
        {
            "title": "ARAHIN - Proposal Hackvidia Arkavidia 11.0 HMIF ITB",
            "subject": "Sistem Navigasi Ruang Dalam Berbasis Computer Vision, Voice AI, dan Augmented Reality",
            "keywords": "ARAHIN, Hackvidia, Arkavidia 11.0, HMIF ITB, AI for Inclusive Access",
        }
    )
    merged.save(str(output_path), garbage=3, deflate=True)
    merged.close()


def attach_pdf_bookmarks(pdf_path: Path, body_html: Path, appendix_html: Path | None = None) -> list[list]:
    """Bangkitkan daftar isi bookmark PDF (Outline) otomatis untuk seluruh Bab, Subbab, Daftar Pustaka, & Lampiran."""
    def _extract_headings(src: Path, pattern: str, fixed_level: int | None = None) -> list[tuple[int, str]]:
        txt = src.read_text(encoding="utf-8")
        out: list[tuple[int, str]] = []
        for m in re.finditer(pattern, txt, flags=re.S):
            if fixed_level is not None:
                lvl = fixed_level
                raw = m.group(1)
            else:
                tag_lvl = int(m.group(1))
                raw = m.group(3)
                lvl = 1 if tag_lvl == 1 else 2
            clean = html.unescape(re.sub(r"<[^>]+>", "", raw)).strip()
            clean = re.sub(r"\s+", " ", clean)
            if clean:
                out.append((lvl, clean))
        return out

    items: list[tuple[int, str]] = []
    if body_html.exists():
        items.extend(
            _extract_headings(
                body_html,
                r'<h([12])\s+class="(bab(?:\s+first)?|subbab)"[^>]*>(.*?)</h\1>',
            )
        )
    if appendix_html and appendix_html.exists():
        items.extend(
            _extract_headings(
                appendix_html,
                r'<h1\s+class="lamp-title"[^>]*>(.*?)</h1>',
                fixed_level=1,
            )
        )

    doc = fitz.open(str(pdf_path))
    toc: list[list] = [[1, "Sampul Proposal", 1, 0.0]]
    cursor_idx = 1
    for lvl, title in items:
        found = False
        probe = title[:42]
        for idx in range(cursor_idx, len(doc)):
            hits = doc[idx].search_for(probe)
            # Abaikan match di running header/footer (y < 58 pt atau y > 790 pt)
            valid = [h for h in hits if 58.0 <= h.y0 <= 785.0]
            if valid:
                y_dest = max(54.0, valid[0].y0 - 8.0)
                toc.append([lvl, title, idx + 1, y_dest])
                cursor_idx = idx
                found = True
                break
        if not found:
            toc.append([lvl, title, min(cursor_idx + 1, len(doc)), 72.0])

    doc.set_toc(toc)
    tmp_out = pdf_path.with_suffix(".toc.pdf")
    doc.save(str(tmp_out), garbage=3, deflate=True)
    doc.close()
    tmp_out.replace(pdf_path)
    return toc


def audit_pdf(
    pdf_path: Path,
    *,
    check_body_pages: list[int] | None = None,
    expected_max_body_pages: int = 10,
    preview_dir: Path | None = None,
    preview_prefix: str = "page",
    dpi: int = 200,
) -> dict:
    doc = fitz.open(str(pdf_path))
    report = {
        "file": str(pdf_path),
        "total_pages": len(doc),
        "toc_count": len(doc.get_toc()),
        "link_count": sum(len(pg.get_links()) for pg in doc),
        "liberation_hits": [],
        "tnr_pages": [],
        "margin_violations": [],
        "size_violations": [],
        "previews": [],
    }

    if preview_dir:
        preview_dir.mkdir(parents=True, exist_ok=True)

    pt_to_mm = 25.4 / 72.0

    for idx, page in enumerate(doc):
        pno = idx + 1
        w_mm = round(page.rect.width * pt_to_mm, 2)
        h_mm = round(page.rect.height * pt_to_mm, 2)
        is_a4_p = abs(w_mm - 210.0) <= 0.6 and abs(h_mm - 297.0) <= 0.6
        is_a4_l = abs(w_mm - 297.0) <= 0.6 and abs(h_mm - 210.0) <= 0.6
        if not (is_a4_p or is_a4_l):
            report["size_violations"].append((pno, w_mm, h_mm))

        fonts = [f[3] for f in page.get_fonts(full=True)]
        if any("Liberation" in fn for fn in fonts):
            report["liberation_hits"].append((pno, [fn for fn in fonts if "Liberation" in fn]))
        if any("TimesNewRoman" in fn or "Times-Roman" in fn for fn in fonts):
            report["tnr_pages"].append(pno)

        if check_body_pages and pno in check_body_pages:
            blocks = page.get_text("blocks")
            min_x, max_x, min_y, max_y = 999.0, 0.0, 999.0, 0.0
            for b in blocks:
                x0, y0, x1, y1, txt, *_ = b
                if not txt.strip():
                    continue
                x0_mm, y0_mm = x0 * pt_to_mm, y0 * pt_to_mm
                x1_mm, y1_mm = x1 * pt_to_mm, y1 * pt_to_mm
                if y1_mm <= 20.0 or y0_mm >= 281.0:
                    continue
                min_x = min(min_x, x0_mm)
                max_x = max(max_x, x1_mm)
                min_y = min(min_y, y0_mm)
                max_y = max(max_y, y1_mm)

            tol = 1.0
            if min_x < 25.4 - tol:
                report["margin_violations"].append((pno, "left", round(min_x, 2)))
            if (210.0 - max_x) < 25.4 - tol:
                report["margin_violations"].append((pno, "right", round(210.0 - max_x, 2)))
            if min_y < 25.4 - tol:
                report["margin_violations"].append((pno, "top", round(min_y, 2)))
            if (297.0 - max_y) < 25.4 - tol:
                report["margin_violations"].append((pno, "bottom", round(297.0 - max_y, 2)))

        if preview_dir:
            pix = page.get_pixmap(dpi=dpi)
            out_png = preview_dir / f"{preview_prefix}_{pno:02d}.png"
            pix.save(str(out_png))
            report["previews"].append(str(out_png))

    doc.close()
    if check_body_pages and len(check_body_pages) > expected_max_body_pages:
        report["body_page_overflow"] = len(check_body_pages)
    return report


def main() -> int:
    parser = argparse.ArgumentParser(description="ARAHIN 3-Pass Official GSM PDF Builder")
    parser.add_argument("--team", default="MBOYZ", help="Nama tim untuk Running Footer")
    parser.add_argument("--prefix", default="MBOYZ", help="Prefix nama berkas PDF keluaran")
    parser.add_argument("--only-cover", action="store_true", help="Hanya render Pass 1 cover.html")
    parser.add_argument("--lean-canvas", action="store_true", help="Ekspor juga <Prefix>_LeanCanvas.pdf")
    parser.add_argument("--preview-dir", default="", help="Folder simpan PNG pratinjau setiap halaman")
    parser.add_argument("--dpi", type=int, default=200, help="Resolusi DPI PNG pratinjau")
    args = parser.parse_args()

    # Pastikan seluruh band 300 DPI siap dan footer sinkron dengan --team
    ensure_gsm_bands(args.team)

    preview_dir = Path(args.preview_dir).resolve() if args.preview_dir else None

    with sync_playwright() as p:
        browser = p.chromium.launch()
        try:
            if args.only_cover:
                with tempfile.TemporaryDirectory() as tmp:
                    out_pdf = Path(tmp) / "cover_test.pdf"
                    render_pdf_pass(
                        browser,
                        TEMPLATES_DIR / "cover.html",
                        out_pdf,
                        margin_mm=0.0,
                        display_header_footer=False,
                    )
                    rep = audit_pdf(out_pdf, preview_dir=preview_dir, preview_prefix="cover", dpi=args.dpi)
                    print("COVER AUDIT:", rep)
                return 0

            body_src = DELIVERABLES_DIR / f"{args.prefix}_Proposal.html"
            if not body_src.exists():
                body_src = DELIVERABLES_DIR / "NamaTim_Proposal.html"
            appendix_src = TEMPLATES_DIR / "appendix.html"
            final_pdf = DELIVERABLES_DIR / f"{args.prefix}_Proposal.pdf"

            with tempfile.TemporaryDirectory() as tmp:
                tmp_path = Path(tmp)
                cover_pdf = tmp_path / "cover.pdf"
                body_pdf = tmp_path / "body.pdf"
                appendix_pdf = tmp_path / "appendix.pdf"

                render_pdf_pass(
                    browser,
                    TEMPLATES_DIR / "cover.html",
                    cover_pdf,
                    margin_mm=0.0,
                    display_header_footer=False,
                )
                render_pdf_pass(
                    browser,
                    body_src,
                    body_pdf,
                    margin_mm=25.4,
                    display_header_footer=True,
                    header_html=build_header_template(appendix=False),
                    footer_html=build_footer_template(""),
                )

                parts = [cover_pdf, body_pdf]
                body_count = len(PdfReader(str(body_pdf)).pages)

                if appendix_src.exists():
                    render_pdf_pass(
                        browser,
                        appendix_src,
                        appendix_pdf,
                        margin_mm=25.4,
                        display_header_footer=True,
                        header_html=build_header_template(appendix=True),
                        footer_html=build_footer_template("L-"),
                    )
                    parts.append(appendix_pdf)

                merge_pdfs(parts, final_pdf)
                stamp_per_page_balloons(final_pdf)
                attach_pdf_bookmarks(final_pdf, body_src, appendix_src if appendix_src.exists() else None)
                body_indices = list(range(2, 2 + body_count))
                rep = audit_pdf(
                    final_pdf,
                    check_body_pages=body_indices,
                    expected_max_body_pages=10,
                    preview_dir=preview_dir,
                    preview_prefix="proposal_p",
                    dpi=args.dpi,
                )
                print(f"PROPOSAL BUILT: {final_pdf}")
                print(f"  Cover=1, Body={body_count} (max 10), Total={rep['total_pages']}")
                print(f"  Audit={rep}")
                if rep["liberation_hits"] and not __import__("os").environ.get("ALLOW_LIBERATION"):
                    raise RuntimeError(f"GAGAL FONT: LiberationSerif terdeteksi -> {rep['liberation_hits']}")
                if body_count > 10:
                    raise RuntimeError(f"GAGAL KUOTA HALAMAN: Body={body_count} > 10!")
                if rep["margin_violations"]:
                    print("PERINGATAN MARGIN:", rep["margin_violations"])

            if args.lean_canvas:
                lc_src = DELIVERABLES_DIR / f"{args.prefix}_LeanCanvas.html"
                if not lc_src.exists():
                    lc_src = DELIVERABLES_DIR / "NamaTim_LeanCanvas.html"
                lc_pdf = DELIVERABLES_DIR / f"{args.prefix}_LeanCanvas.pdf"
                render_pdf_pass(
                    browser,
                    lc_src,
                    lc_pdf,
                    landscape=True,
                    margin_mm=0.0,
                    display_header_footer=False,
                )
                lc_rep = audit_pdf(lc_pdf, preview_dir=preview_dir, preview_prefix="leancanvas_p", dpi=args.dpi)
                print(f"LEAN CANVAS BUILT: {lc_pdf} (pages={lc_rep['total_pages']})")
                if lc_rep["total_pages"] != 1:
                    raise RuntimeError(f"GAGAL LEAN CANVAS: harus tepat 1 halaman, terbaca {lc_rep['total_pages']}")
        finally:
            browser.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
