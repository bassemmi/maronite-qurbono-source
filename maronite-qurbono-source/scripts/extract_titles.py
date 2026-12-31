#!/usr/bin/env python3
"""Restore the Arabic calligraphic titles (build-time only).

Source: sources/Book-of-Offering-Maronite-2012.pdf
Output: src/assets/titles/t<spread>[-<n>].webp,
        src/data/titles.json, src/data/titleurls.ts

Audit 2026-12-25 (user: "Is the Arabic text missing here?", Presentation
p.138): no pair spread is blank in artext — every Arabic page's extracted
line count matches the PDF's glyph line clusters within the running head
— but the Arabic service titles are not text at all in the PDF. They are
1-bit image masks (red calligraphy), so text extraction silently dropped
them: 86 pair spreads (every service opening, Presentation included) and
22 divider pages show the English title with no Arabic counterpart. The
General Index divider's Arabic title is text, likewise dropped with the
other divider text.

This script crops each title block from the rendered Arabic page exactly
as printed (union of its image pieces, clustered by vertical gap), keeps
the red ink on transparency, and records its printed width fraction and
top position so the app can place it as the first Arabic line(s), aligned
against the English title and scaling with A+/A-. The patriarchal crest
(480x541 mask, front matter) and the signature/seal images are ornaments,
not titles, and are left out.
Requires PyMuPDF + Pillow at build time only.
"""
import json
import os

from PIL import Image

HOME = os.path.expanduser("~")
BOOK = "sources/Book-of-Offering-Maronite-2012.pdf"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = f"{ROOT}/src/data"
ASSETS = f"{ROOT}/src/assets/titles"
TEXT_W = 445.0  # printed text column width, pt (x ~82..527)
PAGE_H = 850.394
CREST = (480, 541)  # patriarchal crest mask size, front matter ornament


def title_blocks(page, kind):
    """Union bboxes of the title image pieces on an Arabic page."""
    pieces = []
    for im in page.get_image_info(xrefs=True):
        if (im["width"], im["height"]) == CREST:
            continue
        x0, y0, x1, y1 = im["bbox"]
        if kind == "pair" and not (90 <= y0 <= 285):
            continue
        if kind == "divider" and not (340 <= y0 <= 500):
            continue
        pieces.append((x0, y0, x1, y1))
    pieces.sort(key=lambda b: b[1])
    blocks = []
    for b in pieces:
        if blocks and b[1] - blocks[-1][3] < 14:
            u = blocks[-1]
            blocks[-1] = (min(u[0], b[0]), min(u[1], b[1]),
                          max(u[2], b[2]), max(u[3], b[3]))
        else:
            blocks.append(b)
    return blocks


def clean_specks(out):
    """Erase foreign ink the crop pad caught from neighbouring lines.

    The 5pt pad around a title mask reaches the line above or below
    on some pages, so a few crops carried the tops of the next red
    rubric's diacritics as small red dots under (or over) the title
    — e.g. عيد الميلاد المجيد, spread 89 (user, 2026-12-26: "small
    red dots under some Arabic titles. Just clean that out").
    Foreign ink is a thin band of ink at the very top or bottom of
    the crop, separated from the title by a clear blank gap; the
    title's own detached dots (ي/ج/ب) sit close under their letters
    (gap under 12 rows at 300dpi) and are taller, so they survive.
    Isolated 1-3px dust and thin slivers of neighbouring ink go too.
    """
    w, h = out.size
    alpha = bytearray(out.getchannel("A").tobytes())

    def segments():
        rows = [any(alpha[y * w + x] > 40 for x in range(w))
                for y in range(h)]
        segs, start, blank, last = [], None, 0, -1
        for y, ink in enumerate(rows):
            if ink:
                if start is None:
                    start = y
                blank, last = 0, y
            elif start is not None:
                blank += 1
                if blank >= 5:
                    segs.append((start, last))
                    start, blank = None, 0
        if start is not None:
            segs.append((start, last))
        return segs

    def band_area(seg):
        return sum(1 for y in range(seg[0], seg[1] + 1)
                   for x in range(w) if alpha[y * w + x] > 40)

    def erase_rows(y0, y1):
        for y in range(max(0, y0), min(h, y1 + 1)):
            alpha[y * w:(y + 1) * w] = bytes(w)

    while True:
        segs = segments()
        if len(segs) < 2:
            break
        first, second = segs[0], segs[1]
        last, prev = segs[-1], segs[-2]
        if (first[1] - first[0] + 1 <= 16 and band_area(first) <= 260
                and second[0] - first[1] - 1 >= 12) or (
                first[1] - first[0] + 1 <= 3 and band_area(first) <= 15
                and second[0] - first[1] - 1 >= 5):
            # Through the blank gap too: its faint antialias fringe
            # from the neighbouring line would otherwise survive.
            erase_rows(0, second[0] - 1)
        elif (last[1] - last[0] + 1 <= 16 and band_area(last) <= 260
                and last[0] - prev[1] - 1 >= 12) or (
                last[1] - last[0] + 1 <= 3 and band_area(last) <= 15
                and last[0] - prev[1] - 1 >= 5):
            erase_rows(prev[1] + 1, h - 1)
        else:
            break

    # Isolated dust: components of at most 3px, far from any letter.
    pts = {(x, y) for y in range(h) for x in range(w)
           if alpha[y * w + x] > 40}
    comps = []
    while pts:
        seed = pts.pop()
        stack, pix = [seed], [seed]
        while stack:
            x, y = stack.pop()
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    p = (x + dx, y + dy)
                    if p in pts:
                        pts.remove(p)
                        stack.append(p)
                        pix.append(p)
        xs = [p[0] for p in pix]
        ys = [p[1] for p in pix]
        comps.append((min(xs), min(ys), max(xs), max(ys), len(pix)))
    for c in comps:
        # Dust (at most 3px) and thin slivers (a few px wide, tall:
        # the edge of a neighbouring rubric caught by the pad, e.g.
        # beside تلاميذ مار مارون, spread 748) are not letter parts;
        # no detached dot or mark of the title is that small/thin.
        dust = c[4] <= 3
        sliver = c[2] - c[0] + 1 <= 4 and c[3] - c[1] + 1 >= 8 \
            and c[4] <= 90
        if dust or sliver:
            for y in range(max(0, c[1] - 1), min(h, c[3] + 2)):
                for x in range(max(0, c[0] - 1), min(w, c[2] + 2)):
                    alpha[y * w + x] = 0

    # Faint fringe (alpha <= 40) far from any solid ink is the
    # neighbouring line's antialias tail; keep only the fringe
    # within 2px of solid ink.
    solid = [(x, y) for y in range(h) for x in range(w)
             if alpha[y * w + x] > 40]
    if solid:
        x0 = max(0, min(p[0] for p in solid) - 2)
        x1 = min(w - 1, max(p[0] for p in solid) + 2)
        y0 = max(0, min(p[1] for p in solid) - 2)
        y1 = min(h - 1, max(p[1] for p in solid) + 2)
        for y in range(h):
            for x in range(w):
                if not (x0 <= x <= x1 and y0 <= y <= y1):
                    alpha[y * w + x] = 0

    out.putalpha(Image.frombytes("L", (w, h), bytes(alpha)))
    return out


