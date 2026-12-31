#!/usr/bin/env python3
"""Build src/data/sections.json: the section map of every service.

Each of the 74 services in the Book of Offering repeats the same
order (the user's arrangement, 2026-12-26): Entrance Hymn,
Opening Prayers, Prayer of Forgiveness, Qadishat, Psalm of the
Readings, Epistle and Gospel (the prayers and rubrics around the
readings, ending at the Gospel's conclusion), then the Homily
rubric that follows the readings. Boundaries are found from the
printed English headings in the extracted text: the five red
headings, the Qadishat's "(You are holy, O God)" subtitle (the
Qadishat has no English heading; in 19 services the Prayer of
Forgiveness conclusion stands above it on the same page), and the
Homily heading. A trailing footnote on a service's first page
(Christmas and the Finding only) is recorded so the Entrance
section can carry it at its end instead of mid-hymn.

Run from the artifact root: python3 scripts/build_sections.py
"""
import glob
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "client", "src", "data")


def load(name):
    with open(os.path.join(DATA, name), encoding="utf-8") as f:
        return json.load(f)


def line_text(line):
    return "".join(run["t"] for run in line["runs"]).strip()


def main():
    toc = load("toc.json")
    en = {}
    for path in sorted(glob.glob(os.path.join(DATA, "entext-*.json"))):
        with open(path, encoding="utf-8") as f:
            en.update(json.load(f))

    # Service starts: level-1 contents entries from the first
    # service (Consecration, spread 19) to the last saint's feast
    # (spread 758), before the Pre-Anaphora (769). Two entries
    # share the Cross service's start spread; it is one service.
    starts = sorted({
        e["spread"] for e in toc
        if e["level"] == 1 and 19 <= e["spread"] <= 768
    })
    assert len(starts) == 74, len(starts)
    toc_starts = sorted({e["spread"] for e in toc})

    def service_end(start):
        later = [s for s in toc_starts if s > start]
        return later[0] if later else 964

    def find(start, end, text):
        hits = [
            (spread, i)
            for spread in range(start, end)
            for i, line in enumerate(en.get(str(spread), []))
            if line_text(line) == text
        ]
        assert len(hits) == 1, (start, text, hits)
        return hits[0]

    services = []
    for start in starts:
        end = service_end(start)
        title = next(
            e["title"] for e in toc
            if e["level"] == 1 and e["spread"] == start
        )
        opening = find(start, end, "Opening Prayers")
        forgiveness = find(start, end, "Prayer of Forgiveness")
        qadishat = find(start, end, "(You are holy, O God)")
        psalm = find(start, end, "Psalm of the Readings")
        epistle = find(start, end, "Epistle")
        homily = find(start, end, "Homily")
        # Headings stand at the top of their printed page (line 1,
        # under the running head), the Psalm's under "Readings".
        assert opening[1] == 1 and forgiveness[1] == 1, (start, opening, forgiveness)
        assert psalm[1] == 2 and epistle[1] == 1, (start, psalm, epistle)
        assert qadishat[0] == psalm[0] - 1, (start, qadishat, psalm)
        assert epistle[0] == psalm[0] + 1, (start, epistle, psalm)
        assert homily[0] == epistle[0] + 1, (start, homily, epistle)
        anchors = [start, opening[0], forgiveness[0], qadishat[0],
                   psalm[0], epistle[0], homily[0]]
        assert anchors == sorted(set(anchors)), (start, anchors)

        # Trailing footnote on the first page: red small lines at
        # the foot beginning "(*" (Christmas, the Finding).
        first = en[str(start)]
        footnote_from = None
        for i in range(len(first) - 1, 0, -1):
            line = first[i]
            if line["runs"] and all(r["red"] for r in line["runs"]) \
                    and max(r["size"] for r in line["runs"]) <= 19:
                footnote_from = i
            else:
                break
        if footnote_from is not None and not line_text(
                first[footnote_from]).startswith("(*"):
            footnote_from = None

        services.append({
            "start": start,
            "title": title,
            "opening": opening[0],
            "forgiveness": forgiveness[0],
            "qadishatSpread": qadishat[0],
            "qadishatLine": qadishat[1],
            "psalm": psalm[0],
            "epistle": epistle[0],
            "homilySpread": homily[0],
            "homilyLine": homily[1],
            "footnoteFrom": footnote_from,
        })

    out = os.path.join(DATA, "sections.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump({"services": services}, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"wrote {out}: {len(services)} services")


if __name__ == "__main__":
    main()
