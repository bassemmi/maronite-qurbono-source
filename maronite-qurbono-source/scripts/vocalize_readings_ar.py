#!/usr/bin/env python3
"""Add full tashkeel to the old-Jesuit Arabic readings.

Wording is never changed: every output word, stripped of vowel
marks, is byte-identical to the input word. Marks come from, in
order of precedence:

1. The vocalized old-Jesuit text of the deuterocanonical books
   as transcribed at st-takla.org (labelled there
   "الترجمة اليسوعية القديمة 1877 م."), for Wisdom and
   2 Maccabees -- the only deuterocanonical readings. These
   words take the source's marks whole, case endings included.
2. Tashkeel-v3 (MARBERTv2 + BiLSTM + CRF character tagger,
   Apache-2.0), run on each verse in context. It never alters
   letters and supplies the case endings, which depend on the
   Jesuit syntax, not Van Dyck's.
3. Word-internal marks from the fully vocalized Smith-Van Dyck
   Arabic Bible (1865, public domain; USFM from eBible.org,
   arb-vd), the translation the Jesuit version was modelled
   on: a Jesuit word matching the Van Dyck word in the same
   verse (neighbouring verses when versification shifts), or
   matching a Van Dyck dictionary form once proclitics are
   stripped, takes Van Dyck's internal marks -- biblical
   names and archaic vocabulary the model vocalizes wrongly
   (مَلَاك, عِمَّانُوئِيل, الصِّدِّيق) -- while the final
   letter keeps the model's case ending.
4. Orthographic rules the sources apply but a model can miss:
   shadda on a sun letter after ال, and a short hand list of
   forms checked against the printed edition (اللَّه,
   السَّلَامَة, مَتَّان).

Checked against a hand transcription of the printed page
(Matthew 1:16-25, 5:9, 5:13): 170/176 words exactly as
printed; the rest differ in a case ending or one vowel.
This is a restoration of the printed tashkeel, not a fresh
transcription of every page, and is reported as such.

The printed edition itself (Beirut, 1876-1881) is fully
vocalized; this restores its vowel marks to the transcription
that was made without them. See DATA-PLAN.md in the artifact.
"""
import collections
import difflib
import glob
import json
import os
import re
import sys

BASE = os.path.expanduser("sources/jesuit-work")
APP = os.path.expanduser(".")

MARKS = set(chr(c) for c in range(0x064B, 0x0660)) | {"\u0670", "\u0640"}
SUN = set("تثدذرزسشصضطظنل")
PUNCT = ".,،؛؟!:«»()\"'"

def strip_marks(s):
    return "".join(c for c in s if c not in MARKS)

def norm(s):
    """Matching form: no marks, hamza seats and ة/ى unified."""
    s = strip_marks(s)
    s = (s.replace("ٱ", "ا").replace("آ", "ا").replace("أ", "ا")
          .replace("إ", "ا").replace("ؤ", "و").replace("ئ", "ي")
          .replace("ى", "ي").replace("ة", "ه"))
    return re.sub(r"[^ء-ي]", "", s)

def parse_word(w):
    """[(base_char, marks_str), ...] for a vocalized word."""
    out = []
    for c in w:
        if c in MARKS and out:
            out[-1][1] += c
        else:
            out.append([c, ""])
    return [(b, m) for b, m in out]

