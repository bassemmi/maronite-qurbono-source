#!/usr/bin/env python3
"""Remove Syriac transliteration from the English half (build-time only).

User decision 2026-12-26, whole app: forget the Syriac script,
only Arabic — remove Syriac script/column/transliteration
everywhere. The Arabic half drops every Tholoth glyph at
extraction (scripts/extract_arabic.py). In the printed English
half the Syriac chant text is set in black italic transliteration
beside its translation (e.g. "lbai-tokh a-lo-ho 'eh-let / I have
entered"); those runs are removed here from
src/data/entext-NN.json, and lines that were
transliteration only are removed whole. English translation,
speaker labels, headings, tune labels ("Syriac: ramremain",
"Qadeeshat Aloho") and rubrics mentioning the Syriac stay, as
their Arabic counterparts do. Front-matter book titles in italic
(size 21) are not transliteration and stay.

Identification, audited against the data: a run is Syriac
transliteration iff it is italic, not red, and size 23/24 (the
chant type size), or it is an italic size-18/27 fragment of such
a line ("oo", "oo-", "-"). That is 1,874 + 189 runs; 294 lines
become empty and are removed. Kept lines keep their bbox/gap/
indent, so Arabic/English block alignment by printed height is
unchanged. Re-running scripts/extract.py would restore the
transliteration; run this after it.
Qadishat exception (2026-12-26): scripts/restore_qadishat.py
runs after this and restores the Qadishat transliteration
runs (74 services) — Syriac for the Qadishat only.

"""
import json
import os

HOME = os.path.expanduser("~")
DATA = "src/data"


def is_transliteration(run):
    return (run["italic"] and not run["red"]
            and (run["size"] in (23, 24)
                 or run["t"] in ("oo", "oo-", "-")))


def main():
    spreads_changed = 0
    runs_removed = 0
    lines_removed = 0
    lines_shortened = 0
    for chunk in range(10):
        path = os.path.join(DATA, f"entext-{chunk:02d}.json")
        data = json.load(open(path, encoding="utf-8"))
        for key, lines in data.items():
            kept_lines = []
            changed = False
            for line in lines:
                kept = [r for r in line["runs"]
                        if not is_transliteration(r)]
                removed = len(line["runs"]) - len(kept)
                if removed:
                    changed = True
                    runs_removed += removed
                    if not kept:
                        lines_removed += 1
                        continue
                    lines_shortened += 1
                    line = {**line, "runs": kept}
                kept_lines.append(line)
            if changed:
                spreads_changed += 1
                data[key] = kept_lines
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print(f"spreads changed: {spreads_changed}")
    print(f"transliteration runs removed: {runs_removed}")
    print(f"lines removed whole: {lines_removed}")
    print(f"lines shortened: {lines_shortened}")


if __name__ == "__main__":
    main()
