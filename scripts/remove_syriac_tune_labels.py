#!/usr/bin/env python3
"""Remove Syriac tune-label transliterations (build-time only).

User decision 2026-12-26, whole app: remove Syriac
script/column/transliteration everywhere, Arabic only in the
Arabic half. Chant text is removed by extract_arabic.py (Tholoth
glyphs) and remove_syriac_english.py (italic transliteration).
This script removes the remaining Syriac tune names, which are
printed in Arabic/Latin letters as labels:

Arabic (artext-NN.json):
- the tune run after مزمور القراءات: (74, e.g. رَمْرِمَينْ),
  leaving the psalm heading;
- the tune run after لحن البخور: (74), leaving the hymn heading;
- لحن: <tune> runs (81): the run is removed, leaving الشعب:
  where present; standalone لحن: lines are removed whole;
- the قَدِيشَاتْ آلُوهُو heading (74 lines removed whole, plus
  one run before وقوف).

English (entext-NN.json):
- "Syriac: <tune>" lines (228) removed whole;
- the "Qadeeshat Aloho" heading (74) removed whole; its
  translation subtitle "(You are holy, O God)" stays.

Arabic/English headings, speaker labels and rubrics mentioning
the Syriac stay. Run after extract_arabic.py / extract.py and
remove_syriac_english.py; re-running those alone restores the
tune labels.
Qadishat exception (2026-12-26): scripts/restore_qadishat.py
runs after this and restores the قَدِيشَاتْ آلُوهُو /
"Qadeeshat Aloho" headings (74) — Syriac for the Qadishat only.

"""
import json
import os

HOME = os.path.expanduser("~")
DATA = "src/data"


def line_text(line):
    return " ".join(r["t"] for r in line["runs"])


def clean_arabic(lines, counts):
    out = []
    for line in lines:
        if line_text(line).strip() == "قَدِيشَاتْ آلُوهُو":
            counts["qadishat_heading_lines"] += 1
            continue
        runs = []
        for j, run in enumerate(line["runs"]):
            prev = line["runs"][j - 1]["t"] if j else ""
            if prev.strip() in ("مزمور القراءات:", "لحن البخور:",
                                "لحن البخور :", "لحن البخور"):
                counts["tune_runs_after_heading"] += 1
                continue
            if run["t"].startswith("لحن:"):
                counts["lahn_tune_runs"] += 1
                continue
            if run["t"].strip() == "قَدِيشَاتْ آلُوهُو":
                counts["qadishat_heading_runs"] += 1
                continue
            runs.append(run)
        if not runs:
            counts["arabic_lines_removed_whole"] += 1
            continue
        out.append({**line, "runs": runs})
    return out


def clean_english(lines, counts):
    out = []
    for line in lines:
        text = line_text(line).strip()
        if text.startswith("Syriac:"):
            counts["english_syriac_tune_lines"] += 1
            continue
        if text == "Qadeeshat Aloho":
            counts["english_qadeeshat_heading_lines"] += 1
            continue
        out.append(line)
    return out


def main():
    counts = {
        "tune_runs_after_heading": 0,
        "lahn_tune_runs": 0,
        "qadishat_heading_lines": 0,
        "qadishat_heading_runs": 0,
        "arabic_lines_removed_whole": 0,
        "english_syriac_tune_lines": 0,
        "english_qadeeshat_heading_lines": 0,
    }
    for prefix, cleaner in (("artext", clean_arabic),
                            ("entext", clean_english)):
        for chunk in range(10):
            path = os.path.join(DATA, f"{prefix}-{chunk:02d}.json")
            data = json.load(open(path, encoding="utf-8"))
            for key, lines in data.items():
                data[key] = cleaner(lines, counts)
            with open(path, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False,
                          separators=(",", ":"))
    for key, value in counts.items():
        print(f"{key}: {value}")


if __name__ == "__main__":
    main()
