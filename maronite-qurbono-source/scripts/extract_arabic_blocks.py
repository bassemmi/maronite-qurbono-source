#!/usr/bin/env python3
"""Arabic half exactly as printed, for every pair spread (build-time only).

User decision 2026-12-26: do for the rest of the app what was done for
the Christmas Psalm of the Readings — the Arabic column exactly as
printed in the original Book of Offering PDF, accents included,
Syriac removed. Reflowed text cannot match the printed page (partial
vocalization, tatweel justification, Lotus ligature mark placement),
so the Arabic half is now printed-page block slices:

- One masked page image per pair spread
  (src/assets/arpages/a<spread>.webp): the Arabic page cropped
  to the text column, with every Tholoth (Syriac-script) glyph and
  every removed Syriac tune label (scripts/remove_syriac_tune_labels.py:
  the tune after مزمور القراءات:/لحن البخور:, لحن: <tune>, and the
  قَدِيشَاتْ آلُوهُو heading) painted out, and the running head/rule
  masked. What remains is the printed Arabic column only.
- Slice metadata per spread (src/data/arslices-NN.json): each
  aligned unit's Arabic lines (the same block units the app aligns
  against the English — alignUnits below is a port of App.tsx) are
  grouped into block slices: full text-column width, or the Arabic
  hymn column (x 82..286) where the printed page sets Arabic beside
  the Syriac column, scaled up like the Christmas stanza crops.
  A slice records its line range in the titled Arabic line array,
  its box in the cropped page image (points), column flag, and the
  lines' Arabic as alt text. Slices are not selectable; the English
  half, headings in Contents/search, and the Christmas Psalm's
  text headings remain text.
- Page-image URL modules (src/data/arpages-NN.ts), chunked by
  100 spreads like the text, so only the current spread's image (and
  its neighbours', for the page turn) is fetched.

The Christmas Psalm spread (97) keeps its existing stanza crops and
text headings and is excluded here. Divider/cover/front spreads have
no Arabic text half and are excluded (divider Arabic titles are
already printed crops).

Requires PyMuPDF + Pillow at build time only.
Qadishat exception (2026-12-26): scripts/restore_qadishat.py
runs after this and pastes the Qadishat heading/Syriac bands
back into the masked images (74 spreads).

"""
import json
import os
import re
import sys
from multiprocessing import Pool

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import extract_arabic as ea  # noqa: E402
import pymupdf  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

HOME = os.path.expanduser("~")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = f"{ROOT}/src/data"
ASSETS = f"{ROOT}/src/assets/arpages"
CHRISTMAS_SPREAD = 97
DPI = 240
# Crop of the Arabic page kept in the image, PDF points: the text
# column (x 82..527, labels to 527, جلوس from 82) with a small pad,
# from below the running head to below the last line.
OX, OY, CW, CH = 72.0, 104.0, 465.0, 681.0
MASK_TOP = 122.5  # running head + rule painted out above this y
FULL_BOX = (76.0, 533.0)   # full text column slice x-range
COL_BOX = (82.0, 286.0)    # Arabic hymn column slice x-range

PALETTE = [(255, 255, 255), (35, 31, 32), (210, 35, 41)]
PALETTE += [(255 - i * 28,) * 3 for i in range(1, 9)]
PALETTE += [(255 - i * 8, 255 - i * 38, 255 - i * 36) for i in range(1, 7)]
PALETTE += [(210 - i * 38, 35 - i * 2, 41 - i * 2) for i in range(1, 5)]


def load_json(name):
    with open(os.path.join(DATA, name), encoding="utf-8") as f:
        return json.load(f)


def load_chunks(prefix):
    out = {}
    for c in range(10):
        out.update(load_json(f"{prefix}-{c:02d}.json"))
    return out


# ------------------------------------------------------- alignUnits port
# Port of blockStarts/alignUnits in src/App.tsx. The slice line
# ranges must fall inside the units the app computes, so this must
# stay in step with the client.
def line_text(line):
    return " ".join(r["t"] for r in line["runs"])


