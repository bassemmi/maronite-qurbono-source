#!/usr/bin/env python3
"""Restore the Syriac for the Qadishat only (build-time only).

User decision 2026-12-26, superseding the app-wide Syriac removal
for this one chant: restore the Syriac only for the Qadishat
(Trisagion) wherever it occurs; Syriac stays removed everywhere
else. The Qadishat occurs in 74 services. In the printed book it is:

- Arabic half: the red heading قَدِيشَاتْ آلُوهُو above وقوف, then
  two full-width Syriac-script lines after the rubric
  المحتفل والشعب: (ثلاثًا بالسريانيّة), the second ending with the
  red repeat marker (3). The feast variants (Christmas/Epiphany
  "born of the daughter of David", Resurrection "risen from the
  dead", etc.) lengthen the second line.
- English half: the red heading "Qadeeshat Aloho" above its
  translation subtitle, and the italic transliteration beside the
  translation lines (qa-dee-shat a-lo-ho. / You are holy, O God. …).

What this script does, per Qadishat spread (identified by the
English rubric "sing the Qadeeshat three times, in Syriac"):

- artext: inserts the heading line before وقوف and the first
  Syriac line (Arabic-letter transliteration as its text, for
  alt/search; the display is the printed slice) before the (3)
  line.
- entext: inserts the "Qadeeshat Aloho" heading before the
  "(You are holy, O God)" subtitle and prepends each
  transliteration line (extracted from the original PDF with
  pdftohtml -xml, in order, through it-ra-ham 'a-lain.) as an
  italic run on its translation line.
- arslices: inserts slices for the heading and first Syriac line
  (bands from the printed page geometry), shifts later slice line
  ranges by the two inserted lines, and gives the (3) slice the
  variant transliteration as alt text.
- assets/arpages/a<spread>.webp: pastes the original printed
  heading and Syriac-line bands back into the masked page image
  (rendered from the original PDF at 240 dpi, same crop and
  palette as scripts/extract_arabic_blocks.py). Only those three
  bands are restored; every other Syriac glyph on the page (the
  Celebrant prayer's Syriac column, the Amen, tune labels) stays
  painted out.

Run after extract_arabic.py / extract.py, remove_syriac_english.py,
remove_syriac_tune_labels.py and extract_arabic_blocks.py (those
remove the Syriac app-wide; this puts the Qadishat back). It is a
no-op on spreads whose heading is already restored. Requires
poppler (pdftohtml, pdftoppm) and Pillow at build time only.
"""
import html
import json
import os
import re
import subprocess
import sys
import tempfile

from PIL import Image

HOME = os.path.expanduser("~")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = f"{ROOT}/src/data"
ASSETS = f"{ROOT}/src/assets/arpages"
BOOK = "sources/Book-of-Offering-Maronite-2012.pdf"

# Same crop/palette as scripts/extract_arabic_blocks.py.
OX, OY, CW, CH = 72.0, 104.0, 465.0, 681.0
DPI = 240
PALETTE = [(255, 255, 255), (35, 31, 32), (210, 35, 41)]
PALETTE += [(255 - i * 28,) * 3 for i in range(1, 9)]
PALETTE += [(255 - i * 8, 255 - i * 38, 255 - i * 36) for i in range(1, 7)]
PALETTE += [(210 - i * 38, 35 - i * 2, 41 - i * 2) for i in range(1, 5)]

AR_HEADING = "قَدِيشَاتْ آلُوهُو"
AR_LINE1 = ("قَدِيشَاتْ آلُوهُو. قَدِيشَاتْ حَيْلْتُونُو. "
            "قَدِيشَاتْ لُومُويُوتُو.")


def load_chunks(prefix):
    out = {}
    for c in range(10):
        with open(os.path.join(DATA, f"{prefix}-{c:02d}.json"),
                  encoding="utf-8") as f:
            out.update(json.load(f))
    return out


