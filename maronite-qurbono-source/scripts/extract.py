#!/usr/bin/env python3
"""Extract Maronite Qorbono app data from the user's PDFs (build-time only).

Sources (never altered):
  sources/Book-of-Offering-Maronite-2012.pdf          (1,936 pp.)
  sources/Book-of-Offering-Maronite-2012-bookmarked.pdf (107 bookmarks)
  sources/Maronite-Combined-Lectionary.pdf            (1,072 pp.)
  sources/reading_pages.json                   (897 reading spans, 419 days)

Outputs:
  src/assets/pages/pNNNN.webp   rendered page images (Arabic + English)
  src/data/spreads.json         965 screens in book order
  src/data/toc.json             bookmarks mapped to screens
  src/data/days.json            419 liturgical days + citations
  src/data/entext-NN.json       selectable English lines + search/highlight data
  src/data/readings-NN.json     reading text grouped by day
  src/data/pageurls-NN.ts       chunked page-image URL modules

Arabic display uses rendered pages because extracted Arabic is visual-order
and corrupts on reversal (ligatures, tatweel, Syriac transliteration).
English extraction is clean and powers text mode + search.
"""
import html
import io
import json
import os
import re
import subprocess
import sys
from multiprocessing import Pool

HOME = os.path.expanduser("~")
BOOK = "sources/Book-of-Offering-Maronite-2012.pdf"
BOOKMARKED = "sources/Book-of-Offering-Maronite-2012-bookmarked.pdf"
LECTIONARY = "sources/Maronite-Combined-Lectionary.pdf"
SPANS = "sources/reading_pages.json"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "src/data")
PAGES_DIR = os.path.join(ROOT, "src/assets/pages")
CACHE = os.path.join(ROOT, ".extract-cache")
DPI = 150
# Crop fractions of the full page (text block). Cover/dividers/front matter uncropped.
CROP = (0.075, 0.065, 0.925, 0.935)
BOOK_RED = "#d22329"

os.makedirs(DATA, exist_ok=True)
os.makedirs(PAGES_DIR, exist_ok=True)
os.makedirs(CACHE, exist_ok=True)