def crop_title(page, bbox, out_path):
    """Render the bbox, keep red ink on transparency, save WebP."""
    import pymupdf

    pad = 5
    clip = pymupdf.Rect(bbox[0] - pad, bbox[1] - pad,
                        bbox[2] + pad, bbox[3] + pad)
    pix = page.get_pixmap(dpi=300, clip=clip)
    img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    # Ink is book red on white (the front-matter letterhead is black):
    # alpha from redness or darkness, whichever is stronger, colour
    # fixed to the sampled rubric red or ink so antialiasing stays
    # clean on white.
    px = img.load()
    out = Image.new("RGBA", img.size, (210, 35, 41, 0))
    op = out.load()
    for yy in range(img.height):
        for xx in range(img.width):
            r, g, b = px[xx, yy]
            a_red = int((r - g) * 1.6)
            a_dark = 255 - max(r, g, b)
            if a_red >= a_dark:
                a = max(0, min(255, a_red))
                if a:
                    op[xx, yy] = (210, 35, 41, a)
            else:
                a = max(0, min(255, int(a_dark * 1.15)))
                if a:
                    op[xx, yy] = (35, 31, 32, a)
    out = clean_specks(out)
    # Trim fully transparent borders.
    alpha = out.getchannel("A")
    box = alpha.getbbox()
    if box:
        out = out.crop(box)
    # Displayed at most ~560 CSS px wide (tablet column); 1100 px is 2x.
    if out.width > 1100:
        out = out.resize((1100, round(out.height * 1100 / out.width)),
                         Image.LANCZOS)
    out.save(out_path, "WEBP", lossless=True)
    return out.width, out.height


def main():
    import pymupdf

    os.makedirs(ASSETS, exist_ok=True)
    spreads = json.load(open(f"{DATA}/spreads.json"))
    doc = pymupdf.open(BOOK)
    titles = {}
    for i, sp in enumerate(spreads):
        if sp["kind"] not in ("pair", "divider") or not sp.get("ar"):
            continue
        page = doc[sp["ar"] - 1]
        blocks = title_blocks(page, sp["kind"])
        if i == 958:
            # General Index divider: Arabic title is text (فهرس عام),
            # centred under the English; crop by its printed position.
            blocks = [(282, 372, 342, 402)]
        if not blocks:
            continue
        entries = []
        for n, bbox in enumerate(blocks):
            name = f"t{i}" + (f"-{n}" if len(blocks) > 1 else "")
            w, h = crop_title(page, bbox, f"{ASSETS}/{name}.webp")
            entries.append({
                "file": name,
                "w": w, "h": h,
                # Printed width as a fraction of the text column, and
                # top as a fraction of the page (the line's y).
                "wFrac": round((bbox[2] - bbox[0]) / TEXT_W, 3),
                "y": round(bbox[1] / PAGE_H, 3),
            })
        titles[str(i)] = entries
    with open(f"{DATA}/titles.json", "w") as f:
        json.dump(titles, f, ensure_ascii=False, indent=1)
    # Explicit imports (Bun build, no glob): asset URLs only, each file
    # is fetched by the browser only when its title is displayed.
    lines = ["// Arabic calligraphic title crops (see scripts/extract_titles.py)."]
    names = []
    for i in sorted(titles, key=int):
        for e in titles[i]:
            var = e["file"].replace("-", "_")
            names.append((e["file"], var))
            lines.append(f'import {var} from "../assets/titles/{e["file"]}.webp";')
    lines.append("")
    lines.append("export const TITLE_URLS: Record<string, string> = {")
    for name, var in names:
        lines.append(f'  "{name}": {var},')
    lines.append("};")
    with open(f"{DATA}/titleurls.ts", "w") as f:
        f.write("\n".join(lines) + "\n")
    pair = sum(1 for i in titles if spreads[int(i)]["kind"] == "pair")
    div = sum(1 for i in titles if spreads[int(i)]["kind"] == "divider")
    print(f"titles: {len(titles)} spreads ({pair} pair, {div} divider), "
          f"{sum(len(v) for v in titles.values())} crops")


if __name__ == "__main__":
    main()