def save_chunks(prefix, data):
    for c in range(10):
        chunk = {k: v for k, v in data.items() if int(k) // 100 == c}
        path = os.path.join(DATA, f"{prefix}-{c:02d}.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(chunk, f, ensure_ascii=False,
                      separators=(",", ":"))


def line_text(line):
    return " ".join(r["t"] for r in line["runs"])


# ------------------------------------------------------------ pdftohtml
def book_xml():
    cache = "/tmp/qadishat-book.xml"
    if not os.path.exists(cache):
        subprocess.run(["pdftohtml", "-xml", "-hidden", BOOK, cache],
                       check=True, capture_output=True)
    with open(cache, encoding="utf-8", errors="replace") as f:
        raw = f.read()
    fonts = {}
    for m in re.finditer(
            r'<fontspec id="(\d+)" size="(\d+)" family="([^"]*)" '
            r'color="([^"]*)"/>', raw):
        fonts[m.group(1)] = (m.group(3), int(m.group(2)), m.group(4))
    pages = {}
    for m in re.finditer(r'<page number="(\d+)"[^>]*>(.*?)</page>',
                         raw, re.S):
        pages[int(m.group(1))] = m.group(2)
    return fonts, pages


def page_elements(fonts, pages, pno):
    out = []
    for m in re.finditer(
            r'<text top="(-?\d+)" left="(-?\d+)" width="(\d+)" '
            r'height="(\d+)" font="(\d+)">(.*?)</text>',
            pages[pno], re.S):
        out.append({
            "top": int(m.group(1)), "left": int(m.group(2)),
            "w": int(m.group(3)), "h": int(m.group(4)),
            "font": fonts.get(m.group(5), ("", 0, "")),
            "text": html.unescape(re.sub(r"<[^>]+>", "", m.group(6))),
            "italic": "<i>" in m.group(6),
        })
    return out


def transliteration(fonts, pages, en_page):
    """The Qadishat transliteration lines, in printed order."""
    els = page_elements(fonts, pages, en_page)
    lines = [e["text"].strip() for e in els
             if e["italic"] and e["font"][2] != "#d22329"
             and 150 < e["left"] < 350 and "-" in e["text"]]
    start = next(i for i, t in enumerate(lines)
                 if t.startswith("qa-dee-shat a-lo-ho"))
    out = []
    for t in lines[start:]:
        out.append(t)
        if t.startswith("it-ra-ham"):
            break
    return out


def heading_band(fonts, pages, ar_page):
    """Printed heading band in slice coordinates (points rel. crop).

    pdftohtml coordinates are 1.5x PDF points (1275 units / 850 pt).
    """
    els = page_elements(fonts, pages, ar_page)
    heads = [e for e in els
             if e["font"][2] == "#d22329" and e["font"][1] >= 30]
    assert len(heads) == 1, (ar_page, heads)
    e = heads[0]
    return e["top"] / 1.5 - OY - 2, e["h"] / 1.5 + 4


# ------------------------------------------------------------ page image
def restore_image_bands(spread_idx, ar_page, bands):
    """Paste the original printed bands back into the masked image."""
    path = os.path.join(ASSETS, f"a{spread_idx}.webp")
    img = Image.open(path).convert("RGB")
    scale = DPI / 72.0
    with tempfile.TemporaryDirectory() as tmp:
        prefix = os.path.join(tmp, "page")
        subprocess.run(
            ["pdftoppm", "-png", "-r", str(DPI),
             "-f", str(ar_page), "-l", str(ar_page),
             "-x", str(round(OX * scale)), "-y", str(round(OY * scale)),
             "-W", str(round(CW * scale)), "-H", str(round(CH * scale)),
             BOOK, prefix],
            check=True, capture_output=True)
        rendered = [os.path.join(tmp, f) for f in os.listdir(tmp)
                    if f.endswith(".png")]
        assert len(rendered) == 1, rendered
        orig = Image.open(rendered[0]).convert("RGB")
    # pdftoppm rounds the 681 pt crop height to 2270 px where the
    # masked image (PyMuPDF) has 2271; pad/crop the last row white.
    if orig.size != img.size:
        canvas = Image.new("RGB", img.size, (255, 255, 255))
        canvas.paste(orig, (0, 0))
        orig = canvas
    pimg = Image.new("P", (1, 1))
    flat = [v for c in PALETTE for v in c]
    flat += [0] * (768 - len(flat))
    pimg.putpalette(flat)
    orig = orig.quantize(palette=pimg, dither=Image.NONE).convert("RGB")
    for y0, y1 in bands:
        box = (0, max(0, round(y0 * scale)),
               img.width, min(img.height, round(y1 * scale)))
        img.paste(orig.crop(box), (box[0], box[1]))
    img.save(path, "WEBP", lossless=True, method=1)
    return os.path.getsize(path)


def main():
    with open(os.path.join(DATA, "spreads.json"), encoding="utf-8") as f:
        spreads = json.load(f)
    ar = load_chunks("artext")
    en = load_chunks("entext")
    slices = load_chunks("arslices")
    fonts, pages = book_xml()

    targets = []
    for key, lines in en.items():
        if any("Qadeeshat" in line_text(l)
               and "sing the" in line_text(l) for l in lines):
            targets.append(int(key))
    targets.sort()
    print(f"Qadishat spreads: {len(targets)}")

    restored = skipped = 0
    for idx in targets:
        key = str(idx)
        ar_lines = ar[key]
        en_lines = en[key]
        if any(line_text(l).strip() == AR_HEADING for l in ar_lines):
            skipped += 1
            continue
        ar_texts = [line_text(l) for l in ar_lines]
        en_texts = [line_text(l) for l in en_lines]
        wi = max(i for i, t in enumerate(ar_texts) if t.strip() == "وقوف")
        ri = next(i for i, t in enumerate(ar_texts)
                  if "ثلاثًا بالسريانيّة" in t)
        ti = ri + 1
        assert ar_texts[ti].strip() == ")3(", (idx, ar_texts[ti])
        si = next(i for i, t in enumerate(en_texts)
                  if t.strip() == "(You are holy, O God)")
        ei = next(i for i, t in enumerate(en_texts)
                  if "Qadeeshat" in t and "sing the" in t)

        translit = transliteration(fonts, pages, spreads[idx]["en"])
        assert translit[0].startswith("qa-dee-shat a-lo-ho"), translit
        assert translit[-1].startswith("it-ra-ham"), translit
        # Translation lines follow the rubric, one per transliteration
        # line, ending with "have mercy on us."
        trans_lines = en_lines[ei + 1:ei + 1 + len(translit)]
        assert len(trans_lines) == len(translit), (idx, translit)
        assert "have mercy on us" in line_text(trans_lines[-1]).lower(), \
            (idx, line_text(trans_lines[-1]))

        # --- English: heading + transliteration runs.
        subtitle = en_lines[si]
        heading_en = {
            "runs": [{"t": "Qadeeshat Aloho", "red": True, "bold": True,
                      "italic": True, "size": 27}],
            "indent": 0.0,
            "bbox": [0.3, round(subtitle["bbox"][1] - 0.028, 3), 0.4, 0.03],
            "gap": 1,
            "align": "center",
        }
        for line, tr in zip(trans_lines, translit):
            line["runs"] = [{
                "t": tr, "red": False, "bold": False,
                "italic": True, "size": 24,
            }] + line["runs"]
            line["indent"] = 2.0
        en_lines.insert(si, heading_en)

        # --- Arabic: heading + first Syriac line.
        heading_ar = {
            "runs": [{"t": AR_HEADING, "red": True, "bold": True,
                      "italic": False, "size": 30}],
            "indent": 0.0, "gap": 1,
            "y": round(ar_lines[wi]["y"] - 0.045, 3),
            "align": "center",
        }
        line1_ar = {
            "runs": [{"t": AR_LINE1, "red": False, "bold": False,
                      "italic": False, "size": 25}],
            "indent": 0.0, "gap": 1,
            "y": round(ar_lines[ri]["y"] + 0.05, 3),
        }
        ar_lines.insert(ti, line1_ar)
        ar_lines.insert(wi, heading_ar)
        # Line indices after the insertions: heading wi, وقوف wi+1,
        # rubric ri+1, Syriac line 1 ti+1, (3) line ti+2.

        # --- Slices: shift, insert heading/line-1, fix (3) alt.
        old = slices[key]

        def covering(i):
            return next(s for s in old if s["s"] <= i < s["e"])

        w_slice = covering(wi)
        r_slice = covering(ri)
        t_slice = covering(ti)
        head_y, head_h = heading_band(fonts, pages, spreads[idx]["ar"])
        # On a few spreads (57, 66, 177) the heading is squeezed
        # against وقوف — same baseline band, accents overlapping
        # the neighbouring slices — so heading and وقوف share one
        # slice there instead of clipping the heading's accents.
        merge_heading = head_y + head_h > w_slice["y"] - 1
        if not merge_heading:
            prev = [s for s in old if s["e"] <= w_slice["s"]]
            if prev:
                head_y = max(head_y, prev[-1]["y"] + prev[-1]["h"] + 1)
            head_h = min(head_h, w_slice["y"] - 1 - head_y)
        line1_y = r_slice["y"] + r_slice["h"] + 1
        line1_h = t_slice["y"] - 1 - line1_y
        assert head_h > 10 and line1_h > 10, (idx, head_h, line1_h)

        new = []
        for s in old:
            s = dict(s)
            if s["s"] >= ti:
                s["s"] += 2
                s["e"] += 2
            elif s["s"] >= wi:
                s["s"] += 1
                s["e"] += 1
            new.append(s)
        # The (3) slice: full width, variant transliteration as alt.
        for s in new:
            if s["s"] <= ti + 2 < s["e"]:
                s["x"] = 4.0
                s["w"] = 457.0
                s["col"] = 0
                rest = s["alt"].replace(")3(", "").strip()
                s["alt"] = (" ".join(translit[3:]) + " (3)"
                            + (f" {rest}" if rest else ""))
        if merge_heading:
            # One slice for heading + وقوف, as printed; drop the
            # shifted وقوف slice it replaces.
            new = [s for s in new
                   if not (s["s"] == wi + 1 and s["alt"] == "وقوف")]
            head_h = w_slice["y"] + w_slice["h"] - head_y
            new.append({
                "s": wi, "e": wi + 2, "x": 4.0,
                "y": round(head_y, 1), "w": 457.0,
                "h": round(head_h, 1), "col": 0,
                "alt": AR_HEADING + " وقوف",
            })
        else:
            new.append({
                "s": wi, "e": wi + 1, "x": 4.0, "y": round(head_y, 1),
                "w": 457.0, "h": round(head_h, 1), "col": 0,
                "alt": AR_HEADING,
            })
        new.append({
            "s": ti + 1, "e": ti + 2, "x": 4.0,
            "y": round(line1_y, 1), "w": 457.0,
            "h": round(line1_h, 1), "col": 0, "alt": AR_LINE1,
        })
        new.sort(key=lambda s: (s["s"], s["y"]))
        slices[key] = new

        # --- Image: paste the three printed bands back.
        bands = [
            (head_y, head_y + head_h),
            (line1_y, line1_y + line1_h),
            (t_slice["y"], t_slice["y"] + min(t_slice["h"], 30.0)),
        ]
        size = restore_image_bands(idx, spreads[idx]["ar"], bands)
        restored += 1
        print(f"spread {idx} printed {spreads[idx]['printed']}: "
              f"{len(translit)} transliteration lines, "
              f"image {size // 1024} KB")

    save_chunks("artext", ar)
    save_chunks("entext", en)
    save_chunks("arslices", slices)
    print(f"restored {restored}, already restored {skipped}")


if __name__ == "__main__":
    main()