# ---------------------------------------------------------------- pdftohtml
def pdftohtml_xml(pdf, name):
    path = os.path.join(CACHE, name)
    if not os.path.exists(path):
        subprocess.run(["pdftohtml", "-xml", pdf, path], check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return open(path, encoding="utf-8", errors="replace").read()


RUN_RE = re.compile(
    r'<text top="(-?\d+)" left="(-?\d+)" width="(\d+)" height="(\d+)" font="(\d+)">(.*?)</text>',
    re.S)
FONT_RE = re.compile(
    r'<fontspec id="(\d+)" size="([\d.]+)" family="([^"]*)" color="(#[0-9a-fA-F]+)"/>')


def parse_pages(xml):
    """Return {page_number: {width, height, runs:[...]}} with resolved fonts."""
    pages = {}
    fonts = {}  # global: ids accumulate; later definitions overwrite
    for m in re.finditer(
            r'<page number="(\d+)"[^>]*height="(\d+)" width="(\d+)"[^>]*>(.*?)</page>',
            xml, re.S):
        num, height, width, body = int(m.group(1)), int(m.group(2)), int(m.group(3)), m.group(4)
        for fid, size, family, color in FONT_RE.findall(body):
            fonts[fid] = {"size": float(size), "family": family, "color": color.lower()}
        runs = []
        for top, left, w, h, fid, inner in RUN_RE.findall(body):
            text = html.unescape(re.sub(r"<[^>]+>", "", inner))
            # Wingdings ornaments extract as private-use codepoints phone
            # fonts lack (tofu squares): F058/F06E is the red Maltese-cross
            # ornament, shown as ❖ like the Arabic half; F0D8 is ✠.
            text = (text.replace("\uf0d8", "✠")
                        .replace("\uf058", "❖").replace("\uf06e", "❖")
                        .replace("\ufffd", ""))
            if not text.strip():
                continue
            f = fonts.get(fid, {"size": 20, "family": "", "color": "#231f20"})
            runs.append({
                "top": int(top), "left": int(left), "width": int(w), "height": int(h),
                "text": text, "bold": "<b>" in inner, "italic": "<i>" in inner,
                "size": f["size"], "family": f["family"], "color": f["color"],
            })
        pages[num] = {"width": width, "height": height, "runs": runs}
    return pages


def lang_of(page):
    text = " ".join(r["text"] for r in page["runs"])
    ar = len(re.findall(r"[\u0600-\u06FF]", text))
    en = len(re.findall(r"[A-Za-z]", text))
    if ar > en:
        return "ar"
    if en > 0:
        return "en"
    return "blank"


def group_lines(runs, tol=8):
    """Group runs into visual lines by top proximity; sort runs by left."""
    lines = []
    for r in sorted(runs, key=lambda r: (r["top"], r["left"])):
        if lines and abs(r["top"] - lines[-1]["top"]) <= tol:
            lines[-1]["runs"].append(r)
        else:
            lines.append({"top": r["top"], "runs": [r]})
    for ln in lines:
        ln["runs"].sort(key=lambda r: r["left"])
        ln["left"] = min(r["left"] for r in ln["runs"])
        ln["right"] = max(r["left"] + r["width"] for r in ln["runs"])
        ln["bottom"] = max(r["top"] + r["height"] for r in ln["runs"])
        ln["text"] = " ".join(r["text"].strip() for r in ln["runs"]).strip()
        ln["text"] = re.sub(r"\s+", " ", ln["text"])
    return [ln for ln in lines if ln["text"]]


# ------------------------------------------------------------------- images
PALETTE = [(255, 255, 255), (35, 31, 32), (210, 35, 41)]
PALETTE += [(255 - i * 28,) * 3 for i in range(1, 9)]
PALETTE += [(255 - i * 8, 255 - i * 38, 255 - i * 36) for i in range(1, 7)]
PALETTE += [(210 - i * 38, 35 - i * 2, 41 - i * 2) for i in range(1, 5)]


def render_page(job):
    page_num, crop = job
    out = os.path.join(PAGES_DIR, f"p{page_num:04d}.webp")
    if os.path.exists(out):
        return page_num, os.path.getsize(out)
    from PIL import Image
    png_path = os.path.join(CACHE, "png", f"pg-{page_num:04d}.png")
    im = Image.open(png_path).convert("RGB")
    if crop:
        w, h = im.size
        im = im.crop((int(w * CROP[0]), int(h * CROP[1]),
                      int(w * CROP[2]), int(h * CROP[3])))
    pimg = Image.new("P", (1, 1))
    flat = [v for c in PALETTE for v in c]
    flat += [0] * (768 - len(flat))
    pimg.putpalette(flat)
    q = im.quantize(palette=pimg, dither=Image.NONE).convert("RGB")
    q.save(out, lossless=True, method=4)
    return page_num, os.path.getsize(out)


# ---------------------------------------------------------------- bookmarks
def parse_bookmarks():
    data = open(BOOKMARKED, "rb").read()
    objects = {}
    for m in re.finditer(rb"(\d+) 0 obj\n(.*?)endobj", data, re.S):
        objects[int(m.group(1))] = m.group(2)
    # Page order from the /Pages Kids array.
    kids = []
    for body in objects.values():
        if b"/Type /Pages" in body or b"/Type/Pages" in body:
            km = re.search(rb"/Kids\s*\[(.*?)\]", body, re.S)
            if km:
                kids = [int(x) for x in re.findall(rb"(\d+) 0 R", km.group(1))]
    page_index = {obj: i + 1 for i, obj in enumerate(kids)}  # obj -> PDF page

    def unescape(s):
        s = re.sub(rb"\\([0-7]{3})", lambda m: bytes([int(m.group(1), 8)]), s)
        s = s.replace(b"\\(", b"(").replace(b"\\)", b")").replace(b"\\\\", b"\\")
        return s.decode("cp1252", errors="replace")

    def field(body, name):
        m = re.search(rb"/" + name + rb"\s+(\d+) 0 R", body)
        return int(m.group(1)) if m else None

    def dest_page(body):
        a = field(body, b"A")
        if a and a in objects:
            m = re.search(rb"/D\s*\[\s*(\d+) 0 R", objects[a])
            if m:
                return page_index.get(int(m.group(1)))
        m = re.search(rb"/Dest\s*\[\s*(\d+) 0 R", body)
        if m:
            return page_index.get(int(m.group(1)))
        return None

    # Outline root: object with /First and /Count 107 and no /Title.
    root = None
    for num, body in objects.items():
        if b"/Count 107" in body and b"/Title" not in body:
            root = num
    entries = []

    def walk(first_obj, level):
        obj = first_obj
        while obj and obj in objects:
            body = objects[obj]
            tm = re.search(rb"/Title\s*\((.*?)\)\s*\n", body, re.S)
            title = unescape(tm.group(1)) if tm else ""
            entries.append({"title": title, "pdfPage": dest_page(body), "level": level})
            first = field(body, b"First")
            if first:
                walk(first, level + 1)
            obj = field(body, b"Next")

    if root:
        walk(field(objects[root], b"First"), 0)
    return entries


# ---------------------------------------------------------------------- main
def main():
    book = parse_pages(pdftohtml_xml(BOOK, "book.xml"))
    lect = parse_pages(pdftohtml_xml(LECTIONARY, "lectionary.xml"))
    print(f"book pages parsed: {len(book)}, lectionary pages parsed: {len(lect)}")
    langs = {n: lang_of(book[n]) for n in book}

    # Screens in spreads order: cover, pairs (en even, ar odd), last page.
    raw = [(1, None)] + [(i, i + 1) for i in range(2, 1936, 2)] + [(1936, None)]
    spreads = []
    skipped_blank = []
    for en_page, ar_page in raw:
        if ar_page and langs[en_page] == "blank" and langs[ar_page] == "blank":
            skipped_blank.append((en_page, ar_page))
            continue
        if ar_page is None and en_page != 1 and langs[en_page] == "blank":
            skipped_blank.append((en_page, None))  # final blank page
            continue
        if en_page == 1:
            kind = "cover"
        elif ar_page is None:
            kind = "last"
        elif langs[en_page] == "blank":
            kind = "divider"  # blank + English section title (ar slot holds title page)
        elif langs[ar_page] == "en":
            kind = "front"  # PDF 2-3, both English
        else:
            kind = "pair"
        spreads.append({"kind": kind, "en": en_page, "ar": ar_page})
    print(f"screens: {len(spreads)}, skipped blank pairs: {skipped_blank}")
    from collections import Counter
    print("kinds:", Counter(s["kind"] for s in spreads))

    # Printed page number + running-head title + rubric detection (English page).
    for s in spreads:
        page = book[s["en"]] if s["kind"] != "divider" else book[s["ar"]]
        lines = group_lines(page["runs"])
        head = [ln for ln in lines if 100 < ln["top"] < page["height"] * 0.16]
        printed = None
        title = None
        for ln in head:
            m = re.match(r"^(\d{1,3})\s+(.+)$", ln["text"])
            if m and printed is None:
                printed, title = m.group(1), m.group(2)
            elif re.fullmatch(r"\d{1,3}", ln["text"]) and printed is None:
                printed = ln["text"]
            elif len(ln["text"]) > 3 and title is None:
                title = ln["text"]
        if s["kind"] == "divider":
            title = " ".join(ln["text"] for ln in lines if len(ln["text"]) > 2)[:80]
            printed = None
        s["printed"] = printed
        s["title"] = title
        texts = [ln["text"] for ln in lines]
        s["rubric"] = ("Epistle" in texts and "Gospel" in texts)
    print(f"rubric (Epistle+Gospel) spreads: {sum(s['rubric'] for s in spreads)}")

    # TOC
    toc_raw = parse_bookmarks()
    page_to_spread = {}
    for i, s in enumerate(spreads):
        page_to_spread[s["en"]] = i
        if s["ar"]:
            page_to_spread[s["ar"]] = i
    toc = []
    unresolved = []
    for e in toc_raw:
        idx = page_to_spread.get(e["pdfPage"]) if e["pdfPage"] else None
        if idx is None:
            unresolved.append(e)
            continue
        m = re.search(r"\(p\.\s*([^)]+)\)\s*$", e["title"])
        toc.append({
            "title": re.sub(r"\s*\(p\.\s*[^)]+\)\s*$", "", e["title"]).strip(),
            "printed": m.group(1) if m else None,
            "spread": idx,
            "level": e["level"],
        })
    print(f"toc entries: {len(toc)}, unresolved: {unresolved}")

    # Section title per spread from TOC (nearest entry at or before).
    section = None
    toc_by_spread = {}
    for e in toc:
        toc_by_spread.setdefault(e["spread"], e["title"])
    for i, s in enumerate(spreads):
        if i in toc_by_spread:
            section = toc_by_spread[i]
        s["section"] = section

    # English selectable lines + search/highlight data, chunked by 100 spreads.
    def en_lines(spread):
        page = book[spread["en"]]
        pw, ph = page["width"], page["height"]
        out = []
        for ln in group_lines(page["runs"]):
            if ln["top"] < 40:  # corner folio = PDF page number, cropped out of image
                continue
            runs = [{
                "t": r["text"].strip(),
                "red": r["color"] in ("#d22329", "#d11f27", "#ee2d2f", "#ed222d"),
                "bold": r["bold"],
                "italic": r["italic"],
                "size": round(r["size"]),
            } for r in ln["runs"] if r["text"].strip()]
            if not runs:
                continue
            # bbox as fractions of the cropped image
            x0 = (ln["left"] / pw - CROP[0]) / (CROP[2] - CROP[0])
            x1 = (ln["right"] / pw - CROP[0]) / (CROP[2] - CROP[0])
            y0 = (ln["top"] / ph - CROP[1]) / (CROP[3] - CROP[1])
            y1 = (ln["bottom"] / ph - CROP[1]) / (CROP[3] - CROP[1])
            out.append({
                "runs": runs,
                "indent": round(max(0.0, (ln["left"] / pw - 0.155)) * 100, 1),
                "bbox": [round(x0, 3), round(y0, 3), round(x1 - x0, 3), round(y1 - y0, 3)],
                "gap": 0,
            })
        # paragraph gaps from vertical distance
        tops = [ln["top"] for ln in group_lines(page["runs"]) if ln["top"] >= 40]
        for i in range(1, min(len(out), len(tops))):
            if tops[i] - tops[i - 1] > 46:
                out[i]["gap"] = 1
        return out

    n_chunks = (len(spreads) + 99) // 100
    for c in range(n_chunks):
        chunk = {}
        for i in range(c * 100, min((c + 1) * 100, len(spreads))):
            if spreads[i]["kind"] in ("pair", "front", "cover", "last"):
                chunk[str(i)] = en_lines(spreads[i])
        with open(os.path.join(DATA, f"entext-{c:02d}.json"), "w") as f:
            json.dump(chunk, f, ensure_ascii=False, separators=(",", ":"))

    # ------------------------------------------------------------- readings
    spans = json.load(open(SPANS))["reading_spans"]
    days = []  # [{label, readings:[{type, citation, lines}]}]
    for label, _idx, start, end, rtype, _npages, cite in spans:
        label = re.sub(r"\s+", " ", label).strip()
        label = label.replace(
            " Prayer of Forgiveness All of the following Readings are usually proclaimed.",
            " — Prayer of Forgiveness")
        # A new day starts when the in-day index resets to 0 (419 days;
        # one label, Great Saturday Prayer of Forgiveness, occurs twice).
        if _idx == 0 or not days:
            days.append({"label": label, "readings": []})
        lines_out = []
        for pno in range(start, end + 1):
            page = lect[pno]
            for ln in group_lines(page["runs"]):
                t = ln["text"]
                # strip page number (bottom centre) and running day-label head
                if re.fullmatch(r"\d{1,4}", t):
                    continue
                norm = re.sub(r"[^A-Z ]", "", t.upper()).strip()
                label_norm = re.sub(r"[^A-Z ]", "", label.upper()).strip()
                if pno == start and ln["top"] < 95:
                    continue  # small-caps day-label head, first page only
                if pno == start and ln["top"] < 150 and norm and \
                        (norm in label_norm or label_norm in norm):
                    continue
                runs = [{
                    "t": r["text"].strip(),
                    "red": r["color"] == "#ff0000",
                    "bold": r["bold"],
                    "italic": r["italic"],
                    "size": round(r["size"]),
                } for r in ln["runs"] if r["text"].strip()]
                if runs:
                    lines_out.append({"runs": runs, "gap": 0})
        # drop a leading citation line duplicated by the heading we render
        cite_norm = re.sub(r"\s+", " ", cite).strip().lower()
        citation = re.sub(r"\s+", " ", cite).strip()
        while lines_out:
            first_raw = " ".join(r["t"] for r in lines_out[0]["runs"])
            first = re.sub(r"\s+", " ", first_raw).strip().lower()
            if first and (first in cite_norm or cite_norm.startswith(first)
                          or first.startswith(cite_norm)):
                if len(first_raw.strip()) > len(citation):
                    citation = re.sub(r"\s+", " ", first_raw).strip()
                lines_out.pop(0)
            else:
                break
        days[-1]["readings"].append(
            {"type": rtype, "citation": citation, "lines": lines_out})
    print(f"days: {len(days)}, readings: {sum(len(d['readings']) for d in days)}")
    from collections import Counter as C2
    print("reading types:", C2(r["type"] for d in days for r in d["readings"]))

    seen_labels = {}
    for d in days:
        seen_labels[d["label"]] = seen_labels.get(d["label"], 0) + 1
        if seen_labels[d["label"]] > 1:
            d["label"] = f"{d['label']} ({seen_labels[d['label']]})"
    days_index = [{
        "label": d["label"],
        "citations": [r["citation"] for r in d["readings"]],
        "types": [r["type"] for r in d["readings"]],
    } for d in days]
    with open(os.path.join(DATA, "days.json"), "w") as f:
        json.dump(days_index, f, ensure_ascii=False, separators=(",", ":"))
    n_rchunks = (len(days) + 59) // 60
    for c in range(n_rchunks):
        chunk = {str(i): days[i]["readings"]
                 for i in range(c * 60, min((c + 1) * 60, len(days)))}
        with open(os.path.join(DATA, f"readings-{c:02d}.json"), "w") as f:
            json.dump(chunk, f, ensure_ascii=False, separators=(",", ":"))

    with open(os.path.join(DATA, "spreads.json"), "w") as f:
        json.dump([{k: s[k] for k in ("kind", "en", "ar", "printed", "title", "section", "rubric")}
                   for s in spreads], f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(DATA, "toc.json"), "w") as f:
        json.dump(toc, f, ensure_ascii=False, separators=(",", ":"))

    # --------------------------------------------------------------- images
    jobs = []
    needed = set()
    for s in spreads:
        if s["kind"] == "divider":
            needed.add((s["ar"], False))
        elif s["kind"] in ("cover", "front", "last"):
            needed.add((s["en"], False))
            if s["ar"]:
                needed.add((s["ar"], False))
        else:
            needed.add((s["en"], True))
            needed.add((s["ar"], True))
    jobs = sorted(needed)
    print(f"page images to render: {len(jobs)}")
    if "--skip-images" not in sys.argv:
        png_dir = os.path.join(CACHE, "png")
        os.makedirs(png_dir, exist_ok=True)
        if len(os.listdir(png_dir)) < 1936:
            subprocess.run(["pdftoppm", "-png", "-r", str(DPI), BOOK,
                            os.path.join(png_dir, "pg")], check=True)
        with Pool(3) as pool:
            sizes = pool.map(render_page, jobs, chunksize=16)
        total = sum(sz for _n, sz in sizes)
        print(f"images done: {len(sizes)}, total {total/1e6:.1f} MB, "
              f"mean {total/len(sizes)/1024:.0f} KB")

    # Chunked page-URL modules (100 spreads per chunk).
    for c in range(n_chunks):
        imports, entries = [], []
        seen = {}
        for i in range(c * 100, min((c + 1) * 100, len(spreads))):
            s = spreads[i]
            for side in ("ar", "en"):
                pno = s[side]
                if pno is None or (s["kind"] == "divider" and side == "en"):
                    continue
                if pno not in seen:
                    var = f"p{pno}"
                    seen[pno] = var
                    imports.append(
                        f'import {var} from "../assets/pages/p{pno:04d}.webp";')
            ar_var = seen.get(s["ar"], "null") if s["kind"] != "divider" else seen.get(s["ar"], "null")
            en_var = seen.get(s["en"], "null") if s["kind"] != "divider" else "null"
            entries.append(f'  {i}: {{ ar: {ar_var}, en: {en_var} }},')
        body = "\n".join(imports) + "\n\nexport const pageUrls: Record<number, " \
            "{ ar: string | null; en: string | null }> = {\n" + "\n".join(entries) + "\n};\n"
        with open(os.path.join(DATA, f"pageurls-{c:02d}.ts"), "w") as f:
            f.write(body)
    print("done")


if __name__ == "__main__":
    main()
