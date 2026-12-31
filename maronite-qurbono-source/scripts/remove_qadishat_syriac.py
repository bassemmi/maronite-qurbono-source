#!/usr/bin/env python3
"""Remove the Qadishat Syriac again; Arabic text to NFC (build-time only).

User decision 2026-12-26, superseding the same-day restoration
(scripts/restore_qadishat.py — do not re-run it): remove Syriac
everywhere again, including the Qadishat, and show the Arabic column
as real reflowed selectable text like the English column instead of
printed-page image slices. The slice data and page images
(arslices-*.json, arpages-*.ts, assets/arpages/, the Christmas Psalm
stanza crops) are deleted with that change; this script does the
text-data half:

- artext: drop the قَدِيشَاتْ آلُوهُو heading line and the Syriac
  line under المحتفل والشعب: (ثلاثًا بالسريانيّة) on all 74
  Qadishat spreads. The rubric, the (3) repeat marker and the
  Arabic prayer that follows stay, as in the earlier app-wide
  removal.
- entext: drop the "Qadeeshat Aloho" heading and every black
  italic transliteration run (qa-dee-shat …, mshee-ho …,
  it-ra-ham ‘a-lain.), keeping the translation runs on those
  lines. The "(You are holy, O God)" subtitle and the rubric
  mentioning the Syriac stay.
- artext: every run is NFC-normalised. That only reorders
  combining marks into canonical order (shadda/vowel stacks);
  no accent is added or removed — the printed partial
  vocalization stands exactly as extracted.

Idempotent: a second run removes nothing and rewrites identical
chunks.
"""
import json
import os
import unicodedata

ROOT = os.path.expanduser(".")
DATA = os.path.join(ROOT, "src/data")

AR_HEADING = "قَدِيشَاتْ آلُوهُو"
AR_LINE1 = ("قَدِيشَاتْ آلُوهُو. قَدِيشَاتْ حَيْلْتُونُو. "
            "قَدِيشَاتْ لُومُويُوتُو.")
TRANSLIT_PREFIXES = ("qa-dee-shat", "mshee-ho", "it-ra-ham",
                     "men bat da-weed", "men bet mee-teh",
                     "men yoo-ha-non")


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
    return " ".join(r["t"] for r in line["runs"]).strip()


def main():
    ar = load_chunks("artext")
    en = load_chunks("entext")

    ar_removed = 0
    nfc_runs = 0
    for key, lines in ar.items():
        kept = []
        for line in lines:
            if line_text(line) in (AR_HEADING, AR_LINE1):
                ar_removed += 1
                continue
            for run in line["runs"]:
                nfc = unicodedata.normalize("NFC", run["t"])
                if nfc != run["t"]:
                    # Marks only reorder; letters and the mark
                    # multiset must be untouched.
                    assert sorted(nfc) == sorted(run["t"]), (key, run["t"])
                    run["t"] = nfc
                    nfc_runs += 1
            kept.append(line)
        ar[key] = kept

    en_headings = 0
    en_runs = 0
    for key, lines in en.items():
        kept = []
        for line in lines:
            if line_text(line) == "Qadeeshat Aloho":
                en_headings += 1
                continue
            runs = []
            for run in line["runs"]:
                if (run["italic"] and not run["red"]
                        and run["t"].startswith(TRANSLIT_PREFIXES)):
                    en_runs += 1
                    continue
                runs.append(run)
            if runs:
                line["runs"] = runs
                kept.append(line)
        en[key] = kept

    save_chunks("artext", ar)
    save_chunks("entext", en)
    print(f"Arabic Qadishat lines removed: {ar_removed}")
    print(f"English Qadeeshat headings removed: {en_headings}")
    print(f"English transliteration runs removed: {en_runs}")
    print(f"Arabic runs NFC-normalised: {nfc_runs}")
    print(f"Arabic lines now: {sum(len(v) for v in ar.values())}")


if __name__ == "__main__":
    main()
