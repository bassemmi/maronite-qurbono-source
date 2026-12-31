#!/usr/bin/env python3
"""Crop the Arabic column of the Christmas Psalm of the Readings
(build-time only).

Source: sources/Book-of-Offering-Maronite-2012.pdf,
printed p. 84 (PDF p. 195), spread 97.
Output: src/assets/christmas-psalm-ar-{1,2,3}.webp

User decision 2026-12-26: forget the Syriac script, only Arabic —
remove the Syriac column/transliteration from this psalm and keep
the Arabic column exactly as printed, accents included. Reflowed
text could not match the printed page: the book's partial
vocalization (e.g. بانْ in stanza 1 against بَانْ in stanza 2,
إِدْراكِ against إِدْرَاكِ), its tatweel justification, and marks
placed by the Lotus ligatures (the kasra of الإبْنِ sits under the
lam) do not survive extraction + phone-font rendering, and the
previous transliteration fix was rejected on device. So each
stanza's Arabic column is cropped from the rendered page exactly
as printed — the same treatment as the calligraphic titles
(scripts/extract_titles.py). Those 12 lines are therefore not
selectable; the headings, choir labels and English half remain
text, and each crop carries the stanza's Arabic as alt text.

Crop boxes are in 200-dpi page pixels, measured from the ink:
the Arabic column's ink spans x 244-772, the gutter x 773-860,
the Syriac column starts at x 861 and is excluded entirely.
Stanza line ink: y 765-1082, 1211-1522, 1642-1951 (choir labels
above each stanza stay as text). Boxes add a small white pad.
Requires pdftoppm (poppler) + Pillow at build time only.
"""
import os
import subprocess
import tempfile

from PIL import Image

HOME = os.path.expanduser("~")
BOOK = "sources/Book-of-Offering-Maronite-2012.pdf"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = f"{ROOT}/src/assets"
DPI = 400
# (x0, y0, x1, y1) at 200 dpi, Arabic column only, pad included.
BOXES = [
    (228, 749, 788, 1098),    # الجوق الثاني stanza
    (228, 1195, 788, 1538),   # الجوق الأوّل stanza
    (228, 1626, 788, 1967),   # الجميع stanza
]


def main():
    scale = DPI / 200
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            ["pdftoppm", "-png", "-r", str(DPI), "-f", "195", "-l", "195",
             BOOK, f"{tmp}/p195"],
            check=True,
        )
        rendered = [f for f in os.listdir(tmp) if f.endswith(".png")]
        page = Image.open(f"{tmp}/{rendered[0]}").convert("RGB")
        for i, (x0, y0, x1, y1) in enumerate(BOXES, start=1):
            crop = page.crop((round(x0 * scale), round(y0 * scale),
                              round(x1 * scale), round(y1 * scale)))
            out = f"{ASSETS}/christmas-psalm-ar-{i}.webp"
            crop.save(out, "WEBP", lossless=True)
            print(out, crop.width, crop.height,
                  os.path.getsize(out), "bytes")


if __name__ == "__main__":
    main()
