#!/usr/bin/env python3
"""Extract reflowable Arabic text lines for every spread (build-time only).

Source: sources/Book-of-Offering-Maronite-2012.pdf
Output: src/data/artext-NN.json  (chunked by 100 spreads, same
Line/Run shape as entext, plus optional run.sp / line.align)

Glyph source is PyMuPDF get_texttrace(), NOT rawdict. The 2026-12-25
accent audit found rawdict loses/mislabels the tashkeel: line-final
accents are separate fragments that rawdict merges at a bogus
right-margin x with the wrong codepoint (2,826 marks were dropped as
"stray"), and its zero-width ligature swap moved the superscript alef
(U+0670) after the following letter (هذِٰهِ for هٰذِهِ, 914 places).

Texttrace gives each glyph's codepoint, glyph id, origin and bbox in
visual order; reversing glyph units (a glyph plus its -1 continuation
codepoints) restores logical order with every mark after its letter,
including lam-alef, في and combined shadda+vowel glyphs. Mark-only
fragments (4,147, mostly line-final accents) are inserted after the
letter they sit over, by x position. Lotus glyph 228 is the kasra
glyph (extracts as U+FFFD) and is mapped to U+0650; Lotus-Bold glyph
178 is the يحْتَ ligature in the يُحْتَفل rubrics (ToUnicode gives
only ي, dropping the ح). Other U+FFFD / 'å' are Tholoth justification
stretches, removed like tatweel. Digit/Latin runs are LTR islands
kept in ascending-x order.

Syriac removal (user decision 2026-12-26, whole app): forget the
Syriac script, only Arabic. Every Tholoth glyph (the Syriac-script
font; 272 spreads, hymn/Psalm-of-the-Readings columns and the
anaphoras' Syriac lines) is dropped at extraction, so the Arabic
half holds the printed Arabic column/rubrics only, accents exactly
as extracted before. Lines that were Syriac only (e.g. the
consecration words) disappear; the English half is unchanged, so
those blocks align against empty Arabic. Arabic-script tune names
in rubrics (لحن: …, رَمْرِمَينْ) are printed in Arabic letters and
stay, as do Arabic rubrics mentioning the Syriac. The Christmas
Psalm stanza lines extracted here are Arabic-only like the rest;
the app displays that psalm's Arabic column as printed-page crops
for exact accents (scripts/extract_christmas_psalm.py).
Requires PyMuPDF (pip install pymupdf) at build time only.
"""
import json
import os
import re
import sys
import unicodedata

import pymupdf

HOME = os.path.expanduser("~")
BOOK = "sources/Book-of-Offering-Maronite-2012.pdf"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = f"{ROOT}/src/data"

ARABIC_LETTER = re.compile(r"[\u0621-\u064A\u066E-\u066F\u0671-\u06D3]")
DIACRITIC = re.compile(r"[\u064B-\u065F\u0670\u06D6-\u06ED]")
LTR_CHAR = re.compile(r"[0-9A-Za-zÀ-ÿ]")
DROP = {"\ufffd", "å", "\u0640"}  # Tholoth stretches + tatweel
# U+001A is the letter ب in أَبْ/أَبُ (and Syriac Beth in Tholoth columns);
# it extracted as a control character, which renders as a missing glyph.
REPLACE = {"\uf058": "❖", "\uf06e": "❖", "\u001a": "ب",
           "ä": "\u0650", "\u2009": " ", "\u00a0": " "}


def is_red(color):
    r, g, b = (color >> 16) & 255, (color >> 8) & 255, color & 255
    return r > 170 and g < 90 and b < 90


