#!/usr/bin/env python3
"""Clean readings data to match the original lectionary PDFs.

User decision 2026-12-26: readings exactly like the original
lectionary PDFs' presentation and text (Old Testament, Epistles and
Gospels lectionaries). The app data was extracted from the generated
combined lectionary; on 32 readings the season/day heading and the
citation line leaked into the reading lines as bold small-caps
fragments (e.g. "W EEK OF THE A NNOUNCEMENT TO Z ECHARIAH" /
"SUNDAY: Zechariah" / "Genesis 17:15–22 The Sign of the Covenant"
above the introduction). This script removes those heading lines —
the day heading and citation are rendered by the app, in the
originals' presentation — and keeps the citation line's title where
the stored citation had lost it.

It also restores the Old Testament citation titles the combined
data dropped, verified in Maronite-Old-Testament-Readings.pdf:
Jeremiah 23:5-8 The Righteous Branch of David (p.15),
Micah 4:1-4 Peace and Security through Obedience (p.16),
Genesis 21:1-5 The Birth of Isaac (p.17),
1 Kings 3:5-7, 9-12, 14 Solomon's Prayer for Wisdom (p.18),
Isaiah 53:7-12 The Suffering Servant (p.37),
Jeremiah 31:31-35 The New Covenant (p.38),
Zechariah 1:1-6 Israel Urged to Repent (p.39),
Isaiah 52:7-12 Let Zion Rejoice (p.42),
2 Maccabees 10:1-6a, 7b-8 Purification of the Temple (p.5).
Old Testament titles keep the original's straight apostrophes.
days.json citations are updated to match. Idempotent.
"""
import json
import os
import re

HOME = os.path.expanduser("~")
DATA = "src/data"

OT_TITLES = {
    "Jeremiah 23:5–8": "Jeremiah 23:5–8 The Righteous Branch of David",
    "Micah 4:1–4": "Micah 4:1–4 Peace and Security through Obedience",
    "Genesis 21:1–5": "Genesis 21:1–5 The Birth of Isaac",
    "1 Kings 3:5–7, 9–12, 14":
        "1 Kings 3:5–7, 9–12, 14 Solomon's Prayer for Wisdom",
    "Isaiah 53:7–12": "Isaiah 53:7–12 The Suffering Servant",
    "Jeremiah 31:31–35": "Jeremiah 31:31–35 The New Covenant",
    "Zechariah 1:1–6": "Zechariah 1:1–6 Israel Urged to Repent",
    "Isaiah 52:7–12": "Isaiah 52:7–12 Let Zion Rejoice",
    "2 Maccabees 10:1–6a, 7b–8":
        "2 Maccabees 10:1–6a, 7b–8 Purification of the Temple",
}

CITATION_LIKE = re.compile(r"^(\d\s*)?[A-Z][a-z]+ \d+[:\d]")


def line_text(line):
    return " ".join(r["t"] for r in line["runs"])


def clean_reading(reading, counts):
    lines = reading["lines"]
    # Drop leading bold heading fragments (season/day small caps).
    while lines and lines[0]["runs"] and \
            all(r["bold"] for r in lines[0]["runs"]):
        lines = lines[1:]
        counts["heading_lines_removed"] += 1
    # Drop a leading citation line duplicated by the rendered
    # citation, keeping its title if the stored citation is shorter.
    if lines:
        first = re.sub(r"\s+", " ", line_text(lines[0])).strip()
        if CITATION_LIKE.match(first) and \
                first.split(":")[0].split()[-2:] == \
                reading["citation"].split(":")[0].split()[-2:]:
            if len(first) > len(reading["citation"]):
                reading["citation"] = first
                counts["citation_titles_restored"] += 1
            lines = lines[1:]
            counts["citation_lines_removed"] += 1
    reading["lines"] = lines
    if reading["type"] == "OT" and reading["citation"] in OT_TITLES:
        reading["citation"] = OT_TITLES[reading["citation"]]
        counts["ot_titles_restored"] += 1
    return reading


def main():
    counts = {"heading_lines_removed": 0, "citation_lines_removed": 0,
              "citation_titles_restored": 0, "ot_titles_restored": 0}
    days = json.load(open(os.path.join(DATA, "days.json"),
                          encoding="utf-8"))
    for c in range(7):
        path = os.path.join(DATA, f"readings-{c:02d}.json")
        data = json.load(open(path, encoding="utf-8"))
        for key, readings in data.items():
            cleaned = [clean_reading(r, counts) for r in readings]
            data[key] = cleaned
            day = days[int(key)]
            day["citations"] = [r["citation"] for r in cleaned]
            day["types"] = [r["type"] for r in cleaned]
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(DATA, "days.json"), "w", encoding="utf-8") as f:
        json.dump(days, f, ensure_ascii=False, separators=(",", ":"))
    print(counts)


if __name__ == "__main__":
    main()