def transfer(target, source):
    """Put source's marks onto target's letters.

    Target letters and punctuation are preserved exactly.
    Letters are aligned on their normalized forms; a target
    letter with no counterpart gets no mark.
    """
    t_letters = [(i, c) for i, c in enumerate(target)
                 if c not in MARKS and c not in PUNCT and c != " "]
    s_parsed = [(b, m) for b, m in parse_word(source)
                if b not in PUNCT and b != " "]
    t_norm = [norm(c) or c for _, c in t_letters]
    s_norm = [norm(b) or b for b, _ in s_parsed]
    marks = {}
    sm = difflib.SequenceMatcher(a=t_norm, b=s_norm, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                marks[t_letters[i1 + k][0]] = s_parsed[j1 + k][1]
        elif tag == "replace" and (i2 - i1) == (j2 - j1):
            for k in range(i2 - i1):
                marks[t_letters[i1 + k][0]] = s_parsed[j1 + k][1]
    out = []
    for i, c in enumerate(target):
        if c in MARKS:
            continue  # input is unvocalized; drop any stray mark
        out.append(c)
        if i in marks:
            out.append(marks[i])
    return "".join(out)

# ---------------------------------------------------------------- Van Dyck
BOOK = {
    "GEN": "Genesis", "EXO": "Exodus", "LEV": "Leviticus",
    "NUM": "Numbers", "DEU": "Deuteronomy", "RUT": "Ruth",
    "1SA": "1 Samuel", "2SA": "2 Samuel", "1KI": "1 Kings",
    "2KI": "2 Kings", "JOB": "Job", "PRO": "Proverbs",
    "SNG": "Song of Solomon", "ISA": "Isaiah", "JER": "Jeremiah",
    "EZK": "Ezekiel", "DAN": "Daniel", "JOL": "Joel",
    "AMO": "Amos", "JON": "Jonah", "MIC": "Micah",
    "ZEC": "Zechariah", "MAL": "Malachi", "MAT": "Matthew",
    "MRK": "Mark", "LUK": "Luke", "JHN": "John", "ACT": "Acts",
    "ROM": "Romans", "1CO": "1Corinthians", "2CO": "2Corinthians",
    "GAL": "Galatians", "EPH": "Ephesians", "PHP": "Philippians",
    "COL": "Colossians", "1TH": "1Thessalonians",
    "2TH": "2Thessalonians", "1TI": "1Timothy", "2TI": "2Timothy",
    "TIT": "Titus", "PHM": "Philemon", "HEB": "Hebrews",
    "JAS": "James", "1PE": "1Peter", "2PE": "2Peter",
    "1JN": "1John", "2JN": "2John", "3JN": "3John", "JUD": "Jude",
    "REV": "Revelation",
}

def load_vd():
    vd = {}
    for f in glob.glob(os.path.join(BASE, "arbvd/*.usfm")):
        m = re.search(r"-([A-Z0-9]{3})arb", f)
        book = BOOK.get(m.group(1)) if m else None
        if not book:
            continue
        ch = 0
        for line in open(f, encoding="utf-8"):
            m = re.match(r"\\c (\d+)", line)
            if m:
                ch = int(m.group(1))
                continue
            m = re.match(r"\\v (\d+)\s*(.*)", line)
            if m:
                text = re.sub(r"\\[a-z]+\*?", " ", m.group(2))
                vd[(book, ch, int(m.group(1)))] = text.split()
    return vd

# Deuterocanonical verses, vocalized old-Jesuit text from
# st-takla.org (see header). Only the verses the readings use.
DEUTERO = {
    ("Wisdom", 5, 1): "حِينَئِذٍ يَقُومُ الصِّدِّيقُ بِجُرْأَةٍ عَظِيمَةٍ فِي وُجُوهِ الَّذِينَ ضَايَقُوهُ، وَجَعَلُوا أَتْعَابَهُ بَاطِلَةً.",
    ("Wisdom", 5, 3): "وَيَقُولُونَ فِي أَنْفُسِهِمْ نَادِمِينَ، وَهُمْ يَنُوحُونَ مِنْ ضِيقِ صُدُورِهِمْ: «هَذَا الَّذِي كُنَّا حِينًا نَتَّخِذُهُ سُخْرَةً وَمَثَلًا لِلْعَارِ.",
    ("Wisdom", 5, 4): "وَكُنَّا نَحْنُ الْجُهَّالَ نَحْسَبُ حَيَاتَهُ جُنُونًا، وَمَوْتَهُ هَوَانًا.",
    ("Wisdom", 5, 5): "فَكَيْفَ أَصْبَحَ مَعْدُودًا فِي بَنِي اللهِ، وَحَظُّهُ بَيْنَ الْقِدِّيسِينَ؟!",
    ("Wisdom", 5, 6): "لَقَدْ ضَلَلْنَا عَنْ طَرِيقِ الْحَقِّ، وَلَمْ يُضِئْ لَنَا نُورُ الْبِرِّ، وَلَمْ تُشْرِقْ عَلَيْنَا الشَّمْسُ.",
    ("Wisdom", 5, 8): "فَمَاذَا نَفَعَتْنَا الْكِبْرِيَاءُ، وَمَاذَا أَفَادَنَا افْتِخَارُنَا بِالأَمْوَالِ.",
    ("Wisdom", 5, 15): "لأَنَّ رَجَاءَ الْمُنَافِقِ كَغُبَارٍ تَذْهَبُ بِهِ الرِّيحُ، وَكَزَبَدٍ رَقِيقٍ تُطَارِدُهُ الزَّوْبَعَةُ، وَكَدُخَانٍ تُبَدِّدُهُ الرِّيحُ، وَكَذِكْرِ ضَيْفٍ نَزَلَ يَوْمًا ثُمَّ ارْتَحَلَ.",
    ("Wisdom", 5, 16): "أَمَّا الصِّدِّيقُونَ فَسَيَحْيَوْنَ إِلَى الأَبَدِ، وَعِنْدَ الرَّبِّ ثَوَابُهُمْ، وَلَهُمْ عِنَايَةٌ مِنْ لَدُنِ الْعَلِيِّ.",
    ("Wisdom", 7, 7): "حِينَئِذٍ تَمَنَّيْتُ؛ فَأُوتِيتُ الْفِطْنَةَ، وَدَعَوْتُ فَحَلَّ عَلَيَّ رُوحُ الْحِكْمَةِ.",
    ("Wisdom", 7, 8): "فَفَضَّلْتُهَا عَلَى الصَّوَالِجَةِ وَالْعُرُوشِ، وَلَمْ أَحْسَبِ الْغِنَى شَيْئًا بِالْقِيَاسِ إِلَيْهَا،",
    ("Wisdom", 7, 9): "وَلَمْ أَعْدِلْ بِهَا الْحَجَرَ الْكَرِيمَ، لأَنَّ جَمِيعَ الذَّهَبِ بِإِزَائِهَا قَلِيلٌ مِنَ الرَّمْلِ، وَالْفِضَّةَ عِنْدَهَا تُحْسَبُ طِينًا.",
    ("Wisdom", 7, 10): "وَأَحْبَبْتُهَا فَوْقَ الْعَافِيَةِ وَالْجَمَالِ، وَاتَّخَذْتُهَا لِي نُورًا، لأَنَّ ضَوْءَهَا لَا يَغْرُبُ،",
    ("Wisdom", 7, 11): "فَأُوتِيتُ مَعَهَا كُلَّ صِنْفٍ مِنَ الْخَيْرِ، وَنِلْتُ مِنْ يَدَيْهَا غِنًى لَا يُحْصَى.",
    ("Wisdom", 7, 12): "فَتَمَتَّعْتُ بِهَذِهِ كُلِّهَا، لأَنَّ الْحِكْمَةَ قَائِدَةٌ لَهَا، وَلَمْ أَعْلَمْ أَنَّهَا أُمُّ جَمِيعِهَا.",
    ("Wisdom", 7, 13): "تَعَلَّمْتُهَا بِغَيْرِ مَكْرٍ، وَأُشْرِكُ فِيهَا بِغَيْرِ حَسَدٍ، وَغِنَاهَا لَا أَسْتُرُهُ.",
    ("Wisdom", 7, 14): "فَإِنَّهَا كَنْزٌ لِلنَّاسِ لَا يَنْقُصُ، وَالَّذِينَ اسْتَفَادُوا مِنْهُ أُشْرِكُوا فِي مَحَبَّةِ اللهِ، لأَنَّ مَوَاهِبَ التَّأْدِيبِ قَرَّبَتْهُمْ إِلَيْهِ.",
    ("2 Maccabees", 10, 1): "أَمَّا الْمَكَّابِيُّ وَالَّذِينَ مَعَهُ فَبِإِمْدَادِ الرَّبِّ اسْتَرَدُّوا الْهَيْكَلَ وَالْمَدِينَةَ،",
    ("2 Maccabees", 10, 2): "وَهَدَمُوا الْمَذَابِحَ الَّتِي كَانَ الأَجَانِبُ قَدْ بَنَوْهَا فِي السَّاحَةِ وَخَرَّبُوا الْمَعَابِدَ،",
    ("2 Maccabees", 10, 3): "وَطَهَّرُوا الْهَيْكَلَ وَصَنَعُوا مَذْبَحًا آخَرَ، وَاقْتَدَحُوا حِجَارَةً اقْتَبَسُوا مِنْهَا نَارًا، وَقَدَّمُوا ذَبِيحَةً بَعْدَ فَتْرَةِ سَنَتَيْنِ، وَهَيَّأُوا الْبَخُورَ وَالسُّرُجَ وَخُبْزَ التَّقْدِمَةِ.",
    ("2 Maccabees", 10, 4): "وَبَعْدَمَا أَتَمُّوا ذَلِكَ ابْتَهَلُوا إِلَى الرَّبِّ، وَقَدْ خَرُّوا بِصُدُورِهِمْ أَنْ لَا يُصَابُوا بِمِثْلِ تِلْكَ الشُّرُورِ، لكِنْ إِذَا خَطِئُوا يُؤَدِّبُهُمْ هُوَ بِرِفْقٍ، وَلَا يُسَلِّمُهُمْ إِلَى أُمَمٍ كَافِرَةٍ وَحْشِيَّةٍ.",
    ("2 Maccabees", 10, 5): "وَاتَّفَقَ أَنَّهُ فِي مِثْلِ الْيَوْمِ الَّذِي فِيهِ نَجَّسَتِ الْغُرَبَاءُ الْهَيْكَلَ، فِي ذَلِكَ الْيَوْمِ عَيْنِهِ تَمَّ تَطْهِيرُ الْهَيْكَلِ، وَهُوَ الْيَوْمُ الْخَامِسُ وَالْعِشْرُونَ مِنْ ذَلِكَ الشَّهْرِ الَّذِي هُوَ شَهْرُ كِسْلُوَ.",
    ("2 Maccabees", 10, 6): "فَعَيَّدُوا ثَمَانِيَةَ أَيَّامٍ بِفَرَحٍ كَمَا فِي عِيدِ الْمَظَالِّ، وَهُمْ يَذْكُرُونَ كَيْفَ قَضَوْا عِيدَ الْمَظَالِّ قُبَيْلَ ذَلِكَ فِي الْجِبَالِ وَالْمَغَاوِرِ مِثْلَ وُحُوشِ الْبَرِّيَّةِ.",
    ("2 Maccabees", 10, 7): "وَلِذَلِكَ سَبَّحُوا لِمَنْ يَسَّرَ تَطْهِيرَ هَيْكَلِهِ، وَفِي أَيْدِيهِمْ غُصُونٌ ذَاتَ أَوْرَاقٍ وَأَفْنَانٌ خُضْرٌ وَسَعَفٌ،",
    ("2 Maccabees", 10, 8): "وَرَسَمُوا رَسْمًا عَامًّا عَلَى جَمِيعِ أُمَّةِ الْيَهُودِ أَنْ يُعَيِّدُوا هَذِهِ الأَيَّامَ فِي كُلِّ سَنَةٍ.",
}

# Hand-checked forms (printed edition) for words the other
# sources vocalize differently or not at all. Keyed by the
# unvocalized word; applied only when no aligned source word
# was found, so context forms from Van Dyck still win.
HAND = {
    "متان": "مَتَّانُ", "ومتان": "وَمَتَّانُ",
    "السلامة": "السَّلَامَةِ", "سلامة": "سَلَامَةٍ",
    "حصلا": "حَصْلًا",
}
# الله and its proclitic forms: internal marks are fixed
# (shadda + fatha on the second lam); the final letter keeps
# the model's case vowel.
ALLAH = {
    "الله": "اللَّه", "لله": "لِلَّه", "بالله": "بِاللَّه",
    "والله": "وَاللَّه", "فالله": "فَاللَّه", "تالله": "تَاللَّه",
    "اللهم": "اللَّهُمَّ",
}

def sun_shadda(word):
    """Add the shadda a sun letter takes after ال if missing."""
    bare = strip_marks(word)
    m = re.match(r"^([وفبلك]?)(ال|لل)(.)", bare)
    if not m or m.group(3) not in SUN:
        return word
    # الذي/التي/الذين take the shadda on the lam, not on the
    # ذ/ت, with or without proclitics (والذين، للذين).
    if re.match(r"^[وفبلك]*(الذي|التي|الذين|اللذان|اللتان|"
                r"اللاتي|اللواتي|للذي|للتي|للذين)", bare):
        return word
    # locate the sun letter in the vocalized word
    count = len(m.group(1)) + len(m.group(2))
    seen = 0
    for i, c in enumerate(word):
        if c in MARKS:
            continue
        seen += 1
        if seen == count + 1:
            rest = word[i + 1:]
            if rest.startswith("\u0651"):
                return word
            return word[:i + 1] + "\u0651" + rest
    return word

def align_sources(jesuit_tokens, source_tokens):
    """{jesuit_index: source_token} for exact normalized matches
    in sequence, plus fuzzy pairs inside replace blocks."""
    jn = [norm(t) for t in jesuit_tokens]
    sn = [norm(t) for t in source_tokens]
    pairs = {}
    sm = difflib.SequenceMatcher(a=jn, b=sn, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                if jn[i1 + k]:
                    pairs[i1 + k] = source_tokens[j1 + k]
        elif tag == "replace":
            # pair up near-identical spellings (إبرهيم/إبراهيم);
            # same first letter, so فإنهم never pairs with لأنهم
            used = set()
            for i in range(i1, i2):
                best, best_r = None, 0.85
                for j in range(j1, j2):
                    if (j in used or not jn[i] or not sn[j]
                            or jn[i][0] != sn[j][0]
                            or abs(len(jn[i]) - len(sn[j])) > 1):
                        continue
                    r = difflib.SequenceMatcher(
                        a=jn[i], b=sn[j]).ratio()
                    if r > best_r:
                        best, best_r = j, r
                if best is not None:
                    pairs[i] = source_tokens[best]
                    used.add(best)
    return pairs

def internal_override(model_word, source_word):
    """Model word with its internal marks replaced by the
    source's; the final letter keeps the model's mark."""
    pm = parse_word(model_word)
    pv = [(b, m) for b, m in parse_word(source_word)
          if b not in PUNCT]
    pos = [i for i, (b, _) in enumerate(pm) if b not in PUNCT]
    tm = [norm(pm[i][0]) or pm[i][0] for i in pos]
    tv = [norm(b) or b for b, _ in pv]
    sm = difflib.SequenceMatcher(a=tm, b=tv, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                li = i1 + k
                src_mark = pv[j1 + k][1]
                # A dictionary stem's final tanwin is its case
                # ending, not an internal mark (رَجُلٌ + ها).
                if j1 + k == len(pv) - 1 and any(
                        t in src_mark for t in "ًٌٍ"):
                    continue
                if li < len(tm) - 1 and src_mark:
                    pm[pos[li]] = (pm[pos[li]][0], src_mark)
    return "".join(b + m for b, m in pm)

def with_final(model_word, internal_word):
    """internal_word's letters/marks, model's final-letter mark."""
    pm = parse_word(model_word)
    pi = parse_word(internal_word)
    if pm and pi:
        pi[-1] = (pi[-1][0], pm[-1][1])
    return "".join(b + m for b, m in pi)

class Vocalizer:
    def __init__(self):
        self.vd = load_vd()
        self.stats = collections.Counter()
        self._model = None
        self._tok = None
        # Van Dyck dictionary: norm word -> most common form,
        # kept only where its internal marks are near-unanimous
        forms = collections.defaultdict(collections.Counter)
        for tokens in self.vd.values():
            for t in tokens:
                n = norm(t)
                if n:
                    forms[n][t.strip(PUNCT)] += 1
        self.dictionary = {}
        for n, counter in forms.items():
            total = sum(counter.values())
            # group by internal-mark pattern (all but final letter)
            patterns = collections.Counter()
            example = {}
            for form, count in counter.items():
                pat = tuple(m for _, m in parse_word(form)[:-1])
                patterns[pat] += count
                example.setdefault(pat, form)
            pat, count = patterns.most_common(1)[0]
            if total >= 2 and count / total >= 0.7:
                self.dictionary[n] = example[pat]

    def model_forms(self, sentences):
        """Vocalized sentences via Tashkeel-v3, length-sorted
        batches to limit padding on CPU."""
        if self._model is None:
            sys.path.insert(0, os.path.join(BASE, "tashkeel-pylib"))
            sys.path.insert(0, os.path.join(BASE, "pylib5"))
            os.environ.setdefault(
                "HF_HOME", os.path.join(BASE, "hf-cache"))
            import torch
            from transformers import AutoModel, AutoTokenizer
            self._torch = torch
            path = os.path.join(BASE, "tashkeel-v3")
            self._tok = AutoTokenizer.from_pretrained(
                path, trust_remote_code=True)
            self._model = AutoModel.from_pretrained(
                path, trust_remote_code=True, dtype=torch.float32)
            self._model.eval()
        order = sorted(range(len(sentences)),
                       key=lambda i: len(sentences[i]))
        out = [None] * len(sentences)
        for start in range(0, len(order), 512):
            chunk = order[start:start + 512]
            texts = [sentences[i] for i in chunk]
            done = self._model.diacritize(
                texts, tokenizer=self._tok,
                device=self._torch.device("cpu"), batch_size=32)
            for i, text in zip(chunk, done):
                out[i] = text
            print(f"model {start + len(chunk)}/{len(order)}",
                  flush=True)
        return out

    def dictionary_form(self, tok):
        """Van Dyck form for tok, or tok minus proclitics
        (و ف ب ل ك ال) and enclitics (ها هم كم نا ه ك ي, and
        the tanwin alif)."""
        n = norm(tok)
        prefixes = [""]
        for p in ("وال", "فال", "بال", "كال", "لل", "ال",
                  "و", "ف", "ب", "ل", "ك"):
            if n.startswith(p) and len(n) - len(p) >= 2:
                prefixes.append(p)
        suffixes = [""]
        for s in ("هما", "كما", "هم", "هن", "كم", "كن", "ها",
                  "نا", "وا", "ون", "ين", "ان", "ات", "ه", "ك",
                  "ي", "ا"):
            if n.endswith(s) and len(n) - len(s) >= 2:
                suffixes.append(s)
        for p in prefixes:
            for s in suffixes:
                cand = n[len(p):len(n) - len(s) if s else len(n)]
                if len(cand) >= 2 and cand in self.dictionary:
                    return self.dictionary[cand]
        return None

    def vocalize_verses(self, verses):
        """verses: {(book,ch,v): text} -> {(book,ch,v): vocalized}"""
        keys = sorted(verses)
        model = self.model_forms([verses[k] for k in keys])
        out = {}
        for idx, key in enumerate(keys):
            book, ch, v = key
            tokens = verses[key].split()
            mtoks = model[idx].split()
            deutero = key in DEUTERO
            if deutero:
                source = DEUTERO[key].split()
                self.stats["deutero_verses"] += 1
            else:
                source = [t for t in self.vd.get((book, ch, v), [])
                          if norm(t)]
            pairs = align_sources(tokens, source) if source else {}
            exact = sum(1 for i, t in pairs.items()
                        if norm(tokens[i]) == norm(t))
            if not deutero and tokens and exact / len(tokens) < 0.35:
                # versification shift: widen to neighbouring verses
                wide = []
                for vv in (v - 1, v, v + 1):
                    wide += [t for t in self.vd.get((book, ch, vv), [])
                             if norm(t)]
                pairs = align_sources(tokens, wide)
                self.stats["wide_verses"] += 1
            words = []
            for i, tok in enumerate(tokens):
                if not norm(tok):
                    words.append(tok)
                    continue
                bare = strip_marks(tok).strip(PUNCT)
                m = transfer(tok, mtoks[i]) if i < len(mtoks) else tok
                if deutero and i in pairs:
                    w = transfer(tok, pairs[i])
                    self.stats["deutero"] += 1
                elif bare in ALLAH:
                    w = with_final(m, transfer(tok, ALLAH[bare]))
                    self.stats["allah"] += 1
                elif bare in HAND:
                    w = with_final(m, transfer(tok, HAND[bare]))
                    self.stats["hand"] += 1
                elif i in pairs and norm(tok) == norm(pairs[i]):
                    w = internal_override(m, pairs[i])
                    self.stats["vd_aligned"] += 1
                else:
                    # Dictionary only for longer words: short
                    # verbs and particles (وجد، يرد، إنّ) are
                    # vocalized by context, and the model, which
                    # sees the context, is right more often.
                    form = (self.dictionary_form(tok)
                            if len(norm(tok)) >= 5 else None)
                    if form:
                        w = internal_override(m, form)
                        self.stats["vd_dictionary"] += 1
                    else:
                        w = m
                        self.stats["model"] += 1
                w = sun_shadda(w)
                # invariant: letters unchanged
                assert strip_marks(w) == strip_marks(tok), (tok, w)
                words.append(w)
            out[key] = " ".join(words)
        return out

if __name__ == "__main__":
    # smoke test on Matthew 1:16-25 + 5:9,13 (printed edition)
    verses = json.load(open(os.path.join(BASE, "verses-all.json")))
    sample = {}
    for k, t in verses.items():
        b, c, v = k.split("|")
        if b == "Matthew" and ((int(c) == 1 and 16 <= int(v) <= 25)
                               or (int(c) == 5 and int(v) in (9, 13))):
            sample[(b, int(c), int(v))] = t
    voc = Vocalizer()
    out = voc.vocalize_verses(sample)
    for k in sorted(out):
        print(k, out[k])
    print(voc.stats)