def page_chars(page):
    """All glyphs with style, folio (corner PDF page number) removed.

    Glyphs come from PyMuPDF texttrace, not rawdict: rawdict merges the
    separate mark fragments the typesetter emits for line-final letters
    into the line span with a bogus position (right margin) and often a
    wrong codepoint (sukun as damma, damma as fatha, shadda+fatha as
    fatha), which is how accents were dropped/misattached. Texttrace
    gives every glyph's true unicode and origin. Chars inside a fragment
    are visual (left-to-right); reversing glyph units (a glyph plus its
    -1 continuation codepoints, e.g. lam-alef, Allah, shadda+vowel)
    restores logical order with each mark after its letter.
    """
    chars = []
    seq = 0
    span_id = 0
    for frag in page.get_texttrace():
        span_id += 1
        font = frag["font"]
        r, g, b = frag["color"][:3]
        style = {
            "red": r > 0.66 and g < 0.35 and b < 0.35,
            "bold": "Bold" in font,
            "italic": "Italic" in font,
            "size": round(frag["size"] * 1.2),
        }
        units = []
        for uni, glyph, origin, bbox in frag["chars"]:
            if glyph == -1 and units:
                units[-1].append((uni, glyph, origin, bbox))
            else:
                units.append([(uni, glyph, origin, bbox)])
        # Baseline per unit: a letter's own origin y (a fragment may wrap
        # several printed lines); a mark takes the nearest letter unit's
        # baseline in the fragment, or is mark-only if there is none.
        def unit_baseline(unit):
            for uni, glyph, origin, bbox in unit:
                if not (0x64B <= uni <= 0x65F or uni == 0x670):
                    return origin[1]
            return None
        baselines = [unit_baseline(u) for u in units]
        for i, b in enumerate(baselines):
            if b is None:
                near = [baselines[j] for j in range(len(units))
                        if baselines[j] is not None]
                if near:
                    j = min((j for j in range(len(units))
                             if baselines[j] is not None),
                            key=lambda j: abs(j - i))
                    baselines[i] = baselines[j]
        unit_index = {id(u): i for i, u in enumerate(units)}
        # Digit/Latin runs are LTR islands: keep their visual order as a
        # block while the block itself reverses with the Arabic around it.
        blocks = []
        for unit in units:
            ch0 = chr(unit[0][0]) if 0 < unit[0][0] < 0x110000 else ""
            if ch0.isdigit() or (ch0.isascii() and ch0.isalpha()):
                if blocks and blocks[-1][0] == "ltr":
                    blocks[-1][1].append(unit)
                else:
                    blocks.append(("ltr", [unit]))
            elif ch0 in "/.-" and blocks and blocks[-1][0] == "ltr":
                blocks[-1][1].append(unit)
            else:
                blocks.append(("rtl", [unit]))
        if (not any(0x621 <= unit[0][0] <= 0x6D3 for unit in units)
                and any(chr(unit[0][0]).isascii()
                        and chr(unit[0][0]).isalnum()
                        for unit in units if 0 < unit[0][0] < 0x110000)):
            ordered_units = units  # Latin/digit fragment: visual = logical
        else:
            ordered_units = [u for kind, us in reversed(blocks)
                             for u in (us if kind == "ltr" else reversed(us))]
        for unit in ordered_units:
            baseline = baselines[unit_index[id(unit)]]
            for uni, glyph, origin, bbox in unit:
                ch = chr(uni) if 0 < uni < 0x110000 else "\ufffd"
                if ch == "\ufffd" and font.startswith("Lotus") and glyph == 228:
                    ch = "\u0650"  # kasra glyph with no ToUnicode (rawdict: ä)
                if ch == "ي" and font == "Lotus-Bold" and glyph == 178:
                    ch = "يحْ"  # يُحْتَفل ligature; ToUnicode drops the ح
                ch = REPLACE.get(ch, ch)
                if ch == "*" and not font.startswith(("Lotus", "Tholoth", "Cambria")):
                    ch = "❖"  # Wingdings ornament diamond
                # Tholoth is the Syriac-script font: dropped whole
                # (user decision 2026-12-26, Arabic only app-wide).
                dropped = (ch in DROP or font.startswith("Tholoth")
                           or (len(ch) == 1 and 0xE000 <= ord(ch) <= 0xF8FF))
                x0, y0, x1, y1 = bbox
                if y1 < 40:  # corner folio
                    continue
                for single in ch:  # ligature expansions: one entry per char
                    chars.append({
                        "c": single, "x0": x0, "x1": x1, "y0": y0, "y1": y1,
                        "origin_y": baseline if baseline is not None else origin[1],
                        "mark_only": baseline is None,
                        "seq": seq, "dropped": dropped, "span": span_id,
                        "font": font, **style,
                    })
                    seq += 1
    return chars