def line_y(line, arabic):
    if arabic:
        return line.get("y") or 0
    bbox = line.get("bbox")
    return bbox[1] if bbox else 0


def block_starts(lines, arabic):
    out = []

    def all_red(l):
        return bool(l["runs"]) and all(r["red"] for r in l["runs"])

    def rubric_small(l):
        return all_red(l) and max(r["size"] for r in l["runs"]) <= 20

    for i in range(1, len(lines)):
        line, prev = lines[i], lines[i - 1]
        if line.get("noBlockStart"):
            continue
        first = line["runs"][0] if line["runs"] else None
        jump = line_y(line, arabic) - line_y(prev, arabic)
        kind = None
        if first and first["red"] and first["bold"] and first["size"] >= 21:
            kind = "speaker"
        elif rubric_small(line) and not all_red(prev):
            kind = "rubric"
        elif (line.get("gap") == 1 or line.get("align") == "center"
              or jump > (0.055 if arabic else 0.04)):
            kind = "other"
        if kind:
            out.append({"index": i, "y": line_y(line, arabic), "kind": kind})
    return out


def align_units(ar_lines, en_lines):
    ca = block_starts(ar_lines, True)
    ce = block_starts(en_lines, False)
    n, m = len(ca), len(ce)
    skip = 0.035

    def match_cost(a, e):
        dy = abs(a["y"] - e["y"])
        same = a["kind"] == e["kind"]
        if dy > (0.12 if same else 0.06):
            return float("inf")
        return dy * 0.5 if same else dy + 0.03

    dp = [[0.0] * (m + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        dp[i][m] = dp[i + 1][m] + skip
    for j in range(m - 1, -1, -1):
        dp[n][j] = dp[n][j + 1] + skip
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            dp[i][j] = min(match_cost(ca[i], ce[j]) + dp[i + 1][j + 1],
                           skip + dp[i + 1][j], skip + dp[i][j + 1])

    def split_at_y(lines, arabic, y):
        for idx, l in enumerate(lines):
            if line_y(l, arabic) >= y - 0.015:
                return idx
        return len(lines)

    bounds = []
    i = j = 0
    while i < n or j < m:
        if i < n and j < m:
            cost = match_cost(ca[i], ce[j])
            if cost != float("inf") and abs(dp[i][j] - (cost + dp[i + 1][j + 1])) < 1e-9:
                bounds.append((ca[i]["index"], ce[j]["index"]))
                i += 1
                j += 1
                continue
        if i < n and (j >= m or abs(dp[i][j] - (skip + dp[i + 1][j])) < 1e-9):
            bounds.append((ca[i]["index"], split_at_y(en_lines, False, ca[i]["y"])))
            i += 1
            continue
        bounds.append((split_at_y(ar_lines, True, ce[j]["y"]), ce[j]["index"]))
        j += 1

    units = []
    pa = 0
    en_first = en_lines[0] if en_lines else None
    ar_first = ar_lines[0] if ar_lines else None
    pe = 1 if (en_first and line_y(en_first, False) < 0.085
               and (not ar_first or line_y(ar_first, True) > 0.085)
               and re.match(r"\s*(\d+|[IVX]+)\b", line_text(en_first))) else 0
    for a, e in bounds + [(len(ar_lines), len(en_lines))]:
        na, ne = max(a, pa), max(e, pe)
        if na > pa or ne > pe:
            units.append({"ar": list(range(pa, na)), "en": list(range(pe, ne))})
        pa, pe = na, ne
    return units or [{"ar": [], "en": []}]


# ------------------------------------------------------------ page glyphs
def extracted_lines(page):
    """Visual lines with glyphs, as extract_arabic sees the page.

    Keeps Syriac-only and tune-label lines (extract_page drops them)
    so removed lines can be detected and masked.
    """
    chars = ea.page_chars(page)
    if not chars:
        return []
    arabic = sum(1 for c in chars if ea.ARABIC_LETTER.match(c["c"]))
    latin = sum(1 for c in chars if ea.LTR_CHAR.match(c["c"]))
    rtl = arabic >= latin
    out = []
    for ln in ea.group_lines(chars):
        if ln["y"] < 130:
            continue  # running head + folio
        runs = ea.line_to_runs(ln["chars"], rtl=rtl)
        out.append({
            "baseline": ln["y"],
            "chars": ln["chars"],
            "text": " ".join(r["t"] for r in runs),
            "had_tholoth": any(c["font"].startswith("Tholoth")
                               for c in ln["chars"]),
        })
    return out


def norm(text):
    return re.sub(r"\s+", " ", text).strip()


def tune_mask_glyphs(line):
    """Glyphs of removed Syriac tune labels in one visual line.

    Mirrors remove_syriac_tune_labels.py: the tune run after
    مزمور القراءات:/لحن البخور: (smaller type left of the heading),
    لحن: <tune> (left of the speaker label, or the whole line), and
    the قَدِيشَاتْ آلُوهُو heading (وقوف at the left margin stays).
    Used to exclude tune glyphs from line geometry; the painted mask
    itself is a region (mask_regions), because glyph boxes do not
    cover every dot and stretch of the ink.
    """
    text = line["text"]
    glyphs = [c for c in line["chars"]
              if not c["dropped"] and c["c"] != " "
              and not c["font"].startswith("Tholoth")]
    if not glyphs:
        return []
    if "قَدِيشَاتْ" in text:
        return [c for c in glyphs if c["x0"] > 140]
    if "مزمور القراءات" in text or "لحن البخور" in text:
        # Heading is size 30 in app units (25pt); the tune is 23 (19pt).
        return [c for c in glyphs if c["size"] <= 23]
    if "لحن:" in text:
        # Speaker label sits at the right edge; the tune is left of it.
        right = max(c["x1"] for c in glyphs)
        label = [c for c in glyphs if c["x1"] > right - 70]
        if label and min(c["x0"] for c in label) > 300:
            edge = min(c["x0"] for c in label) - 15
            return [c for c in glyphs if c["x1"] < edge]
        return glyphs  # standalone لحن: line, removed whole
    return []


def mask_regions(line):
    """White-out regions for one visual line: the Syriac column and
    removed tune labels, as whole regions so no speckles remain."""
    chars = [c for c in line["chars"] if c["c"] != " "]
    if not chars:
        return []
    top = min(c["y0"] for c in chars) - 2
    bottom = max(c["y1"] for c in chars) + 2
    text = line["text"]
    regions = []
    if line["had_tholoth"]:
        kept = [c for c in chars if not c["dropped"]
                and not c["font"].startswith("Tholoth")]
        if kept and max(c["x1"] for c in kept) <= 295:
            # Arabic column left, Syriac column right: mask the whole
            # Syriac side of this line's band.
            regions.append((295.0, top, 537.0, bottom))
        else:
            # Arabic text shares the line with Syriac (rubrics): mask
            # the Tholoth glyphs with a generous pad.
            for c in chars:
                if c["font"].startswith("Tholoth"):
                    regions.append((c["x0"] - 3, c["y0"] - 3,
                                    c["x1"] + 3, c["y1"] + 3))
    if "قَدِيشَاتْ" in text:
        regions.append((140.0, top, 537.0, bottom))
    elif "مزمور القراءات" in text or "لحن البخور" in text:
        heading = [c for c in chars if not c["dropped"] and c["size"] > 23]
        tune = tune_mask_glyphs(line)
        if heading and tune:
            # Only the tune's own x-range: جلوس/وقوف at the left
            # margin share this band and must not be clipped.
            regions.append((min(c["x0"] for c in tune) - 4, top,
                            min(c["x0"] for c in heading) - 4, bottom))
    elif "لحن:" in text:
        glyphs = [c for c in chars if not c["dropped"]
                  and not c["font"].startswith("Tholoth")]
        right = max((c["x1"] for c in glyphs), default=0)
        label = [c for c in glyphs if c["x1"] > right - 70]
        tune = tune_mask_glyphs(line)
        if label and min(c["x0"] for c in label) > 300 and tune:
            regions.append((min(c["x0"] for c in tune) - 4, top,
                            min(c["x0"] for c in label) - 15, bottom))
        else:
            regions.append((72.0, top, 537.0, bottom))
    return regions


def match_lines(ar_lines, ext_lines):
    """Match app Arabic lines to extracted visual lines, in order.

    Returns (matches, removed_between): matches[i] is the extracted
    line index for app line i (or None); removed_between[i] is True
    when a removed line (Syriac-only, قَدِيشَاتْ, standalone لحن:)
    sits between app lines i-1 and i.
    """
    matches = []
    removed_between = []
    j = 0
    for i, ar in enumerate(ar_lines):
        want = norm(line_text(ar))
        found = None
        k = j
        while k < len(ext_lines):
            have = norm(ext_lines[k]["text"])
            if have == want or (want and have.startswith(want)) \
                    or (want and want in have and "قَدِيشَاتْ" in have):
                found = k
                break
            k += 1
        if found is None:
            matches.append(None)
            removed_between.append(False)
            continue
        removed_between.append(found > j and i > 0)
        matches.append(found)
        j = found + 1
    return matches, removed_between


def line_geometry(ext_line, mask_ids):
    kept = [c for c in ext_line["chars"]
            if not c["dropped"] and c["c"] != " "
            and not c["font"].startswith("Tholoth")
            and id(c) not in mask_ids]
    if not kept:
        return None
    return {
        "top": min(c["y0"] for c in kept),
        "bottom": max(c["y1"] for c in kept),
        "left": min(c["x0"] for c in kept),
        "right": max(c["x1"] for c in kept),
        "baseline": ext_line["baseline"],
        "column": ext_line["had_tholoth"]
        and max(c["x1"] for c in kept) <= 295,
    }


def spread_slices(spread_idx, spread, ar_lines, en_lines, titles, doc):
    """Block slices + mask rects for one pair spread."""
    crops = titles.get(str(spread_idx), [])
    titled = ([{"runs": [], "gap": 0, "align": "center", "y": c["y"],
                "img": True} for c in crops] + ar_lines)
    page = doc[spread["ar"] - 1]
    ext = extracted_lines(page)
    matches, removed_between = match_lines(ar_lines, ext)

    mask_rects = []
    for ln in ext:
        mask_rects.extend(mask_regions(ln))

    geo = []
    for i, ar in enumerate(ar_lines):
        m = matches[i]
        if m is None:
            geo.append(None)
            continue
        mask_ids = {id(c) for c in tune_mask_glyphs(ext[m])}
        geo.append(line_geometry(ext[m], mask_ids))

    # Title geometry from titles.json (y is bbox top / page height,
    # wFrac its width as a fraction of the 445pt text column).
    title_geo = []
    for c in crops:
        w_pt = c["wFrac"] * 445.0
        h_pt = w_pt * c["h"] / c["w"]
        title_geo.append({"top": c["y"] * 850.394,
                          "bottom": c["y"] * 850.394 + h_pt,
                          "column": False, "baseline": c["y"] * 850.394})

    units = align_units(titled, en_lines)
    slices = []
    unmatched = sum(1 for g in geo if g is None)
    for unit in units:
        # Group the unit's Arabic lines into slices: title lines and
        # full-column lines together, hymn-column lines together,
        # splitting where a removed line intervenes or the printed
        # gap is a page break in the text (index pages).
        groups = []
        for ti in unit["ar"]:
            if ti < len(crops):
                g, col, removed = title_geo[ti], False, False
                alt = ""
            else:
                ai = ti - len(crops)
                g = geo[ai]
                if g is None:
                    groups.append(None)
                    continue
                col = g["column"]
                removed = removed_between[ai]
                alt = norm(line_text(ar_lines[ai]))
            if (groups and groups[-1] is not None
                    and groups[-1]["col"] == col and not removed
                    and g["top"] - groups[-1]["bottom"] < 90):
                grp = groups[-1]
                grp["e"] = ti + 1
                grp["bottom"] = max(grp["bottom"], g["bottom"])
                grp["alt"] = (grp["alt"] + " " + alt).strip()
            else:
                groups.append({"s": ti, "e": ti + 1, "col": col,
                               "top": g["top"], "bottom": g["bottom"],
                               "alt": alt})
        for grp in groups:
            if grp is None:
                continue
            x0, x1 = COL_BOX if grp["col"] else FULL_BOX
            y0 = max(OY, grp["top"] - 4)
            y1 = min(OY + CH, grp["bottom"] + 4)
            # Glyph boxes overlap neighbouring lines when lines are
            # close (جلوس under the مزمور القراءات line), so an
            # unclipped box shows fragments of the line above or
            # below. Clip at the midpoint between baselines.
            titled_geo = title_geo + geo
            first = titled_geo[grp["s"]]
            last = titled_geo[grp["e"] - 1]
            if grp["s"] >= len(crops) and grp["s"] > 0:
                prev = titled_geo[grp["s"] - 1]
                if (prev is not None and grp["s"] - 1 >= len(crops)
                        and prev["baseline"] < first["baseline"]):
                    y0 = max(y0, (prev["baseline"]
                                  + first["baseline"]) / 2)
            if grp["e"] - 1 >= len(crops) and grp["e"] < len(titled_geo):
                nxt = titled_geo[grp["e"]]
                if (nxt is not None
                        and nxt["baseline"] > last["baseline"]):
                    y1 = min(y1, (last["baseline"]
                                  + nxt["baseline"]) / 2)
            slices.append({
                "s": grp["s"], "e": grp["e"],
                "x": round(x0 - OX, 1), "y": round(y0 - OY, 1),
                "w": round(x1 - x0, 1), "h": round(y1 - y0, 1),
                "col": 1 if grp["col"] else 0,
                "alt": grp["alt"],
            })
    return slices, mask_rects, unmatched, len(units)


def render_masked_page(job):
    spread_idx, pdf_page, mask_rects = job
    out = os.path.join(ASSETS, f"a{spread_idx}.webp")
    if os.path.exists(out) and os.path.getsize(out) > 0:
        return spread_idx, os.path.getsize(out)
    doc = pymupdf.open(ea.BOOK)
    page = doc[pdf_page - 1]
    clip = pymupdf.Rect(OX, OY, OX + CW, OY + CH)
    pix = page.get_pixmap(dpi=DPI, clip=clip)
    img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    draw = ImageDraw.Draw(img)
    scale = DPI / 72.0
    # Running head + rule.
    draw.rectangle([0, 0, pix.width, (MASK_TOP - OY) * scale],
                   fill=(255, 255, 255))
    for x0, y0, x1, y1 in mask_rects:
        pad = 1.2
        draw.rectangle([(x0 - pad - OX) * scale, (y0 - pad - OY) * scale,
                        (x1 + pad - OX) * scale, (y1 + pad - OY) * scale],
                       fill=(255, 255, 255))
    pimg = Image.new("P", (1, 1))
    flat = [v for c in PALETTE for v in c]
    flat += [0] * (768 - len(flat))
    pimg.putpalette(flat)
    q = img.quantize(palette=pimg, dither=Image.NONE).convert("RGB")
    q.save(out, "WEBP", lossless=True, method=1)
    return spread_idx, os.path.getsize(out)


_WORKER = {}


def _init_worker():
    _WORKER["spreads"] = load_json("spreads.json")
    _WORKER["titles"] = load_json("titles.json")
    _WORKER["ar"] = load_chunks("artext")
    _WORKER["en"] = load_chunks("entext")
    _WORKER["doc"] = pymupdf.open(ea.BOOK)


def _spread_job(i):
    slices, masks, unmatched, nunits = spread_slices(
        i, _WORKER["spreads"][i], _WORKER["ar"].get(str(i), []),
        _WORKER["en"].get(str(i), []), _WORKER["titles"],
        _WORKER["doc"])
    return i, slices, masks, unmatched, nunits


def main():
    sample = [int(a) for a in sys.argv[1:]]
    spreads = load_json("spreads.json")
    titles = load_json("titles.json")
    ar_all = load_chunks("artext")
    en_all = load_chunks("entext")
    doc = pymupdf.open(ea.BOOK)
    os.makedirs(ASSETS, exist_ok=True)

    targets = [i for i, s in enumerate(spreads)
               if s["kind"] == "pair" and i != CHRISTMAS_SPREAD
               and (not sample or i in sample)]
    all_slices = {}
    jobs = []
    total_unmatched = 0
    total_units = 0
    if sample:
        results = []
        for i in targets:
            slices, masks, unmatched, nunits = spread_slices(
                i, spreads[i], ar_all.get(str(i), []),
                en_all.get(str(i), []), titles, doc)
            results.append((i, slices, masks, unmatched, nunits))
    else:
        with Pool(6, initializer=_init_worker) as pool:
            results = pool.map(_spread_job, targets, chunksize=8)
    for i, slices, masks, unmatched, nunits in results:
        all_slices[i] = slices
        jobs.append((i, spreads[i]["ar"], masks))
        total_unmatched += unmatched
        total_units += nunits
        if sample:
            print(f"spread {i} printed {spreads[i]['printed']} "
                  f"units {nunits} slices {len(slices)} "
                  f"unmatched {unmatched} masks {len(masks)}")
            for s in slices:
                print("  ", s)
    print(f"spreads {len(targets)} units {total_units} "
          f"slices {sum(len(v) for v in all_slices.values())} "
          f"column slices {sum(1 for v in all_slices.values() for s in v if s['col'])} "
          f"unmatched lines {total_unmatched}")

    with Pool(6) as pool:
        sizes = pool.map(render_masked_page, jobs, chunksize=8)
    total = sum(sz for _i, sz in sizes)
    print(f"images {len(sizes)} total {total / 1e6:.1f} MB "
          f"mean {total / max(1, len(sizes)) / 1024:.0f} KB")

    if sample:
        return
    # Slice metadata, chunked by 100 spreads like the text.
    for c in range(10):
        chunk = {str(i): all_slices[i] for i in targets if i // 100 == c}
        path = os.path.join(DATA, f"arslices-{c:02d}.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(chunk, f, ensure_ascii=False, separators=(",", ":"))
        print(path, os.path.getsize(path) // 1024, "KB")
    # Page-image URL modules, chunked the same way (explicit imports;
    # each image is fetched only when its spread is shown or turned to).
    for c in range(10):
        idxs = [i for i in targets if i // 100 == c]
        lines = ["// Masked Arabic page images (see "
                 "scripts/extract_arabic_blocks.py)."]
        for i in idxs:
            lines.append(f'import a{i} from "../assets/arpages/a{i}.webp";')
        entries = ", ".join(f"{i}: a{i}" for i in idxs)
        lines.append(f"export const AR_PAGES: Record<number, string> = "
                     f"{{ {entries} }};")
        path = os.path.join(DATA, f"arpages-{c:02d}.ts")
        with open(path, "w", encoding="utf-8") as f:
            f.write("\n".join(lines) + "\n")
        print(path, len(idxs), "pages")


if __name__ == "__main__":
    main()
