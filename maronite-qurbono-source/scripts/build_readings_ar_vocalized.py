#!/usr/bin/env python3
"""Rebuild readings-ar-*.json with full tashkeel.

Same assembly as build_readings.py (same citations, same
versification adjustments, same partial-verse splits), but
each verse is vocalized first (see vocalize.py). The result
is verified word for word: stripped of vowel marks, every
reading must be identical to the unvocalized reading it
replaces. Nothing but marks is added.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.expanduser("sources/jesuit-work"))
from citeparse import parse_citation
from vocalize import Vocalizer, strip_marks, MARKS

BASE = os.path.expanduser("sources/jesuit-work")
APP = os.path.expanduser(".")
CACHE = os.path.join(BASE, "verses-vocalized.json")

SPLITS = {}
for k, v in json.load(open(os.path.join(BASE, "splits.json"))).items():
    b, c, verse, part = k.split("|")
    SPLITS[(b, int(c), int(verse), part)] = v

WHOLE = {
    ('2 Maccabees',10,6,'a'),('2 Maccabees',10,7,'b'),
    ('2 Samuel',7,11,'b'),('2 Samuel',7,13,'b'),('2 Samuel',6,18,'b'),
    ('1 Samuel',1,19,'b'),('Isaiah',11,4,'a'),('2Corinthians',9,1,'a'),
    ('Isaiah',35,9,'b'),('Zechariah',9,15,'a'),('Ezekiel',34,25,'a'),
    ('Acts',5,21,'a'),('Acts',8,1,'b'),('Acts',9,19,'b'),
    ('Isaiah',61,10,'a'),('Acts',24,2,'a'),('Acts',24,6,'b'),
    ('Acts',25,14,'a'),('Ruth',1,19,'a'),('Acts',27,8,'a'),
    ('Micah',6,9,'b'),('Joel',2,16,'a'),
}

def refs_for(citation, chapter_max):
    refs = parse_citation(citation, chapter_max)
    if citation.startswith('Mark 8:34-9:1'):
        refs = [r for r in refs if r[:3] != ('Mark', 9, 1)] + [('Mark', 8, 39, '')]
    if citation.startswith('Revelation 13:1,'):
        refs = [('Revelation', 12, 18, '')] + refs
    if citation.startswith('Acts 7:51-8:1a'):
        refs = [r for r in refs if r[:3] != ('Acts', 8, 1)]
    if citation.startswith('Hebrews 13:') and re.search(r'-25\b', citation):
        refs = refs + [('Hebrews', 13, 26, '')]
    if citation.startswith('Hebrews 1:14-16'):
        refs = [('Hebrews', 4, v, '') for v in (14, 15, 16)]
    if citation.startswith('Jonah 2:'):
        refs = [(b, c, v + 1, '') for (b, c, v, p) in refs]
    if citation.startswith('Acts 5:21b-33'):
        refs = [r for r in refs if r[:3] != ('Acts', 5, 21)]
    if citation.startswith('John 14:27-31a'):
        refs = refs[:-1] + [('John', 14, 30, 'a')]
    if citation.startswith('Romans 1:1-12'):
        refs = refs[:-1] + [('Romans', 1, 12, 'a')]
    return refs

def split_at_marker(text, marker, part):
    """Partial-verse split: marker is unvocalized; find it in
    the stripped text and map the index into the vocalized
    text (marks do not count)."""
    stripped = strip_marks(text)
    idx = stripped.find(marker)
    if idx < 0:
        raise SystemExit(f"split marker not found: {marker!r}")
    count = 0
    for i, c in enumerate(text):
        if count == idx:
            cut = i
            break
        if c not in MARKS:
            count += 1
    else:
        cut = len(text)
    return text[:cut].strip() if part == 'a' else text[cut:].strip()

def apply_part(book, ch, verse, part, text):
    if not part or (book, ch, verse, part) in WHOLE:
        return text
    marker = SPLITS[(book, ch, verse, part)]
    return split_at_marker(text, marker, part)

def clean(t):
    t = re.sub(r'\s+', ' ', t).strip()
    t = re.sub(r'\s+([.،؛؟!»:])', r'\1', t)
    return t

def main():
    verses = {}
    for k, t in json.load(open(os.path.join(BASE, "verses-all.json"))).items():
        b, c, v = k.split("|")
        verses[(b, int(c), int(v))] = t
    # Isaiah 42 verses are already in verses-all.json via
    # build_readings.py's HathiTrust supplement.

    def chapter_max(book, ch):
        vs = [v for (b, c, v) in verses if b == book and c == ch]
        return max(vs) if vs else 0

    days = json.load(open(os.path.join(APP, "src/data/days.json")))
    used = {}
    day_refs = []
    for day in days:
        readings = []
        for citation, typ in zip(day['citations'], day['types']):
            refs = refs_for(citation, chapter_max)
            readings.append((citation, typ, refs))
            for book, ch, verse, part in refs:
                if (book, ch, verse) in verses:
                    used[(book, ch, verse)] = verses[(book, ch, verse)]
        day_refs.append(readings)
    print("used verses", len(used),
          "words", sum(len(t.split()) for t in used.values()))

    cache = {}
    if os.path.exists(CACHE):
        for k, t in json.load(open(CACHE)).items():
            b, c, v = k.split("|")
            cache[(b, int(c), int(v))] = t
    todo = {k: t for k, t in used.items() if k not in cache}
    print("cached", len(cache), "to vocalize", len(todo))
    if todo:
        voc = Vocalizer()
        items = sorted(todo.items())
        for start in range(0, len(items), 512):
            chunk = dict(items[start:start + 512])
            cache.update(voc.vocalize_verses(chunk))
            json.dump({f"{b}|{c}|{v}": t
                       for (b, c, v), t in cache.items()},
                      open(CACHE, "w"), ensure_ascii=False)
            print(f"cached {len(cache)}", flush=True)
        print(voc.stats)

    out_days = {}
    for di, readings in enumerate(day_refs):
        out = []
        for citation, typ, refs in readings:
            texts = []
            for book, ch, verse, part in refs:
                text = cache.get((book, ch, verse))
                if text is None:
                    if verse == chapter_max(book, ch) + 1:
                        continue
                    raise SystemExit(
                        f"missing {di} {citation} {book} {ch}:{verse}")
                texts.append(apply_part(book, ch, verse, part, text))
            out.append({'type': typ, 'citation': citation,
                        'text': clean(' '.join(texts))})
        out_days[di] = out

    # Verify against the current unvocalized readings: stripped
    # of marks, identical, reading for reading.
    old = {}
    for i in range(7):
        old.update(json.load(open(os.path.join(
            APP, f"src/data/readings-ar-0{i}.json"))))
    total = words = marked = 0
    for di in range(419):
        assert len(old[str(di)]) == len(out_days[di]), di
        for o, n in zip(old[str(di)], out_days[di]):
            assert o['type'] == n['type'] and o['citation'] == n['citation']
            # Both stripped: on a rerun the files already
            # carry marks.
            assert strip_marks(n['text']) == strip_marks(o['text']), (
                di, o['citation'],
                strip_marks(n['text'])[:120],
                strip_marks(o['text'])[:120])
            total += 1
            ws = n['text'].split()
            words += len(ws)
            marked += sum(1 for w in ws
                          if any(c in MARKS for c in w))
    print(f"verified {total} readings, {words} words, "
          f"{marked} with marks ({marked/words:.1%})")

    if '--write' in sys.argv:
        for chunk in range(7):
            data = {str(di): out_days[di]
                    for di in range(chunk * 60, min((chunk + 1) * 60, 419))}
            path = os.path.join(APP, f"src/data/readings-ar-0{chunk}.json")
            json.dump(data, open(path, "w"), ensure_ascii=False)
            print("wrote", path, os.path.getsize(path))

if __name__ == "__main__":
    main()