def group_lines(chars):
    """Cluster glyphs into visual lines by baseline proximity.

    Mark-only fragments (a line-final letter's accent emitted as its own
    fragment) have no baseline of their own; they join the line whose
    baseline is nearest their origin and which has a letter under them.
    """
    lines = []
    marks = []
    for c in sorted(chars, key=lambda c: (c["origin_y"], -c["x0"])):
        if c.get("mark_only"):
            marks.append(c)
            continue
        placed = False
        for ln in lines[-3:]:
            if abs(c["origin_y"] - ln["y"]) <= max(4.0, 0.35 * c["size"]):
                ln["chars"].append(c)
                placed = True
                break
        if not placed:
            lines.append({"y": c["origin_y"], "chars": [c]})
    for c in marks:
        best = None
        for ln in lines:
            dy = abs(c["origin_y"] - ln["y"])
            if dy > 0.9 * c["size"]:
                continue
            under = any(L["x0"] - 3 <= c["x0"] <= L["x1"] + 3
                        for L in ln["chars"] if ARABIC_LETTER.match(L["c"]))
            score = dy - (100 if under else 0)
            if best is None or score < best[0]:
                best = (score, ln)
        if best is not None:
            c = dict(c, origin_y=best[1]["y"])
            best[1]["chars"].append(c)
    lines.sort(key=lambda ln: ln["y"])
    return lines


def assemble_line(chars):
    """Logical order for one visual line.

    MuPDF's glyph sequence inside a span is already logical order except
    (a) a leading punctuation cluster that belongs at the line end, and
    (b) ligature letters (handled in fix_ligatures). Spans within the
    line are ordered right-to-left by their right edge, which puts
    two-column hymn rows and speaker labels in reading order.
    """
    # Mark-only fragments are inserted by position after assembly (below),
    # not ordered as spans: a mark over a letter inside a large span would
    # otherwise land at the line end.
    mark_spans = {}
    rest = []
    for c in chars:
        if c.get("mark_only"):
            mark_spans.setdefault(c["span"], []).append(c)
        else:
            rest.append(c)
    chars = rest
    spans = {}
    for c in chars:
        spans.setdefault(c["span"], []).append(c)
    # Split a span that jumps the hymn column gutter (x≈320) so the two
    # columns order correctly against neighbouring spans.
    split_spans = {}
    next_id = max(spans, default=0) + 1
    for span_id, cs in spans.items():
        cs = sorted(cs, key=lambda c: c["seq"])
        groups = [[cs[0]]] if cs else []
        prev_letter = None
        for c in cs[1:]:
            if (prev_letter is not None and ARABIC_LETTER.match(c["c"])
                    and prev_letter["x0"] >= 320 and c["x1"] <= 320
                    and prev_letter["x0"] - c["x1"] > 35):
                groups.append([])
            groups[-1].append(c)
            if ARABIC_LETTER.match(c["c"]):
                prev_letter = c
        for group in groups:
            split_spans[next_id] = group
            next_id += 1
    spans = split_spans
    ordered_spans = sorted(
        spans.values(),
        key=lambda cs: -max((c["x1"] for c in cs), default=0))
    out = []
    for cs in ordered_spans:
        cs = sorted(cs, key=lambda c: c["seq"])
        # Leading cluster of space/punctuation/diacritics belongs at the
        # logical end of the span, reversed (':)ً' -> 'ً):', '.)' -> ').').
        i = 0
        while i < len(cs) and not (ARABIC_LETTER.match(cs[i]["c"])
                                   or LTR_CHAR.match(cs[i]["c"])
                                   or cs[i]["c"] == "❖"):
            i += 1
        if 0 < i < len(cs):
            right_edge = max((c["x1"] for c in cs if not c["dropped"]), default=0)
            stay = [c for c in cs[:i] if c["x0"] > right_edge - 25]
            move = [c for c in cs[:i] if c["x0"] <= right_edge - 25]
            cs = stay + cs[i:] + list(reversed(move))
        out.extend(cs)
    # Trailing digit/dash cluster that sat at the right edge (headings
    # like '1 - إعداد القرابين') belongs at the logical start.
    if out:
        j = len(out)
        while j > 0 and (out[j - 1]["c"].isdigit() or out[j - 1]["c"] in " -–"):
            j -= 1
        if 0 < j < len(out) and any(c["c"].isdigit() for c in out[j:]) \
                and out[j]["x0"] > out[0]["x0"]:
            cluster = list(reversed(out[j:]))
            space = dict(cluster[-1], c=" ", dropped=False)
            out = cluster + [space] + out[:j]
    # A mark after a ligature unit (لا/لأ/لإ/لآ/في) belongs to the first
    # letter when its origin sits over the right half of the unit
    # (لِأَ: kasra over ل, fatha over أ), else to the second letter.
    i = 0
    while i < len(out) - 2:
        a, b, m = out[i], out[i + 1], out[i + 2]
        if (ARABIC_LETTER.match(a["c"]) and b["x1"] - b["x0"] < 0.5
                and ARABIC_LETTER.match(b["c"]) and DIACRITIC.match(m["c"])
                and m["x0"] > (a["x0"] + a["x1"]) / 2):
            out[i + 1:i + 3] = [m, b]
            i += 2
        else:
            i += 1
    for cs in mark_spans.values():
        cs = sorted(cs, key=lambda c: c["seq"])
        mx = cs[0]["x0"]
        # Target: the letter whose span contains the mark origin; else the
        # nearest letter (marks sit over their letter, origin near its
        # left edge for Lotus, centre for Tholoth).
        cand = [(abs((c["x0"] + c["x1"]) / 2 - mx), i)
                for i, c in enumerate(out) if ARABIC_LETTER.match(c["c"])]
        if not cand:
            continue
        target = min(cand)[1]
        # Insert after the letter and any marks it already carries, so a
        # shadda+vowel fragment follows an existing vowel in glyph order.
        j = target + 1
        while j < len(out) and DIACRITIC.match(out[j]["c"]):
            j += 1
        out[j:j] = cs
    return out


def fix_ligatures(chars):
    """Swap a zero-width ligature letter after the following wide letter.

    Diacritics after the wide letter: shadda (and its vowel) stays with
    the wide letter; tanwin and a lone vowel on a hamza-alef ligature
    belong to the zero-width letter.
    """
    out = []
    i = 0
    while i < len(chars):
        c = chars[i]
        nxt = chars[i + 1] if i + 1 < len(chars) else None
        if (not c["dropped"] and ARABIC_LETTER.match(c["c"])
                and c["x1"] - c["x0"] < 0.5
                and nxt is not None and not nxt["dropped"]
                and ARABIC_LETTER.match(nxt["c"])
                and nxt["x1"] - nxt["x0"] >= 0.5):
            j = i + 2
            marks = []
            while j < len(chars) and DIACRITIC.match(chars[j]["c"]):
                marks.append(chars[j])
                j += 1
            wide_marks, zero_marks = [], []
            k = 0
            while k < len(marks):
                m = marks[k]
                if m["c"] == "\u0651":  # shadda (+ its vowel) -> wide letter
                    wide_marks.append(m)
                    if k + 1 < len(marks) and marks[k + 1]["c"] != "\u0651":
                        wide_marks.append(marks[k + 1])
                        k += 1
                elif m["c"] in "\u064b\u064c\u064d":  # tanwin -> zero letter
                    zero_marks.append(m)
                elif c["c"] in "أإآؤئ":  # lone vowel on hamza ligature
                    zero_marks.append(m)
                else:
                    wide_marks.append(m)
                k += 1
            c = dict(c, eff_x0=nxt["x0"])
            out.append(nxt)
            out.extend(wide_marks)
            out.append(c)
            out.extend(zero_marks)
            i = j
        else:
            out.append(c)
            i += 1
    return out


def assemble_line_ltr(chars):
    spans = {}
    for c in chars:
        spans.setdefault(c["span"], []).append(c)
    out = []
    for cs in sorted(spans.values(),
                     key=lambda cs: min(c["x0"] for c in cs)):
        out.extend(sorted(cs, key=lambda c: c["seq"]))
    return out


def line_to_runs(chars, rtl=True):
    chars = assemble_line(chars) if rtl else assemble_line_ltr(chars)
    runs = []
    space_before = False
    prev = None  # previous kept glyph, for column-gap space insertion
    dropped_between = False
    chars = list(chars)
    for i in range(len(chars) - 1):
        if chars[i]["c"] == "ى" and chars[i + 1]["c"] == "ء":
            chars[i] = dict(chars[i], c="ئ", merged_hamza=True)
            chars[i + 1] = dict(chars[i + 1], dropped=True)
    for c in chars:
        if c["dropped"]:
            dropped_between = True
            continue
        if c["c"] == " ":
            space_before = True
            continue
        if c.get("merged_hamza"):
            space_before = False
        if (prev is not None and rtl and not dropped_between
                and ((ARABIC_LETTER.match(prev["c"])
                      and (c["c"].isdigit()
                           or (c["c"].isascii() and c["c"].isalpha())))
                     or ((prev["c"].isdigit()
                          or (prev["c"].isascii() and prev["c"].isalpha()))
                         and ARABIC_LETTER.match(c["c"])))
                and prev["x0"] - c["x1"] > 1):
            space_before = True
        if (prev is not None and not rtl and not dropped_between
                and c["x0"] - prev["x1"] > 5 and prev["c"] != " "):
            space_before = True
        if (prev is not None and rtl
                and ARABIC_LETTER.match(c["c"])
                and ((not dropped_between
                      and prev.get("eff_x0", prev["x0"]) - c["x1"] > 5)
                     or (prev.get("eff_x0", prev["x0"]) >= 320 and c["x1"] <= 320
                         and prev.get("eff_x0", prev["x0"]) - c["x1"] > 35))):
            space_before = True  # column gap with no space glyph
        key = (c["red"], c["bold"], c["italic"], c["size"])
        if runs and runs[-1]["_key"] == key:
            runs[-1]["t"] += (" " if space_before else "") + c["c"]
        else:
            run = {"t": c["c"], "red": c["red"], "bold": c["bold"],
                   "italic": c["italic"], "size": c["size"], "_key": key}
            if space_before and runs:
                run["sp"] = True
            runs.append(run)
        space_before = False
        dropped_between = False
        if not DIACRITIC.match(c["c"]):
            prev = c
    for run in runs:
        del run["_key"]
        run["t"] = re.sub(r"\s+", " ", run["t"]).strip()
        run["t"] = re.sub(r"اهل([\u064b-\u0652]?)ل", r"الله\1", run["t"])
        run["t"] = re.sub(r"[اأ]َ?هلل", "الله", run["t"])
        run["t"] = re.sub(r"[اأ]َ?هل([َُِ])ل", r"الله\1", run["t"])
        run["t"] = re.sub(r"هلِل(?![\u0621-\u064a])", "للهِ", run["t"])
        run["t"] = re.sub(r"(?<![\u0621-\u064a])هلل(?![\u0621-\u064a])", "لله", run["t"])
        run["t"] = run["t"].replace("األ", "الأ")
        run["t"] = re.sub(r"أَ?لله", "الله", run["t"])
        # اللّٰهُمَّ: superscript glyph sits over the first lam in the PDF;
        # in Unicode it belongs with the shadda on the second lam.
        run["t"] = re.sub(r"(?:أَ?|ا) ?لٰلّ", "اللّٰ", run["t"])
        run["t"] = run["t"].replace("لٰلّ", "للّٰ")
        # لا ligature: the mark glyph is drawn over the alef half but
        # belongs to the lam (لِئَلَّا, ولِابْنِكَ, هيكلًا).
        run["t"] = re.sub(r"لا([\u064b-\u0652]+)", r"ل\1ا", run["t"])
    return [r for r in runs if r["t"]]


def extract_page(page):
    chars = page_chars(page)
    if not chars:
        return []
    arabic = sum(1 for c in chars if ARABIC_LETTER.match(c["c"]))
    latin = sum(1 for c in chars if LTR_CHAR.match(c["c"]))
    rtl = arabic >= latin
    # Text block right edge: the modal maximum x1 of lines (right margin).
    raw_lines = group_lines(chars)
    out = []
    prev_y = None
    for ln in raw_lines:
        if ln["y"] < 130:
            continue  # running head + printed page number (header shows section)
        runs = line_to_runs(ln["chars"], rtl=rtl)
        if not runs:
            continue
        left = min(c["x0"] for c in ln["chars"] if c["c"] != " " and not c["dropped"])
        right = max(c["x1"] for c in ln["chars"] if c["c"] != " " and not c["dropped"])
        # Text block is x≈79..527 on Arabic pages. A line whose
        # Syriac (Tholoth) column was removed keeps only its Arabic
        # column (right edge x≈285): measure its start inset from
        # that edge, so the Arabic reflows across the app's full
        # width instead of being squeezed into the printed left
        # column, and never centre it as a heading.
        had_tholoth = any(c["font"].startswith("Tholoth")
                          for c in ln["chars"])
        if rtl and had_tholoth:
            indent = max(0.0, min(80.0, (285 - right) / 421 * 100))
        else:
            indent = max(0.0, min(80.0, ((500 - right) if rtl else (left - 79)) / 421 * 100))
        # Vertical position of the line top as a fraction of the same
        # cropped page the English bbox uses (crop y 0.065..0.935), so
        # corresponding Arabic/English blocks — which share a top edge
        # on the facing printed pages — can be aligned in the app.
        top = min(c["y0"] for c in ln["chars"]
                  if c["c"] != " " and not c["dropped"])
        y = (top / page.rect.height - 0.065) / (0.935 - 0.065)
        line = {"runs": runs, "indent": round(indent, 1), "gap": 0,
                "y": round(y, 3)}
        if not had_tholoth and left > 140 and right < 440 and right - left < 300:
            line["align"] = "center"
            line["indent"] = 0.0
        size = max(r["size"] for r in runs)
        if prev_y is not None and ln["y"] - prev_y > 1.9 * size:
            line["gap"] = 1
        prev_y = ln["y"]
        out.append(line)
    return out


def main():
    doc = pymupdf.open(BOOK)
    spreads = json.load(open(os.path.join(DATA, "spreads.json")))
    if len(sys.argv) > 1:  # sample mode: PDF page numbers
        for pno in [int(a) for a in sys.argv[1:]]:
            print(f"===== PDF {pno} =====")
            for ln in extract_page(doc[pno - 1]):
                txt = " ".join(r["t"] for r in ln["runs"])
                styles = ",".join(
                    f"{'R' if r['red'] else ''}{'B' if r['bold'] else ''}{r['size']}"
                    for r in ln["runs"])
                print(f"[gap={ln['gap']} ind={ln['indent']} {ln.get('align','')} {styles}] {txt}")
        return
    chunks = {}
    stats = {"spreads": 0, "lines": 0, "empty": []}
    for i, spread in enumerate(spreads):
        ar_page = spread["ar"]
        if ar_page is None or spread["kind"] == "divider":
            lines = []
        else:
            lines = extract_page(doc[ar_page - 1])
        if spread["kind"] == "pair" and not lines:
            stats["empty"].append(i)
        stats["spreads"] += 1
        stats["lines"] += len(lines)
        chunks.setdefault(i // 100, {})[str(i)] = lines
    for chunk, data in sorted(chunks.items()):
        path = os.path.join(DATA, f"artext-{chunk:02d}.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        print(path, os.path.getsize(path) // 1024, "KB")
    print(stats)


if __name__ == "__main__":
    main()
