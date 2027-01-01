// Maronite Qurbono — Book of Offering reader.
//
// Each screen is one spread of the printed book rearranged vertically:
// Arabic text in the top half, English text in the bottom half, the
// same pairing as the Arabic-left/English-right spreads. Both halves
// are real reflowed, selectable text adapted for the app — not page
// images — so A+/A− enlarges the letters themselves and the lines
// rewrap inside the half, in Arabic exactly as in English. The
// Arabic keeps the book's printed partial vocalization: accents
// exactly as printed, none added where the book omits them (the
// Christmas Psalm's بانْ in stanza 1 against بَانْ in stanza 2,
// إِدْراكِ against إِدْرَاكِ), set in Amiri with room for the
// tashkeel. (A Lotus trial for the Christmas Mass Arabic on
// 2026-12-27 was reverted the same day at the user's word —
// Amiri is prettier — so every Arabic page is Amiri.) The one
// Arabic that is still an image is the
// calligraphic service title, which is an image mask in the PDF
// itself, not text (see TITLES).
// Syriac: first removed app-wide at the user's direction
// (2026-12-26), then restored that day for the Christmas Mass
// Qadishat and entrance dialogue from the original PDF, in the
// Serto face he approved. Later that day he approved that result
// ("Perfect") and directed the same fixes for the rest of the
// app, so the Syriac now stands wherever the book prints those
// two chants: every service's Qadishat (74, Arabic heading
// قَدِيشَاتْ آلُوهُو plus the chant in real Unicode Syriac, with
// its feast variant line) and every entrance dialogue (74, plus
// the Approach to the Altar, printed p. 749, which ends with the
// same salaw/qabel exchange), the Syriac column set before the
// Arabic of each turn, the Arabic column itself intact. Both are
// set in the bundled Serto face (Noto Sans Syriac Western) so
// they cannot be confused with the Arabic, selectable and
// scaling with A+/A− like the Arabic. On 2026-12-31 he noticed
// the anaphora Eucharistic Prayer page empty and asked whether
// the original is Syriac only there: it is — Arabic rubrics
// around a Syriac-only body in large type, no Arabic
// translation, the same two pages in all eight anaphoras — so
// that Syriac is restored the same way (see
// INSTITUTION_BREAD_SYRIAC). The same day he asked about the
// Hymn of Transfer page (printed p. 750, "The Lord Reigns"):
// the English page prints the tune (Syriac: fsheeto) and both
// transliterations under the translation — the app had kept
// the red (Arabic)/(Syriac) labels with nothing under them —
// and the Arabic page prints لحن: فْشِيطُو with the Syriac
// column beside the Arabic, both missing in the Arabic
// layout. That page is restored whole in every layout (see
// TRANSFER_SYRIAC). The next hymn, the incense hymn on
// printed p. 752 ("Honor Mary, Mother of Our Lord"), had the
// same empty (Arabic)/(Syriac) labels — he pointed at it the
// same evening — and is restored the same way (see
// INCENSE_SYRIAC), as is the one other page in the book with
// such a label, printed p. 303, where the (Syriac) label heads
// the Cong: hem oo-hem response (see englishWithHem). Those
// three are every (Arabic)/(Syriac) label in the extracted
// English text. All other Syriac (hymn and psalm columns,
// the rest of the anaphoras) stays out, as it did at
// Christmas.
// The Arabic half holds the printed Arabic column/rubrics only
// (scripts/extract_arabic.py drops every Tholoth glyph); the
// English half drops its italic Syriac transliteration, keeping
// the translation (scripts/remove_syriac_english.py); Syriac
// tune-name labels are removed in both halves
// (scripts/remove_syriac_tune_labels.py), and the Qadishat heading
// and chant lines/transliteration with them
// (scripts/remove_qadishat_syriac.py). Headings, speaker labels,
// the "(You are holy, O God)" subtitle, the (3) repeat marker and
// rubrics mentioning the Syriac stay, as printed in Arabic/English.
//
// Every service is paged by section (his arrangement,
// 2026-12-26): Entrance Hymn, Opening Prayers, Prayer of
// Forgiveness, Qadishat, Psalm of the Readings, Epistle and
// Gospel — the prayers and rubrics around the readings, ending
// at the Gospel's conclusion — each section one page scrolled
// within, in the bilingual aligned layout, in English only
// and in Arabic only alike; the rest of the book (front matter, Preparation,
// Pre-Anaphora, Anaphoras, index) keeps its printed pages. At
// the Epistle and Gospel section the paging crosses into the
// separate Readings category: the chosen day's readings (from
// the original Old Testament, Epistle and Gospel lectionary
// PDFs, text unchanged and presented as those books present
// them — black small-caps day heading, black citation with red
// title, justified Times body, closing after a blank line; each
// day kept separate as the originals and the calendar give it —
// no days combined), Old Testament (where appointed) and
// Epistle, then Gospel, then back to the Qurbono at the Homily
// rubric and on through the book. Swipe right from the readings
// returns to the Epistle and Gospel section. The readings are
// never combined into a section page. Contents has two
// categories switched by "Qurbono" and "Readings" buttons: the Book of
// Offering contents (Anaphoras included) and all 419 days of readings,
// Sundays and weekdays alike. Both buttons sit at the top of Contents,
// which opens from anywhere, readings screens included.
//
// One printed spread at a time, scrolling: Arabic in the top half,
// English in the bottom half, fixed 50/50 either side of a fixed
// ornamental line (no handle, no language labels, no edge arrows —
// a subtle page-edge shading hints at the leaf instead). The halves
// scroll together, locked to the same scroll position: each spread
// is split into corresponding content units (dialogue turns, rubrics,
// headings — matched by their shared top edge on the facing printed
// pages) and each unit occupies the same slot height in both halves
// (white space under the shorter side), so corresponding Arabic and
// English stay aligned as they scroll under the divider, at any
// A+/A\u2212 size. One native scroller drives the pair (see
// PairPage): its momentum is the scroll, and both halves follow
// on the compositor by a scroll-driven animation tied to that
// scroller (JavaScript transform writes in the scroll event are
// the fallback where that is unsupported — they trailed a fast
// flick in visible steps). Neither half is ever moved by a
// scrollTop write from a scroll handler. Swipe left/right turns to the
// next or previous printed page, following the finger continuously
// in both directions and reversible mid-drag. Qorbono pages turn
// on a fold that sweeps with the finger's horizontal travel and
// tilts, loosely, with its vertical travel around the height the
// page was grabbed at — the perpendicular-bisector fold of
// grabfold/StPageFlip (see turnGeometry) with the flexible
// physics of the iOS page-curl the reader pointed to: the leaf
// springs after the hand in a frame-paced drag loop (predicted
// a frame ahead, so it never trails), the crease and pivot lag
// and overshoot a little, the fold itself lags the free edge
// as the sheet bends with its own speed, and release commits
// or cancels by where the finger's velocity projects the leaf,
// the settle spring carrying that inertia to a soft overshoot
// landing — simulated up front and run on the compositor as
// Web Animations keyframes, as smooth as the scrolling.
// Paper-bend shading and the soft shadow travel with the fold,
// faint mirrored text on the solid back of the leaf. Readings,
// which scroll down the text the same way, slide plainly on
// the same springs. The Qurbono layout — the aligned English +
// Arabic halves, English only, or Arabic only, the same
// section pages every way, each layout at its own A+/A− size,
// switching keeping the place — is a small button at the
// header's top left, the size of the A−/A+ buttons, showing
// the layout in use (EN+AR, EN or AR); each tap cycles to the
// next of the three. The readings stay English in every
// layout, as do the cover and front matter, which have no
// Arabic in the book. The top header holds the segmented
// Qurbono/Readings switch, centred — the same control as the
// one at the top of Contents (red pill, selected half solid
// red) — with the A−/A+ text size at the top right, the only
// way the size changes: there is no pinch gesture (removed
// 2027-01-01 at the reader's word), and a second finger on
// the page is simply ignored. The rest of the old upper
// banner lives in Contents: today's feast (no "Contents"
// heading, no current-title line). A small floating ☰
// at the bottom left opens Contents. Contents has one search
// bar, which filters the contents list as he types and, on
// Search, searches the English text and readings. The app
// knows the date: today's liturgical day is worked out from
// the Maronite calendar (see liturgicalDayIndex) and offered
// at the top of Contents, one tap to the beginning of today's
// Qurbono (the readings in their place inside it), and marked
// Today in the Contents readings list. Arabic words the extraction split in
// two (أَ يُّها) are rejoined at render (joinSplitArabicWords),
// and the page turn's shadow is eased and feathered, growing and
// settling with the leaf's lift — the leaf clipped by transform
// windows and the shading carried as pre-painted strips, so a
// frame of the turn never repaints the page text. Dragging up
// or down mid-turn tilts that shadow around the grab height;
// the tilt and pivot are fed a smoothed vertical travel (never
// a velocity-predicted one), sprung without overshoot, and
// quantised with the fold to one shared geometry per frame,
// so the letters and their shadow move as one stable layer
// instead of jumping against each other.

import {
  useCallback,
  useEffect, useLayoutEffect, useMemo, useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode
} from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "./api";
import spreadsJson from "./data/spreads.json";
import tocJson from "./data/toc.json";
import daysJson from "./data/days.json";
import titlesJson from "./data/titles.json";
import sectionsJson from "./data/sections.json";
import { TITLE_URLS } from "./data/titleurls";
import arTextUrl0 from "./data/artext-00.json?url";
import arTextUrl1 from "./data/artext-01.json?url";
import arTextUrl2 from "./data/artext-02.json?url";
import arTextUrl3 from "./data/artext-03.json?url";
import arTextUrl4 from "./data/artext-04.json?url";
import arTextUrl5 from "./data/artext-05.json?url";
import arTextUrl6 from "./data/artext-06.json?url";
import arTextUrl7 from "./data/artext-07.json?url";
import arTextUrl8 from "./data/artext-08.json?url";
import arTextUrl9 from "./data/artext-09.json?url";
import enTextUrl0 from "./data/entext-00.json?url";
import enTextUrl1 from "./data/entext-01.json?url";
import enTextUrl2 from "./data/entext-02.json?url";
import enTextUrl3 from "./data/entext-03.json?url";
import enTextUrl4 from "./data/entext-04.json?url";
import enTextUrl5 from "./data/entext-05.json?url";
import enTextUrl6 from "./data/entext-06.json?url";
import enTextUrl7 from "./data/entext-07.json?url";
import enTextUrl8 from "./data/entext-08.json?url";
import enTextUrl9 from "./data/entext-09.json?url";
import readingUrl0 from "./data/readings-00.json?url";
import readingUrl1 from "./data/readings-01.json?url";
import readingUrl2 from "./data/readings-02.json?url";
import readingUrl3 from "./data/readings-03.json?url";
import readingUrl4 from "./data/readings-04.json?url";
import readingUrl5 from "./data/readings-05.json?url";
import readingUrl6 from "./data/readings-06.json?url";
import readingArUrl0 from "./data/readings-ar-00.json?url";
import readingArUrl1 from "./data/readings-ar-01.json?url";
import readingArUrl2 from "./data/readings-ar-02.json?url";
import readingArUrl3 from "./data/readings-ar-03.json?url";
import readingArUrl4 from "./data/readings-ar-04.json?url";
import readingArUrl5 from "./data/readings-ar-05.json?url";
import readingArUrl6 from "./data/readings-ar-06.json?url";
import { fontsReady } from "./fonts";

// --------------------------------------------------------------------- data
type SpreadKind = "pair" | "divider" | "cover" | "front" | "last";
interface Spread {
  kind: SpreadKind;
  en: number;
  ar: number | null;
  printed: string | null;
  title: string | null;
  section: string | null;
  rubric: boolean;
}
interface TocEntry { title: string; printed: string | null; spread: number; level: number }
interface DayIndex { label: string; citations: string[]; types: string[] }
// syr marks the Syriac runs in the app (the Qadishat chant and
// entrance dialogue of every service, and the institution
// narrative of every anaphora): rendered lang="syr" in the Serto
// face instead of the Arabic half's Amiri — see Runs and theme.css [lang="syr"].
interface Run { t: string; red: boolean; bold: boolean; italic: boolean; size: number; sp?: boolean; syr?: boolean }
// y (Arabic) and bbox[1] (English) are the line top as a fraction of
// the cropped printed page — the shared coordinate that lets
// corresponding blocks on the facing pages be matched. A line with
// img is a restored Arabic calligraphic title: in the printed book
// those titles are image masks, not text, so extraction dropped them
// (86 service openings and every divider showed the English title
// with no Arabic counterpart). The crop is the title exactly as
// printed, placed as the first Arabic line(s) — see
// scripts/extract_titles.py. imgW/imgH are its pixel size, wFrac its
// printed width as a fraction of the text column. noBlockStart keeps
// a line inside the aligned unit above it instead of letting it open
// a new one (spread 97's headings only).
interface Line {
  runs: Run[]; indent?: number; bbox?: number[]; gap: number;
  align?: string; y?: number;
  img?: string; imgW?: number; imgH?: number; wFrac?: number;
  noBlockStart?: boolean;
}
interface TitleCrop { file: string; w: number; h: number; wFrac: number; y: number }
const TITLES = titlesJson as Record<string, TitleCrop[]>;

// Christmas (Glorious Birth) Psalm of the Readings, printed p. 84,
// spread 97. The Arabic column is real text like the rest of the
// app, accents exactly as printed (partial vocalization preserved:
// بانْ stanza 1 against بَانْ stanza 2, إِدْراكِ against
// إِدْرَاكِ, no marks added); only its alignment coordinates are
// adjusted in linesFor, because the printed Arabic page stretches
// taller than the English.
const CHRISTMAS_PSALM_SPREAD = 97;

// The section map of every service (scripts/build_sections.py,
// from the printed English headings): where each of the six
// sections begins, in spread and English-line coordinates. The
// Qadishat has no English heading; its "(You are holy, O God)"
// subtitle marks it, with the Prayer of Forgiveness conclusion
// above it on the same page in 19 services. Epistle and Gospel
// ends at the Gospel's conclusion, before the Homily heading;
// the Homily rubric (SIT, Creed page, STAND) is the page the
// paging returns to after the readings. A footnote at the foot
// of a service's first page (Christmas and the Finding) is
// carried at the Entrance section's end, not mid-hymn.
interface ServiceSections {
  start: number; title: string;
  opening: number; forgiveness: number;
  qadishatSpread: number; qadishatLine: number;
  psalm: number; epistle: number;
  homilySpread: number; homilyLine: number;
  footnoteFrom: number | null;
}
const SERVICES = (sectionsJson as { services: ServiceSections[] }).services;
const SECTION_TITLES = [
  "Entrance Hymn", "Opening Prayers", "Prayer of Forgiveness",
  "Qadishat", "Psalm of the Readings", "Epistle and Gospel",
  "Homily",
];


// The Qadishat (Trisagion) of every service, as first restored
// for Christmas (printed p. 83) from the original PDF
// (Book-of-Offering-Maronite-2012.pdf) and the Serto sample the
// user approved, then extended app-wide at his direction
// (2026-12-26: the Christmas fixes "for the rest of app"). The
// heading stays Arabic script as printed; the chant is Syriac
// script only in the book, transcribed as real Unicode Syriac
// with the printed West Syriac vowel marks (pthaha/zqapha/
// rbasa/hbasa/esasa above, rukkakha dots below as printed). The
// second chant line carries the feast variant the book prints
// there — born of the daughter of David, baptized by John,
// crucified for us, risen from the dead — or, in ordinary
// services, the plain it-ra-ham 'a-lain. Variant spreads were
// identified from the English chant translation and each variant
// transcribed from its printed page (born p. 83, baptized
// p. 113, crucified p. 301, risen p. 323, plain p. 14; the
// Tholoth font's Arabic-letter equivalents in the PDF text layer
// confirm the letters). Injected into the Arabic half in
// linesFor, before وقوف (heading) and between the rubric and the
// (3) repeat marker (chant); the marker and the Arabic celebrant
// prayer already in the data follow unchanged.
const QADISHAT_HEADING = "قَدِيشَاتْ آلُوهُو";
const QADISHAT_CHANT_1 =
  "ܩܰܕܺܝܫܰܬ݂ ܐܰܠܳܗܳܐ. ܩܰܕܺܝܫܰܬ݂ ܚܰܝܠܬܳܢܳܐ. ܩܰܕܺܝܫܰܬ݂ ܠܳܐ ܡܳܝܘܽܬܳܐ.";
const QADISHAT_CHANT_2: Record<string, string> = {
  plain: "ܐܶܬܪܰܚܰܡ݂ ܥܠܰܝܢ.",
  born: "ܡܫܺܝܚܳܐ ܕܶܐܬܺܝܠܶܕ݂ ܡܶܢ݂ ܒܰܬ݂ ܕܰܘܺܝܕ݂ ܐܶܬܪܰܚܰܡ݂ ܥܠܰܝܢ.",
  baptized: "ܡܫܺܝܚܳܐ ܕܶܐܬܥܰܡܰܕ݂ ܡܶܢ ܝܽܘܚܰܢܳܢ. ܐܶܬܪܰܚܰܡ݂ ܥܠܰܝܢ.",
  crucified: "ܡܫܺܝܚܳܐ ܕܶܐܨܛܠܶܒ݂ ܚܠܳܦܰܝܢ. ܐܶܬܪܰܚܰܡ݂ ܥܠܰܝܢ.",
  risen: "ܡܫܺܝܚܳܐ ܕܩܳܡ ܡܶܢ ܒܶܝܬ݂ ܡܺܝܬܶܐ. ܐܶܬܪܰܚܰܡ݂ ܥܠܰܝܢ.",
};
// Spreads whose Qadishat second line is a feast variant (all
// other Qadishat spreads sing the plain line).
const QADISHAT_VARIANT_SPREADS: Record<number, string> = {
  85: "born", 96: "born", 106: "born", 116: "born", 157: "born",
  127: "baptized", 138: "baptized", 148: "baptized",
  317: "crucified",
  340: "risen", 349: "risen", 359: "risen", 369: "risen",
  379: "risen", 389: "risen", 399: "risen", 409: "risen",
  419: "risen",
};

// The entrance dialogue of every service, as first restored for
// Christmas (printed p. 78) at the user's direction after he was
// shown the original page, where the Syriac column stands on the
// right of the Arabic column for the whole dialogue (Celebrant,
// congregation, Celebrant, congregation), then extended
// app-wide. The dialogue is identical in all 74 services.
// Transcribed mark by mark from the original PDF
// (Book-of-Offering-Maronite-2012.pdf p. 183, rendered at
// 400 dpi; the Tholoth equivalents confirm the letters and the
// mark inventory per word): West Syriac vowel marks above,
// rukkakha dots below as printed (dal in wa-qdom/dilokh/
// d-htit/d-htaynan, gamal and taw in segdet, semkath in haso,
// lamadh in salaw, beth in nqabel, mim in wa-netraham) and
// qushaya dots above as printed (taw in 'elat, heth in d-htit).
// Word order is the book's: l-baytokh aloho 'elat (to your
// house, O God, I have entered), not the Arabic column's order.
// Injected into the Arabic half in linesFor before the Arabic of
// each turn, inside the same aligned unit, so the Arabic column
// stays intact; the rubric and speaker labels already in the
// data stand as printed.
const ENTRANCE_SYRIAC: string[] = [
  "ܠܒܰܝܬܳܟ ܐܰܠܳܗܳܐ ܥܶܠܶܬ݁",
  "ܘܰܩܕ݂ܳܡ ܒܺܝܡ ܕ݂ܺܝܠܳܟ ܣܶܓ݂ܕܶܬ݂",
  "ܡܰܠܟܳܐ ܫܡܰܝܳܢܳܐ ܚܰܣ݂ܳܐ ܠܺܝ",
  "ܟܽܠ ܕ݂ܰܚ݁ܛܺܝܬ ܠܳܟ.",
  "ܡܰܠܟܳܐ ܫܡܰܝܳܢܳܐ",
  "ܚܰܣ݂ܳܐ ܠܰܢ ܟܽܠ ܕ݂ܰܚ݂ܛܰܝܢܰܢ ܠܳܟ.",
  "ܨܰܠ݂ܰܘ ܥܠܰܝ ܡܶܛܽܠ ܡܳܪܰܢ.",
  "ܐܰܠܳܗܳܐ ܢܩܰܒ݂ܶܠ ܩܽܘܪܒܳܢܳܟ",
  "ܘܢܶܬܪܰܚܰܡ݂ ܥܠܰܝܢ ܒܰܨܠܽܘܬܳܟ.",
];

// The Approach to the Altar (Pre-Anaphora, printed p. 749,
// spread 770) is the one other entrance dialogue the book sets
// in a Syriac column beside the Arabic, ending with the same
// salaw/qabel exchange as the service entrances; transcribed
// from that page the same way (e'te l-woth madbho d-aloho …).
const APPROACH_SPREAD = 770;
const APPROACH_SYRIAC: string[] = [
  "ܐܶܬܶܐ ܠܘܳܬ ܡܰܕܒܚܳܐ ܕܰܐܠܳܗܳܐ ܘܰܠܘܳܬ",
  "ܐܰܠܳܗܳܐ ܕܰܡܚܰܕܶܐ ܛܠܰܝܽܘܬܺܝ.",
  "ܘܶܐܢܳܐ ܒܣܽܘܓܥܳܐ ܕܛܰܝܒܽܘܬܳܟ ܐܶܥܽܘܠ",
  "ܠܒܰܝܬܳܟ ܘܶܐܣܓܽܘܕ ܒܗܰܝܟܠܳܐ ܕܩܽܘܕܫܳܟ.",
  "ܒܕܶܚܠܬܳܟ ܡܳܪܝܳܐ ܕܰܪܨܰܝܢܺܝ",
  "ܘܒܙܰܕܺܝܩܽܘܬܳܟ ܐܰܠܦܰܝܢܺܝ.",
  ...ENTRANCE_SYRIAC.slice(6),
];

// The institution narrative (the Eucharistic Prayer over the
// bread and over the chalice) of every anaphora, restored
// 2026-12-31 at the user's direction after he found that page
// empty in the app and asked whether the original PDF is
// Syriac only there. It is: on the Arabic page (Twelve
// Apostles, printed pp. 758–759) the rubrics are Arabic —
// المحتفل: (يأخذ الخبزَ بيدَيه، قائلًا):, الشعب:, المحتفل:
// (ينحني) — and the prayer itself is Syriac script only, in
// large type, with no Arabic translation; the English page
// prints the transliteration and the translation. When the
// Syriac was removed app-wide (2026-12-26) those two pages in
// each of the eight anaphoras were left with the three Arabic
// rubrics alone. The two pages are identical in all eight
// anaphoras (the Tholoth text layer of all sixteen Arabic
// pages hashes to the same bread page and the same chalice
// page), so one transcription serves every anaphora, injected
// into the Arabic half in linesFor between the celebrant
// rubric and الشعب:, with the congregation's Amen after it,
// like the Qadishat chant. Transcribed mark by mark from the
// original PDF (Book-of-Offering-Maronite-2012.pdf pp. 1565
// and 1567, rendered at 300 dpi; the Tholoth Arabic-letter
// equivalents confirm the letters and the vowel-mark inventory
// per word, the English transliteration the syllables): West
// Syriac vowel marks above, rukkakha dots below as printed,
// syame (two dots, U+0308) where the book prints them —
// haye, qadishoto, bidayawhy/talmidawhy, sagiye, dhawbe,
// hamro, mayo, 'olmin — and the linea occultans (U+0331)
// under the silent he of -awhy, wyahb and wo. Printed line
// breaks are kept (ten lines over the bread, eleven over the
// chalice); the type is the Qadishat chant's size, not the
// book's large display size, so the Syriac aligns with the
// English translation line for line.
const INSTITUTION_BREAD_SYRIAC: string[] = [
  "ܘܰܒܝܰܘܡܳܐ ܗܰܘ ܕ݂ܰܩܕܳܡ ܚܰܫܳܐ ܕܺܝܠܶܗ ܡܥܰܒܶܕ݂ ܚܰܝܶܐ̈",
  "ܢܣܰܒ݂ ܠܰܚܡܳܐ ܒܺܐܝܕ݂ܰܘܗ̱ܝ̈ ܩܰܕܺܝܫܳܬܳܐ̈",
  "ܘܒܰܪܶܟ݂. ܘܩܰܕ݂ܶܫ.",
  "ܘܰܩܨ݂ܳܐ ܘܝܰܗ̱ܒ݂ ܠܬܰܠܡܺܝܕ݂ܰܘܗ̱ܝ̈ ܟܰܕ݂ ܐܳܡܰܪ݂:",
  "ܣܰܒ݂ܘ ܐܰܟ݂ܽܘܠܘ ܡܶܢܶܗ ܟܽܠܟ݂ܽܘܢ",
  "ܗܳܢܳܐ ܕ݂ܶܝܢ ܐܺܝܬܰܘܗ̱ܝ ܦܰܓ݂ܪܳܐ ܕ݂ܺܝܠܝ",
  "ܕ݂ܰܚܠܳܦܰܝܟܽܘܢ ܘܰܚܠܳܦ ܣܰܓ݂ܺܝܐܶܐ̈",
  "ܡܶܬ݂ܩܨܶܐ ܘܡܰܬ݂ܺܝܗܶܒ݂",
  "ܠܚ݂ܽܘܣܳܝܳܐ ܕ݂ܚܰܘܒܶܐ̈",
  "ܘܰܠܚܰܝܶܐ̈ ܕ݂ܰܠܥܳܠܰܡ ܥܳܠܡܺܝܢ̈.",
];
const INSTITUTION_CHALICE_SYRIAC: string[] = [
  "ܗܳܟ݂ܰܢܳܐ ܥܰܠ ܟܳܣܳܐ ܕ݂ܰܡܙܺܝܓ݂ ܗ̱ܘܳܐ",
  "ܡܶܢ ܚܰܡܪܳܐ̈ ܘܡܶܢ ܡܰܝܳܐ̈",
  "ܒܰܪܶܟ݂. ܘܩܰܕ݂ܶܫ.",
  "ܘܝܰܗ̱ܒ݂ ܠܬܰܠܡܺܝܕ݂ܰܘܗ̱ܝ̈ ܟܰܕ݂ ܐܳܡܰܪ݂:",
  "ܣܰܒ݂ܘ ܐܶܫܬ݂ܰܘ ܡܶܢܶܗ ܟܽܠܟ݂ܽܘܢ",
  "ܗܳܢܳܐ ܕ݂ܶܝܢ ܐܺܝܬܰܘܗ̱ܝ ܕ݂ܡܳܐ ܕ݂ܺܝܠܝ",
  "ܕ݂ܕ݂ܺܝܰܬܺܝܩܺܝ ܚܕܰܬ݂ܳܐ",
  "ܕ݂ܰܚܠܳܦܰܝܟܽܘܢ ܘܰܚܠܳܦ ܣܰܓ݂ܺܝܐܶܐ̈",
  "ܡܶܬ݂ܶܐܫܶܕ݂ ܘܡܰܬ݂ܺܝܗܶܒ݂",
  "ܠܚ݂ܽܘܣܳܝܳܐ ܕ݂ܚܰܘܒܶܐ̈",
  "ܘܰܠܚܰܝܶܐ̈ ܕ݂ܰܠܥܳܠܰܡ ܥܳܠܡܺܝܢ̈.",
];
const INSTITUTION_AMEN = "ܐܰܡܺܝܢ.";

// Traditional Syriac Communion Hymns (printed pp. 922-926, spreads
// 953-957): each hymn's title as printed. The Arabic page heads
// each hymn with its tune in red, لحن: ... (the Syriac incipit in
// Arabic letters); the English page heads it Hymn 1A/1B/2/3, its
// English title, and the red Syriac: tune line. The hymn headings
// and English titles survived extraction; the لحن lines and the
// Syriac: lines were removed with the Syriac on 2026-12-26 and
// are restored here (2026-12-31), text and accents from the
// original PDF (the underlined h of lahmo/dhayeh/bahnonokh is
// U+0331, as printed). The verses' Syriac column and the English
// transliteration stay removed, as elsewhere. Spread-keyed: the
// anchor verse lines occur on other pages too.
const COMMUNION_TITLES: Record<number, {
  arAnchor: string; arTitle: string; arY: number;
  enAnchor: string; enTitle: string; enY: number;
}> = {
  // Hymn 1A, p. 922.
  953: {
    arAnchor: "قالَ الرَبُّ", arTitle: "لحن: إِنُو إِنُو لَحْمُو دْحَيِ",
    arY: 0.24, enAnchor: "I Am Truly the Bread of Life",
    enTitle: "bo’ooto dmor ya’qoob (ehno ehno laẖmo dẖayeh)",
    enY: 0.33,
  },
  // Hymn 1B, p. 923: same tune.
  954: {
    arAnchor: "يا قُدُّوسًا", arTitle: "لحن: إِنُو إِنُو لَحْمُو دْحَيِ",
    arY: 0.15, enAnchor: "Holy, Holy, the Church Proclaims",
    enTitle: "bo’ooto dmor ya’qoob (ehno ehno laẖmo dẖayeh)",
    enY: 0.198,
  },
  // Hymn 2, p. 924.
  955: {
    arAnchor: "رَبَّنا الحَنَّانْ",
    arTitle: "لحن: قَبِلْ مُرَنْ بَحْنُونُوخْ",
    arY: 0.15, enAnchor: "Lord, Accept This Sacrifice",
    enTitle: "bo’ooto dmor afrem (qabel moran baẖnonokh)",
    enY: 0.23,
  },
  // Hymn 3, p. 925 (mid-page; p. 926 continues it, no title).
  956: {
    arAnchor: "مَلِيكَ السَماءْ",
    arTitle: "لحن: سِتُورُو طُوبُو وَلْبَيْتُوخْ عِلِتْ",
    arY: 0.5, enAnchor: "King of Heaven",
    enTitle: "setoro tobo & lbaitokh ‘elet (malko shmayono)",
    enY: 0.584,
  },
};

// The English half of a communion-hymn page with its red Syriac:
// tune line restored under the hymn title, as printed. It rides
// in the title's block (noBlockStart) so the generic matcher
// pairs the page as it did without it.
function englishWithCommunionTitle(
  spreadIdx: number, lines: Line[],
): Line[] | null {
  const title = COMMUNION_TITLES[spreadIdx];
  if (!title) return null;
  const at = lines.findIndex((ln) =>
    lineText(ln).trim() === title.enAnchor);
  if (at < 0) return null;
  const line: Line = {
    runs: [
      {
        t: "Syriac: ", red: true, bold: true, italic: false,
        size: 19,
      },
      {
        t: title.enTitle, red: true, bold: false, italic: true,
        size: 19,
      },
    ],
    indent: 0, gap: 0, bbox: [0.094, title.enY, 0.75, 0.025],
    noBlockStart: true,
  };
  return [...lines.slice(0, at + 1), line, ...lines.slice(at + 1)];
}

// The Hymn of Transfer (Pre-Anaphora, printed p. 750, spread
// 771), restored whole 2026-12-31 at the user's direction
// after he asked whether the original English page has Syriac
// and Arabic for it and said the Arabic layout seemed to be
// missing something. It was: the English page prints the tune
// (Syriac: fsheeto) under "The Lord Reigns" and, under the
// translation, the Arabic transliteration and the Syriac
// transliteration in italic — extraction had kept only the
// red (Arabic)/(Syriac) labels. The Arabic page prints
// الشعب: with لحن: فْشِيطُو centred on the same line and the
// hymn in two columns, Syriac on the right, Arabic on the
// left — the Arabic layout had the Arabic column alone, no
// tune, no Syriac. The Syriac column is transcribed mark by
// mark from the original PDF (Book-of-Offering-Maronite-2012
// .pdf p. 1547, rendered at 400 dpi; the Tholoth text layer
// confirms the letters, the English transliteration the
// syllables): West Syriac vowel marks above, rukkakha dots
// below as printed, syame where printed (dhaye, dhete,
// kohne, bidayhon), the linea occultans under the silent
// alaph of the second eno, printed line breaks kept (sixteen
// lines). It stands before the Arabic column in the Arabic
// half, the ❖ ornament at its head as printed, like the
// entrance dialogue. The transliterations are as printed,
// underlined h as h + U+0331 and the small oo of the waw
// prefix (oo-ga-yoo-tol, oo-hom) at its printed smaller size.
const TRANSFER_SPREAD = 771;
const TRANSFER_SYRIAC: string[] = [
  "ܡܳܪܝܳܐ ܐܰܡܠܶܟ݂ ܘܓܰܝܽܘܬܳܐ ܠܒ݂ܶܫ",
  "ܗܰܠܶܠܽܘܝܰܐ.",
  "ܐܶܢܳܐ ܐ̱ܢܳܐ ܠܰܚܡܳܐ ܕ݂ܚܰܝܶܐ̈",
  "ܐܶܡܰܪ ܡܳܪܰܢ",
  "ܕ݂ܡܶܢ ܪܰܘܡܳܐ ܠܥܽܘܡܩܳܐ ܢܶܚܶܬ݂",
  "ܕ݂ܢܺܝܚܳܐ ܒܶܗ ܥܳܠܡܳܐ",
  "ܫܰܠܚܰܢܝ ܐܰܒܳܐ",
  "ܡܶܠܬܳܐ ܕ݂ܠܳܐ ܒܶܣܪܳܐ",
  "ܘܐܰܝܟ݂ ܕ݂ܠܦܶܪܕ݂ܬܳܐ",
  "ܕ݂ܚܶܛܶܐ̈ ܒܰܣܺܝܡܬܳܐ",
  "ܩܰܒ݂ܶܠܬ݂ܰܢܝ ܟܰܪܣܳܗ ܕ݂ܡܰܪܝܰܡ",
  "ܐܰܟ݂ ܐܰܪܥܳܐ ܛܳܒ݂ܬܳܐ",
  "ܘܗܳܘܡ ܙܰܝܚܺܝܢ ܠܺܝ ܒ݂ܐܺܝܕ݂ܝܗܽܘܢ̈",
  "ܟܳܗܢܶܐ̈ ܥܰܠ ܡܰܕ݂ܒ݂ܚܳܐ",
  "ܗܰܠܶܠܽܘܝܰܐ",
  "ܩܰܒ݂ܶܠ ܩܽܘܪܒܳܢܰܢ.",
];
// Transliteration lines as [text, printed size] runs: 24 is the
// body size, 14 the small oo of the waw prefix.
const TRANSFER_AR_TRANSLIT: [string, number][][] = [
  [["hal-le-loo-ya.", 24]],
  [["qa-la rab-boo in-na-nee al-khoob-zool mooẖ-yee, (el)-á-tee", 24]],
  [["min ẖid-nil á-bee qoo-tan lil 'a-lam qa-bee-la-nee ẖid-nool", 24]],
  [["'ath-ra'il oom-min na-qee (el)-'a-thra-ee mar-yam. mith-la", 24]],
  [["ẖa-ba-til qam-ẖee feel ar-dil khas-bah, sir-too faow-qal", 24]],
  [["math-ba-ẖee qoo-tan lil bee-'ah. hal-le-loo-ya wa khoob-za", 24]],
  [["ẖai-yáh.", 24]],
];
const TRANSFER_SYR_TRANSLIT: [string, number][][] = [
  [["mor-yo am-lekh ", 24], ["oo", 14], ["-ga-yoo-tol besh. hal-le-loo-ya.", 24]],
  [["eh-no no laẖ-mod ẖa-yeh eh-mar mo-ran. dmen raow-mol", 24]],
  [["‘oom-qo neẖ-tet dnee-ẖeh bee ‘ol-mo shal-ẖan a-bo. mel-", 24]],
  [["tod lo bes-ro wakh dal-ferd-to dẖeh-teh ba-seem-to qa-bel-", 24]],
  [["tan khar-sod mar-yam akh ar-‘o tob-to ", 24], ["oo", 14],
    ["-hom zai-ẖeen lee", 24]],
  [["bee-dai-hoon koh-neh ‘al ma-deb-ẖeh hal-le-loo-ya qa-bel", 24]],
  [["qoor-bo-nan.", 24]],
];

// The English half of the Hymn of Transfer page with the tune
// line under the hymn title and both transliterations under
// their red labels, as printed. Everything restored rides in
// the hymn's block (noBlockStart, the labels included) so the
// page aligns as title / rubric / one hymn unit against the
// Arabic half (see structuralUnits).
function englishWithTransferHymn(lines: Line[]): Line[] | null {
  const title = lines.findIndex((ln) =>
    lineText(ln).trim() === "The Lord Reigns");
  const arabicLabel = lines.findIndex((ln) =>
    lineText(ln).trim() === "(Arabic)");
  const syriacLabel = lines.findIndex((ln) =>
    lineText(ln).trim() === "(Syriac)");
  if (title < 0 || arabicLabel < 0 || syriacLabel < 0) return null;
  const tune: Line = {
    runs: [
      { t: "Syriac: ", red: true, bold: true, italic: false, size: 19 },
      { t: "fsheeto", red: true, bold: false, italic: true, size: 19 },
    ],
    indent: 0, gap: 0, bbox: [0.094, 0.262, 0.3, 0.025],
    noBlockStart: true,
  };
  const translit = (
    rows: [string, number][][], firstY: number,
  ): Line[] => translitLines(rows, firstY, 9.1);
  const label = (ln: Line): Line => ({ ...ln, noBlockStart: true });
  return [
    ...lines.slice(0, title + 1), tune,
    ...lines.slice(title + 1, arabicLabel),
    label(lines[arabicLabel]!),
    ...translit(TRANSFER_AR_TRANSLIT, 0.55),
    label(lines[syriacLabel]!),
    ...translit(TRANSFER_SYR_TRANSLIT, 0.768),
    ...lines.slice(syriacLabel + 1),
  ];
}

// Transliteration lines under a red (Arabic)/(Syriac) label,
// as printed: italic, underlined h as h + U+0331, the small oo
// of the waw prefix at its printed smaller size. sp joins runs
// with a space; the small oo and the hyphen run after it join
// tight (oo-ga-yoo-tol, oo-hom).
function translitLines(
  rows: [string, number][][], firstY: number, indent: number,
): Line[] {
  return rows.map((runs, i) => ({
    runs: runs.map(([t, size]) => ({
      t, red: false, bold: false, italic: true, size,
      sp: size > 14 && !t.startsWith("-"),
    })),
    indent, gap: 0,
    bbox: [0.201, firstY + i * 0.027, 0.72, 0.029],
    noBlockStart: true,
  }));
}

// The incense hymn (Pre-Anaphora, printed p. 752, spread 773),
// restored whole 2026-12-31 the same way as the Hymn of
// Transfer on p. 750: the English page prints the tune
// (Syriac: lmaryam yoldat aloho) under "Honor Mary, Mother of
// Our Lord" and both transliterations under the translation;
// the Arabic page prints الشعب: with لحن: لمريم يُلْدَاتْ
// آلوهُو centred on the same line and the hymn in two columns,
// Syriac on the right, Arabic on the left. The Syriac column
// is transcribed mark by mark from the original PDF (p. 1551
// at 400 dpi; Tholoth layer for the letters, English
// transliteration for the syllables), printed line breaks
// kept (nine lines), ❖ at its head as printed.
const INCENSE_SPREAD = 773;
const INCENSE_SYRIAC: string[] = [
  "ܗܰܠܶܠܽܘܝܰܐ.",
  "ܠܡܰܪܝܰܡ ܝܳܠܕܰܬ݂ ܐܰܠܳܗܳܐ",
  "ܢܶܗܽܘܐ ܕܽܘܟ݂ܪܳܢܳܐ",
  "ܘܠܰܢܒ݂ܺܝܐ̈ ܫܠܺܝܚܐ̈ ܘܣܳܗܕ݂ܐ̈",
  "ܘܟ݂ܺܐܢܐ̈ ܘܟ݂ܳܗܢܐ̈",
  "ܘܰܠܟ݂ܽܠܗܽܘܢ ܝܰܠܕܶܝܗ̈ ܕ݂ܥܶܕ݂ܬܰܐ",
  "ܡܶܢ ܕ݂ܳܪ ܠܕ݂ܳܪ",
  "ܘܰܥܕ݂ܰܡܐ ܠܥܳܠܰܡ ܥܳܠܡܺ̈ܝܢ",
  "ܐܰܡܺܝܢ ܘܐܰܡܺܝܢ.",
];
const INCENSE_AR_TRANSLIT: [string, number][][] = [
  [["hal-le-loo-ya.", 24]],
  [["lee-wá-lee-da-til lá-hil oo-mil ‘ath-ra", 24]],
  [["l-an-bi-yá-ee wa-roos-lee wa-shoo-ha-dá,", 24]],
  [["wal-khoo-dá-mil ka-ha-na jaow-qil ab-rar", 24]],
  [["kool-lee aow-lá-dil bee-’ah nooẖ-yee tath-kar.", 24]],
];
const INCENSE_SYR_TRANSLIT: [string, number][][] = [
  [["hal-le-loo-ya.", 24]],
  [["lmar-yam yol-dat a-lo-ho nheh dookh-ro-no", 24]],
  [["oo", 14], ["-lan-bee-yeh shlee-ẖeh ", 24], ["oo", 14],
    ["-soh-deh ", 24], ["oo", 14], ["-kee-neh ", 24],
    ["oo", 14], ["-koh-neh.", 24]],
  [["wal-khool-hoon yal-deh d’ee-to men dor el-dor", 24]],
  [["wa’-da-mol ‘o-lam ‘ol-meen a-meen wa-meen.", 24]],
];

function englishWithIncenseHymn(lines: Line[]): Line[] | null {
  const title = lines.findIndex((ln) =>
    lineText(ln).trim() === "Honor Mary, Mother of Our Lord");
  const arabicLabel = lines.findIndex((ln) =>
    lineText(ln).trim() === "(Arabic)");
  const syriacLabel = lines.findIndex((ln) =>
    lineText(ln).trim() === "(Syriac)");
  if (title < 0 || arabicLabel < 0 || syriacLabel < 0) return null;
  const tune: Line = {
    runs: [
      { t: "Syriac: ", red: true, bold: true, italic: false, size: 19 },
      {
        t: "lmaryam yoldat aloho", red: true, bold: false,
        italic: true, size: 19,
      },
    ],
    indent: 0, gap: 0, bbox: [0.08, 0.262, 0.4, 0.025],
    noBlockStart: true,
  };
  // Labels and transliterations at the hymn's own indent, as
  // printed (extraction had the (Arabic) label at the margin).
  const label = (ln: Line): Line => ({
    ...ln, indent: 7.9, noBlockStart: true,
  });
  return [
    ...lines.slice(0, title + 1), tune,
    ...lines.slice(title + 1, arabicLabel),
    label(lines[arabicLabel]!),
    ...translitLines(INCENSE_AR_TRANSLIT, 0.505, 7.9),
    label(lines[syriacLabel]!),
    ...translitLines(INCENSE_SYR_TRANSLIT, 0.684, 7.9),
    ...lines.slice(syriacLabel + 1),
  ];
}

// Printed p. 303 (Passion Week, spread 319), the book's one
// other (Syriac) label: it heads the congregation's response
// before the Gospel, Cong: hem oo-hem, printed twice around
// the Cantor's verse. Extraction kept the label and the two
// Cong: lines with nothing after them; the Arabic half has
// الشعب: هِمْ وهِمْ intact. No Syriac column or tune on this
// page in the original.
const HEM_SPREAD = 319;
function englishWithHem(lines: Line[]): Line[] | null {
  if (!lines.some((ln) => lineText(ln).trim() === "(Syriac)")) {
    return null;
  }
  let changed = false;
  const out = lines.map((ln) => {
    if (lineText(ln).trim() !== "Cong:") return ln;
    changed = true;
    return {
      ...ln,
      runs: [
        ...ln.runs,
        {
          t: "hem", red: false, bold: false, italic: true,
          size: 24, sp: true,
        },
        {
          t: "oo", red: false, bold: false, italic: true,
          size: 14, sp: true,
        },
        {
          t: "-hem", red: false, bold: false, italic: true,
          size: 24, sp: false,
        },
      ],
    } as Line;
  });
  return changed ? out : null;
}

function syriacLine(t: string, y: number, gap = 0): Line {
  return {
    runs: [{
      t, red: false, bold: false, italic: false, size: 25, syr: true,
    }],
    indent: 1.7, gap, y, noBlockStart: true,
  };
}
interface Reading { type: string; citation: string; lines: Line[] }
// The same passage in the old Jesuit Arabic translation
// (1876–1881, public domain), one entry per English reading,
// same order. `text` is the passage as printed, vocalized,
// verse numbers omitted as in the English readings.
interface ReadingAr { type: string; citation: string; text: string }
interface Settings {
  spread: number; dayIndex: number; split: number;
  zoom: number; textMode: boolean;
  // Separate text size per category: enlarging the Qorbono does not
  // enlarge the Readings and vice versa. The English-only and
  // Arabic-only Qurbono layouts keep their own sizes too.
  qorbonoFontScale: number; readingsFontScale: number;
  englishOnly: boolean; englishFontScale: number;
  arabicOnly: boolean; arabicFontScale: number;
  // Readings in one language at a time, never together:
  // English, or Arabic in the old Jesuit translation, each
  // with its own text size.
  readingsArabic: boolean; readingsArabicFontScale: number;
  // Section page within a service (see Pos.sub).
  section: number;
}

const SPREADS = spreadsJson as Spread[];
const TOC = tocJson as TocEntry[];
const DAYS = daysJson as DayIndex[];

// Calendar order for the two feasts the printed book groups the other
// way: the original Book of Offering lists the Finding of the Lord in
// the Temple (printed p. 87) before the Circumcision (p. 97), because
// Finding is the seasonal Sunday service and Circumcision the fixed
// January 1 service. In the 2026–2027 Maronite calendar Circumcision
// (Friday, January 1) falls before Finding (Sunday, January 3), so
// Contents lists Circumcision first in both categories. Display order
// only: entry identities, page targets and readings are unchanged, and
// the book pages themselves keep their printed order.
function swapped(order: number[], a: number, b: number): number[] {
  const next = [...order];
  const va = next[a];
  const vb = next[b];
  if (va !== undefined && vb !== undefined) {
    next[a] = vb;
    next[b] = va;
  }
  return next;
}
const TOC_DISPLAY_ORDER = swapped(TOC.map((_, i) => i), 15, 16);
const DAY_DISPLAY_ORDER = swapped(DAYS.map((_, i) => i), 63, 64);
const FIRST_RUBRIC = Math.max(0, SPREADS.findIndex((s) => s.rubric));

// The extraction left a replacement character where an apostrophe belongs
// in a few titles ("New Year's Day (with the replacement character)"), which renders as a question-mark
// icon. The data files are corrected; this guards every displayed title,
// heading and snippet as well. A real question mark is untouched.
// Same guard for the book's ornament: in the original PDF it is an embedded
// Wingdings glyph (private-use U+F058/U+F06E, a red Maltese-cross ornament),
// which phone fonts lack, so it rendered as a tofu square in the English
// half. The data files now carry ❖ (as the Arabic half always did); this
// keeps any stray private-use ornament, control character (U+001A, the
// letter ب in أَبْ/أَبُ) or soft hyphen from ever showing as a square again.
function fixApostrophes(text: string): string {
  return text
    .replace(/\uFFFD/g, "’")
    .replace(/[\uF058\uF06E]/g, "❖")
    .replace(/\u001A/g, "ب")
    .replace(/\u00AD/g, "");
}

// Arabic brackets and quotation marks. The extraction stores
// them in logical (reading) order —
// "(يقف أمام القرّاية، راسمًا إشارة الصليب):" and
// "«المجد لله في العلى … لبني البشر»". The reader's standing
// instruction (2026-12-26, after photographing that Christmas
// rubric three times): "Just put the opposite bracket for the
// Arabic column." So the glyph drawn is the opposite of the
// stored one — the opening bracket on the RIGHT is shaped
// ")" and the closing bracket on the LEFT is shaped "(";
// likewise the opening quote on the right is shaped "»" and
// the closing quote on the left is shaped "«". (An earlier
// version drew the stored glyph as-is, "(" on the right and
// ")" on the left; he rejected that facing every time.)
// The swap is done at render, inside Runs, and each swapped
// glyph sits in its own dir="ltr" isolate-override span:
// the span's shaping run is LTR, so Unicode bidi mirroring
// cannot flip it back, and the shape is the same in Chromium
// and on his iPhone. The stored text itself is untouched.
// One extraction shape is reversed, though:
// - Parentheses around digits: the Qadishat repeat marker is
//   stored ")3(" in all 74 services and rendered "(3(", and a few
//   citations store the closing bracket before its verse number
//   ("(لو 28/1 ، )42", "1( قور 18/1)"). A bracket hard against a
//   digit on the wrong side is put back on the logical side. A
//   parenthesis holding digits only ("(3)", the "(1)"–"(7)"
//   footnote markers) is isolated as one LTR token by Runs,
//   which is how the book prints it: "(3)" reading left to
//   right.
// Applied to Arabic runs only, in Runs; the English half and the
// readings have no guillemets and their brackets are logical.
function fixArabicBrackets(text: string): string {
  // Only the reversed extraction shapes above are repaired.
  // Brackets and guillemets otherwise stay exactly as stored,
  // in logical order; Runs isolates each one (see below).
  return text
    .replace(/\)(\d+)\(/g, "($1)")
    .replace(/\)(\d+)/g, "$1)")
    .replace(/(\d+)\(/g, "($1");
}

// Arabic words the PDF extraction split in two with a space,
// rejoined at render (stored text untouched, like the brackets
// below). The split falls after a letter that does not join to
// the next — أَ يُّها for أَيُّها (317 times), لأَ نَّكَ,
// الأَ بَدِيَّة, أَ نْتَ — or leaves a stray vowel mark standing
// alone as its own token (الله ُ, وَ َلا). A fragment is known
// by shape, not by a word list: a word cannot begin with a
// shadda or (in Arabic, as against the Syriac transliteration
// the book prints in Arabic letters — تِشْبُوحْتُو لْمُرْيُو,
// يا كْفِيفَانُ) a sukun, and a hamza standing after nothing
// but prefixes (أَ, لأَ, الأَ, بِالأَ, آ, الآ) is the first
// piece of a word, never a whole one — while a hamza that ends
// a real word (يبدأ, مَبْدَإِ, الْمَلْجَأُ) is left alone.
// Checked over all 19,700 Arabic runs: 458 runs rejoined, every
// joined pair a real word, the Syriac transliterations and
// اْﷲ untouched. Splits across runs already render joined
// (بر/تبة, ا/لّذ/ين carry no space flag), so this only repairs
// spaces inside a run.
const ARABIC_MARKS = "[\\u064B-\\u065F\\u0670]";
const HAMZA_FRAGMENT = new RegExp(
  "^(?:و|ف)?(?:ب|ل|ك)?(?:ال|لِ|لْ)?[أإآ][\\u064E\\u064F\\u0650]?$");
// The few splits shape alone cannot tell: والابتهاج and
// شهداؤنا (both fragments look like whole words), وَلا (the
// conjunction split from its word), and الإلٰه, whose second
// piece repeats the alef (الإ الٰه).
const SPLIT_JOIN_FORCE = new Set(["وا لابْتِهاج،", "وا لابْتِهاجِ", "شُهَدَاؤُ نَا", "وَ لا"]);
const SPLIT_JOIN_EXACT: Record<string, string> = { "الإ الٰه)": "الإلٰه)" };

function joinSplitArabicWords(text: string): string {
  if (!text.includes(" ")) return text;
  const out: string[] = [];
  for (const word of text.split(" ")) {
    const prev = out[out.length - 1];
    if (!prev || !word) { out.push(word); continue; }
    const pair = `${prev} ${word}`;
    const exact = SPLIT_JOIN_EXACT[pair];
    if (exact) { out[out.length - 1] = exact; continue; }
    // A vowel mark standing alone: it belongs to the word
    // before it if that word ends in a bare letter (الله ُ);
    // after a vowelled word or a final alef it is a stray
    // duplicate of a mark already printed (الْحَمْدَ ِ,
    // وا ِ لابْتِهَاجِ) and drops.
    if (new RegExp(`^${ARABIC_MARKS}+$`).test(word)) {
      if (/[\u0627-\u064A\uFDF2]$/.test(prev) && !prev.endsWith("ا")) {
        out[out.length - 1] = prev + word;
      }
      continue;
    }
    // A fragment beginning with its vowel mark (والأ َبْناءْ,
    // بِا ِلاتِّكَالِ, ا ِلاضْطِهَاد): join it on, keeping the
    // mark only where the hamza before it needs its vowel.
    // After a vowelled word the mark is stray and the word
    // stands on its own (لَكَ َونُسَبِّحُكَ).
    if (new RegExp(`^${ARABIC_MARKS}`).test(word)) {
      if (/[\u064E\u064F\u0650]$/.test(prev)) {
        out.push(word.replace(new RegExp(`^${ARABIC_MARKS}`), ""));
      } else if (/[أإ]$/.test(prev)) {
        out[out.length - 1] = prev + word;
      } else {
        out[out.length - 1] =
          prev + word.replace(new RegExp(`^${ARABIC_MARKS}`), "");
      }
      continue;
    }
    const head = word.match(
      new RegExp(`^([\\u0621-\\u064A])(${ARABIC_MARKS}*)`));
    const barePrev = prev.replace(/^[()«»]+/, "");
    const join = SPLIT_JOIN_FORCE.has(pair)
      // Shadda first: no word begins with one.
      || (!!head && head[2]?.includes("\u0651")
        && /[\u0621-\u064A]/.test(prev)
        && !/[،.:؛؟!()«»-]$/.test(prev))
      // Sukun first: a fragment, unless it is اْﷲ or the
      // Syriac transliteration, which the fragment shape of
      // the piece before it tells apart.
      || (!!head && head[2]?.includes("\u0652")
        && !word.startsWith("اْ")
        && (HAMZA_FRAGMENT.test(barePrev)
          || barePrev === "عَ" || barePrev === "أَلْعَ"
          || barePrev === "أَرِ" || barePrev === "وَانْزِ"))
      // A hamza fragment before an ordinary-looking piece
      // (الأَ بَد, آ يَةً), and the verb stems إِسْأَ / نَسْأَ.
      || (!!head && (HAMZA_FRAGMENT.test(barePrev)
        || /[سش]ْأَ$/.test(barePrev)));
    if (join) out[out.length - 1] = prev + word;
    else out.push(word);
  }
  return out.join(" ");
}

// Arabic run text with each bracket or guillemet drawn as
// its opposite glyph (see fixArabicBrackets): stored "("
// draws ")", stored ")" draws "(", stored "«" draws "»",
// stored "»" draws "«" — so in the RTL column the opening
// mark on the right is ")" / "»" and the closing mark on
// the left is "(" / "«". Each swapped glyph sits in its
// own LTR isolate span (dir="ltr" plus unicode-bidi:
// isolate-override): the span is a separate LTR shaping
// run, so bidi mirroring cannot flip the glyph back, in
// Chromium and on iPhone alike. A digit-only "(3)" stays
// one unswapped token so it reads left to right as a unit,
// "(3)", exactly as before.
const OPPOSITE_BRACKET: Record<string, string> = {
  "(": ")",
  ")": "(",
  "«": "»",
  "»": "«",
};

function arabicBracketNodes(text: string): ReactNode[] {
  return text
    .split(/(\(\d+\)|[()«»])/)
    .filter((part) => part !== "")
    .map((part, i) =>
      /^(\(\d+\)|[()«»])$/.test(part) ? (
        <span
          key={i}
          dir="ltr"
          style={{ direction: "ltr", unicodeBidi: "isolate-override" }}
        >
          {OPPOSITE_BRACKET[part] ?? part}
        </span>
      ) : (
        part
      ),
    );
}

// Which Book of Offering contents entry each Sunday's readings sit under
// (day index -> TOC index). Sundays with their own proper sit under that
// service; Sundays that share a generic proper (Epiphany, Resurrection
// weeks, Pentecost weeks, Cross weeks) sit under that season's Sunday
// service. A weekday sits under its own week's Sunday service, except
// where the book gives the day its own proper (see DAY_ANCHOR_TOC).
const SUNDAY_ANCHOR_TOC: Record<number, number> = {
  0: 6, 7: 6, // Consecration, Renewal
  14: 8, 21: 9, 28: 10, 35: 11, 42: 12, 49: 13, 63: 15, // Glorious Birth Sundays
  76: 20, 83: 20, 90: 20, 97: 20, 104: 20, // Sundays of Epiphany
  111: 23, 118: 24, 125: 25, // Commemorations
  132: 27, 139: 29, 146: 30, 153: 31, 160: 33, 167: 34, 174: 38, // Lent, Hosanna
  187: 43, 188: 43, // Resurrection Sunday, midnight and morning
  195: 50, 202: 50, 209: 50, 216: 50, 223: 50, 230: 50, // New Sunday onward
  237: 53, 244: 54, // Pentecost, Trinity
  251: 68, 258: 68, 265: 68, 272: 68, 279: 68, 286: 68, 293: 68, 300: 68,
  307: 68, 314: 68, 321: 68, 328: 68, 335: 68, 342: 68, 349: 68, 356: 68,
  370: 77, 377: 77, 384: 77, 391: 77, 398: 77, 405: 77, 412: 77, // after the Cross
};

// Days the book gives their own proper, overriding the week's Sunday.
const DAY_ANCHOR_TOC: Record<number, number> = {
  56: 14, 57: 14, 58: 14, 59: 14, 60: 14, 61: 14, // Birth and its days
  62: 14, // First Sunday after the Glorious Birth (Word Incarnate)
  64: 16, 65: 16, 66: 15, 67: 15, 68: 16, // Circumcision / Presentation days
  69: 18, 70: 18, 71: 19, 72: 19, 73: 19, 74: 19, 75: 19, // Epiphany and its days
  175: 40, 176: 40, 177: 40, // Monday-Wednesday of Passion Week
  178: 41, 179: 41, 180: 41, 181: 41, 182: 41, 183: 41, 184: 41, 185: 41, 186: 41,
  189: 44, 190: 45, 191: 46, 192: 47, 193: 48, 194: 49, // Resurrection weekdays
  227: 51, // Ascension Thursday
  363: 76, 364: 77, 365: 78, 366: 79, 367: 80, 368: 81, 369: 82, // Cross, Sept 14-20
};

function anchorTocForDay(dayIndex: number): number | undefined {
  const own = DAY_ANCHOR_TOC[dayIndex] ?? SUNDAY_ANCHOR_TOC[dayIndex];
  if (own !== undefined) return own;
  // Weeks after the Cross: the book's Monday-Saturday propers repeat weekly.
  if (dayIndex > 370) {
    const offset = (dayIndex - 370) % 7; // 0 Sunday ... 6 Saturday
    return offset === 0 ? 77 : 77 + offset;
  }
  // Otherwise the Sunday of the same week (the nearest Sunday at or before).
  let best: number | undefined;
  for (const key of Object.keys(SUNDAY_ANCHOR_TOC)) {
    const sunday = Number(key);
    if (sunday <= dayIndex) best = SUNDAY_ANCHOR_TOC[sunday];
  }
  return best;
}

// The rubric spread of the service a day's readings belong to, so tapping
// a day in the Readings list lands at that service's Epistle and Gospel
// point, with the Qorbono continuing after the Gospel.
function rubricSpreadForDay(dayIndex: number): number {
  const anchor = anchorTocForDay(dayIndex);
  const tocEntry = anchor === undefined ? undefined : TOC[anchor];
  if (!tocEntry) return FIRST_RUBRIC;
  const idx = SPREADS.findIndex((sp, i) => i >= tocEntry.spread && sp.rubric);
  return idx >= 0 ? idx : FIRST_RUBRIC;
}

// The first spread of the service a day's readings belong to — the
// beginning of that day's Qurbono, where the Today's feast offer
// opens (his direction, 2026-12-26: not at the readings). The
// day is set alongside, so its readings stand in their place at
// the service's Epistle and Gospel point as he reads through.
function serviceStartSpreadForDay(dayIndex: number): number {
  const anchor = anchorTocForDay(dayIndex);
  const tocEntry = anchor === undefined ? undefined : TOC[anchor];
  return tocEntry ? tocEntry.spread : FIRST_RUBRIC;
}

// ------------------------------------------------- today's liturgical day
// Which of the 419 lectionary days today is, so the app can offer
// today's feast and readings on opening instead of leaving him to
// find it in Contents. The calendar governs the day; the readings
// stay the lectionary's own, exactly as chosen by hand.
//
// The year is built from its anchors, following the Norms for the
// Liturgical Year: the Consecration of the Church on the first
// Sunday of November, used two weeks (Consecration, then Renewal)
// unless November 1 is a Monday or Tuesday, when Renewal is
// omitted; the six Announcement Sundays ending with the Genealogy
// on the Sunday before the Glorious Birth (December 25); the
// Sundays between the Birth and the Epiphany (January 6) — two of
// them the Word Incarnate then the Finding in the Temple, one of
// them the Finding alone, and January 1 always the Circumcision,
// even on a Sunday; the Sundays after Epiphany until the three
// Commemorations (Priests, Righteous and Just, Faithful Departed),
// which stand three, two and one weeks before Cana Sunday, the
// entrance into Great Lent seven Sundays before the Resurrection;
// the Resurrection Sundays to Pentecost and Trinity; the Sundays
// of Pentecost until the Exaltation of the Cross (September 14);
// and the Sundays after the Cross, Christ the King always the
// seventh and the last before the Consecration, the sixth omitted
// in a short year. Weeks the year has no room for (the later
// Epiphany and Pentecost Sundays, Renewal, the sixth Cross
// Sunday) simply do not occur that year. Weekdays take their
// week's Monday-to-Saturday readings, except the dated days the
// lectionary itself gives — December 26-30, January 1-12 and
// September 15-20 — which keep their date unless a Sunday falls
// on it, when the Sunday's readings are the day's. Feasts the
// lectionary has no proper for in this app (the Presentation on
// February 2, the Assumption, the saints) leave the seasonal
// weekday standing, as they do in the Contents list. December 31,
// which the lectionary does not date, keeps the Birth season's
// Sunday. Easter is the Gregorian computus the Maronite calendar
// follows. Checked date by date over 2020-2040 and against the
// 2026-2027 calendar: December 27, 2026 the Word Incarnate,
// January 3, 2027 the Finding, January 10 the First Sunday after
// Epiphany with the Second and later omitted, Ash Monday
// February 8, Hosanna March 21, the Resurrection March 28.
const DAY_MS = 86_400_000;
// A date as a whole number of days, so weekday and distance
// arithmetic never meets a time zone or daylight saving.
function dayNumber(year: number, month: number, day: number): number {
  return Math.round(Date.UTC(year, month - 1, day) / DAY_MS);
}
function weekdayOf(n: number): number {
  // 0 Sunday ... 6 Saturday (day 0, 1970-01-01, was a Thursday).
  return ((n + 4) % 7 + 7) % 7;
}
function sundayOnOrAfter(n: number): number {
  return n + ((7 - weekdayOf(n)) % 7);
}
function sundayStrictlyAfter(n: number): number {
  const s = sundayOnOrAfter(n);
  return s === n ? s + 7 : s;
}
function sundayStrictlyBefore(n: number): number {
  const s = n - weekdayOf(n);
  return s === n ? s - 7 : s;
}
function easterDayNumber(year: number): number {
  // Gregorian computus (Meeus).
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return dayNumber(year, month, day);
}

// The Sundays of one calendar year, as [day number, day index]
// pairs: the Epiphany-to-Cross Sundays of the year itself and the
// Consecration-to-Finding Sundays that open the next liturgical
// year in its November and December. A Sunday's weekdays are the
// six entries after it in the lectionary list, Monday first.
function sundaySegments(year: number): [number, number][] {
  const segs: [number, number][] = [];
  const easter = easterDayNumber(year);
  const priests = easter - 70;
  for (let s = sundayStrictlyAfter(dayNumber(year, 1, 6)), idx = 76;
    s < priests; s += 7, idx += 7) {
    segs.push([s, idx]);
  }
  const anchored: [number, number][] = [
    [-70, 111], [-63, 118], [-56, 125], // Commemorations
    [-49, 132], [-42, 139], [-35, 146], [-28, 153], [-21, 160],
    [-14, 167], [-7, 174], // Great Lent to Hosanna
    [0, 188], [7, 195], [14, 202], [21, 209], [28, 216],
    [35, 223], [42, 230], // Resurrection Sundays
    [49, 237], [56, 244], // Pentecost, Trinity
  ];
  for (const [off, idx] of anchored) segs.push([easter + off, idx]);
  const pentecost = easter + 49;
  for (let n = 3; n <= 18; n++) {
    const s = pentecost + 7 * (n - 1);
    if (s < dayNumber(year, 9, 14)) segs.push([s, 251 + 7 * (n - 3)]);
  }
  const consecration = sundayOnOrAfter(dayNumber(year, 11, 1));
  const king = consecration - 7;
  const crossSundays: number[] = [];
  for (let s = sundayStrictlyAfter(dayNumber(year, 9, 14));
    s <= king; s += 7) {
    crossSundays.push(s);
  }
  const crossIdx = crossSundays.length === 7
    ? [370, 377, 384, 391, 398, 405, 412]
    : [370, 377, 384, 391, 398, 412];
  crossSundays.forEach((s, i) => {
    const idx = crossIdx[i];
    if (idx !== undefined) segs.push([s, idx]);
  });
  segs.push([consecration, 0]);
  const nov1Weekday = weekdayOf(dayNumber(year, 11, 1));
  if (nov1Weekday !== 1 && nov1Weekday !== 2) {
    segs.push([consecration + 7, 7]); // Renewal of the Church
  }
  const genealogy = sundayStrictlyBefore(dayNumber(year, 12, 25));
  const announcement: [number, number][] = [
    [-35, 14], [-28, 21], [-21, 28], [-14, 35], [-7, 42], [0, 49],
  ];
  for (const [off, idx] of announcement) segs.push([genealogy + off, idx]);
  const between: number[] = [];
  for (let s = sundayStrictlyAfter(dayNumber(year, 12, 25));
    s < dayNumber(year + 1, 1, 6); s += 7) {
    if (s !== dayNumber(year + 1, 1, 1)) between.push(s);
  }
  if (between.length === 2) {
    const [first, second] = between;
    if (first !== undefined) segs.push([first, 62]);
    if (second !== undefined) segs.push([second, 63]);
  } else if (between.length === 1) {
    const only = between[0];
    if (only !== undefined) segs.push([only, 63]);
  }
  return segs.sort((a, b) => a[0] - b[0]);
}

// Dated days the lectionary gives their own readings, by
// "month-day". A Sunday falling on one of them (St. Stephen on
// the Word Incarnate Sunday, January 10 on the First Sunday
// after Epiphany, September 20 on the First Sunday after the
// Cross) takes the Sunday's readings instead — except the four
// feasts that are the day even on a Sunday.
const DATED_DAYS: Record<string, number> = {
  "12-25": 56, "12-26": 57, "12-27": 58, "12-28": 59,
  "12-29": 60, "12-30": 61,
  "1-1": 64, "1-2": 65, "1-3": 66, "1-4": 67, "1-5": 68,
  "1-6": 69, "1-7": 70, "1-8": 71, "1-9": 72, "1-10": 73,
  "1-11": 74, "1-12": 75,
  "9-14": 363, "9-15": 364, "9-16": 365, "9-17": 366,
  "9-18": 367, "9-19": 368, "9-20": 369,
};
const FEAST_SUNDAYS = new Set(["12-25", "1-1", "1-6", "9-14"]);

function liturgicalDayIndex(date: Date): number {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const n = dayNumber(year, month, day);
  const segs = [...sundaySegments(year - 1), ...sundaySegments(year)];
  const key = `${month}-${day}`;
  if (weekdayOf(n) === 0 && !FEAST_SUNDAYS.has(key)) {
    const sunday = segs.find(([s]) => s === n);
    if (sunday) return sunday[1];
  }
  const dated = DATED_DAYS[key];
  if (dated !== undefined) return dated;
  if (key === "12-31") {
    // Undated in the lectionary: the Birth season's Sunday
    // stands, or the Birth itself if no Sunday has come yet.
    const past = segs.filter(([s, idx]) =>
      (idx === 62 || idx === 63) && s <= n && n - s <= 7);
    return past[past.length - 1]?.[1] ?? 56;
  }
  const easter = easterDayNumber(year);
  if (n === easter - 2) return 180; // Great Friday
  if (n === easter - 1) return 183; // Great Saturday
  let best: [number, number] | undefined;
  for (const seg of segs) if (seg[0] <= n) best = seg;
  if (!best) return 0;
  return Math.min(best[1] + (n - best[0]), DAYS.length - 1);
}

// The book and readings text ships as separate hashed files,
// fetched only when a page needs them (and cached by the browser
// under their hashed names), instead of being inlined into the
// startup script: on LTE the app now opens on the shell plus the
// one English/Arabic chunk pair for the page being read, and the
// rest of the book follows as he turns pages, searches, or crosses
// into the readings. Content and paging are unchanged.
const arTextUrls = [
  arTextUrl0, arTextUrl1, arTextUrl2, arTextUrl3, arTextUrl4,
  arTextUrl5, arTextUrl6, arTextUrl7, arTextUrl8, arTextUrl9,
] as unknown as string[];
const enTextUrls = [
  enTextUrl0, enTextUrl1, enTextUrl2, enTextUrl3, enTextUrl4,
  enTextUrl5, enTextUrl6, enTextUrl7, enTextUrl8, enTextUrl9,
] as unknown as string[];
const readingUrls = [
  readingUrl0, readingUrl1, readingUrl2, readingUrl3,
  readingUrl4, readingUrl5, readingUrl6,
] as unknown as string[];
const readingArUrls = [
  readingArUrl0, readingArUrl1, readingArUrl2, readingArUrl3,
  readingArUrl4, readingArUrl5, readingArUrl6,
] as unknown as string[];
const arTextCache = new Map<number, Record<string, Line[]>>();
const enTextCache = new Map<number, Record<string, Line[]>>();
const readingCache = new Map<number, Record<string, Reading[]>>();
const readingArCache = new Map<number, Record<string, ReadingAr[]>>();
// One fetch per chunk however many pages ask at once (the page,
// its neighbours under the curl, a search); a failed fetch is
// forgotten so the next ask retries instead of staying blank.
const chunkInflight = new Map<string, Promise<unknown>>();

async function loadChunk<T>(
  cache: Map<number, T>, urls: string[], chunk: number,
): Promise<T | null> {
  const hit = cache.get(chunk);
  if (hit) return hit;
  const url = urls[chunk];
  if (!url) return null;
  let pending = chunkInflight.get(url) as Promise<T> | undefined;
  if (!pending) {
    pending = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`chunk ${r.status}`);
      return r.json() as Promise<T>;
    });
    chunkInflight.set(url, pending);
    pending.catch(() => chunkInflight.delete(url));
  }
  const data = await pending;
  cache.set(chunk, data);
  return data;
}
async function loadArTextChunk(chunk: number): Promise<Record<string, Line[]>> {
  return (await loadChunk(arTextCache, arTextUrls, chunk)) ?? {};
}
async function loadEnTextChunk(chunk: number): Promise<Record<string, Line[]>> {
  return (await loadChunk(enTextCache, enTextUrls, chunk)) ?? {};
}
async function loadReadingChunk(
  chunk: number,
): Promise<Record<string, Reading[]>> {
  return (await loadChunk(readingCache, readingUrls, chunk)) ?? {};
}
async function loadReadings(dayIndex: number): Promise<Reading[]> {
  const data = await loadReadingChunk(Math.floor(dayIndex / 60));
  return data[String(dayIndex)] ?? [];
}
async function loadReadingsAr(dayIndex: number): Promise<ReadingAr[]> {
  const data = await loadChunk(
    readingArCache, readingArUrls, Math.floor(dayIndex / 60));
  return data?.[String(dayIndex)] ?? [];
}

function lineText(line: Line): string {
  return line.runs.map((r) => r.t).join(" ");
}

// ---------------------------------------------------------------------- app
export function App() {
  const settingsQuery = useQuery({
    queryKey: ["settings"],
    queryFn: () => api.getSettings({}),
    // The saved place is read once, at open; from then on this
    // device owns it. Refetching on focus/reconnect re-rendered
    // the whole reader for a value it deliberately ignores.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  if (settingsQuery.isPending) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden bg-white px-6 text-center">
        <p className="text-2xl font-semibold text-[var(--accent)]">Book of Offering</p>
        <p className="mt-2 text-base text-[var(--dim)]">Opening the Qurbono…</p>
      </div>
    );
  }
  if (settingsQuery.isError) {
    // Never open on the defaults when the saved place could not
    // be read: the first save would overwrite it with them.
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden bg-white px-6 text-center">
        <p className="text-2xl font-semibold text-[var(--accent)]">Book of Offering</p>
        <p className="mt-2 text-base text-[var(--dim)]">
          Your saved place could not be loaded.
        </p>
        <button
          type="button"
          onClick={() => void settingsQuery.refetch()}
          className="mt-4 rounded-full bg-[var(--accent)] px-5 py-2 text-base font-semibold text-white active:bg-[var(--accent-dark)]"
        >
          Try again
        </button>
      </div>
    );
  }
  const initial: Settings = settingsQuery.data?.settings ?? {
    spread: 12, dayIndex: 0, split: 0.5, zoom: 1, qorbonoFontScale: 1, readingsFontScale: 1, englishOnly: false, englishFontScale: 1, arabicOnly: false, arabicFontScale: 1, readingsArabic: false, readingsArabicFontScale: 1, section: 0, textMode: false,
  };
  return <Reader initial={initial} />;
}

type Drawer = "toc" | "search" | null;

// One screen: a Qorbono spread (Arabic top half, English bottom
// half, scrolling in sync), or one part of the day's readings
// inserted at the Epistle/Gospel point (scrolling down the text).
interface Pos {
  spread: number;
  mode: "spread" | "reading";
  part: 0 | 1;
  // In a service, which section page is showing (0 Entrance
  // Hymn … 5 Epistle and Gospel, 6 Homily), with spread the
  // section's anchor spread (see sectionAnchor). 0 elsewhere,
  // readings included (their spread is the service's Epistle
  // anchor, so paging returns to that service).
  sub: number;
}

// ------------------------------------------------------- section pages
// A service's six sections and its Homily page, each one page
// scrolled within, in all three layouts. A section page is a
// list of
// slices into the printed spreads — [spread, English fromLine,
// toLine) — running heads dropped, the first page's footnote
// carried at the Entrance section's end. Outside the services
// every printed spread is its own page, as before. The paging
// sequence is book order with the readings crossed into after
// the Epistle and Gospel section and the Homily page after
// them: … Psalm, Epistle and Gospel, Readings (Epistle part,
// Gospel part), Homily, next page of the book …
function serviceContaining(spread: number): ServiceSections | null {
  return SERVICES.find(
    (svc) => spread >= svc.start && spread <= svc.homilySpread) ?? null;
}

function sectionAnchor(svc: ServiceSections, sub: number): number {
  return [
    svc.start, svc.opening, svc.forgiveness, svc.qadishatSpread,
    svc.psalm, svc.epistle, svc.homilySpread,
  ][sub] ?? svc.start;
}

function sectionSlices(
  svc: ServiceSections, sub: number,
): [number, number, number][] {
  const whole = (from: number, to: number): [number, number, number][] =>
    Array.from({ length: Math.max(0, to - from + 1) },
      (_, i) => [from + i, 1, 9999] as [number, number, number]);
  switch (sub) {
    case 0: {
      const rest = whole(svc.start + 1, svc.opening - 1);
      return svc.footnoteFrom !== null
        ? [[svc.start, 1, svc.footnoteFrom], ...rest,
          [svc.start, svc.footnoteFrom, 9999]]
        : [[svc.start, 1, 9999], ...rest];
    }
    case 1: return whole(svc.opening, svc.opening);
    case 2: return [
      ...whole(svc.forgiveness, svc.qadishatSpread - 1),
      ...(svc.qadishatLine > 1
        ? [[svc.qadishatSpread, 1, svc.qadishatLine] as
          [number, number, number]]
        : []),
    ];
    case 3: return [[svc.qadishatSpread, svc.qadishatLine, 9999]];
    case 4: return whole(svc.psalm, svc.psalm);
    case 5: return [
      [svc.epistle, 1, 9999],
      [svc.homilySpread, 1, svc.homilyLine],
    ];
    default: return [[svc.homilySpread, svc.homilyLine, 9999]];
  }
}

// The service and section a page position is, or null outside
// the services. Canonical positions carry the section's anchor
// spread, which identifies the pair.
function pageSection(
  p: Pos,
): { svc: ServiceSections; sub: number } | null {
  if (p.mode !== "spread") return null;
  const svc = serviceContaining(p.spread);
  if (!svc || sectionAnchor(svc, p.sub) !== p.spread) return null;
  return { svc, sub: p.sub };
}

function pageSlices(p: Pos): [number, number, number][] | null {
  const found = pageSection(p);
  return found ? sectionSlices(found.svc, found.sub) : null;
}

// The page a printed spread (and optionally an English line on
// it, from search) belongs to: its section page inside a
// service, itself outside. A bare spread jump to a boundary
// page lands on the section that page chiefly carries — the
// Qadishat on its page, the Gospel conclusion on the Homily
// page — while a searched line lands in its own section.
function posForSpreadLine(spread: number, line: number | null): Pos {
  const svc = serviceContaining(spread);
  if (!svc) return { spread, mode: "spread", part: 0, sub: 0 };
  let sub: number;
  if (spread < svc.opening) sub = 0;
  else if (spread < svc.forgiveness) sub = 1;
  else if (spread < svc.qadishatSpread) sub = 2;
  else if (spread === svc.qadishatSpread) {
    sub = line !== null && line < svc.qadishatLine ? 2 : 3;
  } else if (spread === svc.psalm) sub = 4;
  else if (spread === svc.epistle) sub = 5;
  else sub = line !== null && line >= svc.homilyLine ? 6 : 5;
  return {
    spread: sectionAnchor(svc, sub), mode: "spread", part: 0, sub,
  };
}

// Every Qurbono page in book order (readings are crossed into
// and out of separately, since the Gospel part depends on the
// chosen day).
const PAGE_SEQUENCE: Pos[] = [];
for (let i = 0; i < SPREADS.length; i++) {
  const svc = SERVICES.find((s) => s.start === i);
  if (svc) {
    for (let sub = 0; sub <= 6; sub++) {
      PAGE_SEQUENCE.push({
        spread: sectionAnchor(svc, sub), mode: "spread", part: 0, sub,
      });
    }
    i = svc.homilySpread;
  } else {
    PAGE_SEQUENCE.push({ spread: i, mode: "spread", part: 0, sub: 0 });
  }
}
const PAGE_INDEX = new Map(
  PAGE_SEQUENCE.map((p, i) => [`${p.spread}:${p.sub}`, i]));

function sequenceNeighbor(p: Pos, dir: 1 | -1): Pos | null {
  const at = PAGE_INDEX.get(`${p.spread}:${p.sub}`);
  if (at === undefined) return null;
  return PAGE_SEQUENCE[at + dir] ?? null;
}

function nextPagePos(p: Pos, hasGospel: boolean): Pos | null {
  if (p.mode === "reading") {
    if (p.part === 0 && hasGospel) return { ...p, part: 1, sub: 0 };
    // Return after the readings to the Homily page of the
    // service whose Epistle anchor the readings carry.
    const svc = SERVICES.find((s) => s.epistle === p.spread);
    if (svc) {
      return {
        spread: svc.homilySpread, mode: "spread", part: 0, sub: 6,
      };
    }
    return sequenceNeighbor(
      { spread: p.spread, mode: "spread", part: 0, sub: 5 }, 1);
  }
  // Swipe left at the Epistle and Gospel section crosses into
  // the Readings category, in every layout.
  if (p.sub === 5 && pageSection(p)) {
    return { spread: p.spread, mode: "reading", part: 0, sub: 0 };
  }
  return sequenceNeighbor(p, 1);
}

function prevPagePos(p: Pos, hasGospel: boolean): Pos | null {
  if (p.mode === "reading") {
    if (p.part === 1) return { ...p, part: 0, sub: 0 };
    // Swipe right from the readings returns to the Epistle and
    // Gospel section.
    const svc = SERVICES.find((s) => s.epistle === p.spread);
    return svc
      ? { spread: p.spread, mode: "spread", part: 0, sub: 5 }
      : { spread: p.spread, mode: "spread", part: 0, sub: 0 };
  }
  if (p.sub === 6 && pageSection(p)) {
    const svc = serviceContaining(p.spread)!;
    return {
      spread: svc.epistle, mode: "reading",
      part: hasGospel ? 1 : 0, sub: 0,
    };
  }
  return sequenceNeighbor(p, -1);
}

// One corresponding content unit of a spread: the Arabic lines and the
// English lines that translate them (either side may be empty, e.g.
// the English running head). h is the slot height the unit occupies
// in BOTH halves — the taller side's height, white space under the
// shorter — so corresponding text stays aligned while the halves
// scroll together.
interface AlignedUnit {
  ar: number[]; en: number[]; h: number;
  // Measured height of each line in the unit, in ar/en order, so
  // a unit cut by a section boundary can be re-slotted at the
  // height of the part shown.
  arLineH: number[]; enLineH: number[];
}
interface RawUnit {
  ar: number[]; en: number[];
}

interface DragState {
  id: number; startX: number; startY: number;
  baseDx: number; baseDy: number;
  // Height the page was grabbed at, relative to the page body:
  // the fold tilts around it as the finger moves vertically.
  grabY: number;
  lastX: number; active: boolean;
  // Activation travel subtracted before the leaf moves, so the
  // leaf (and its shadow) starts from flat instead of jumping
  // the travel the finger needed to prove the swipe horizontal.
  // Zero when grabbing a settling leaf, which is already moving.
  threshold: number;
  // Recent finger positions for the release velocity: only the
  // last ~110ms count, so pausing mid-drag then letting go
  // settles back instead of flicking on stale speed. Every
  // coalesced point is kept, with the hardware's timestamp.
  samples: { x: number; y: number; t: number }[];
  // The drag loop's spring state. Pointer moves only record
  // the freshest finger point; a requestAnimationFrame loop
  // springs the leaf after it — q is signed progress
  // (positive turning to the next page, negative to the
  // previous, so reversing through flat flips direction with
  // no seam), tilt and pivot lag a little behind the hand,
  // and flex is the paper bend from the leaf's own speed.
  // Writing in the move event itself put the leaf's paint at
  // whatever phase the touch hardware reported at, which
  // juddered against the display refresh; the loop writes
  // once per frame, in step with it, like the compositor
  // does for scrolling, and predicts the finger a frame
  // ahead so the spring's small lag never reads as trailing.
  latestX: number; latestY: number;
  // Vertical travel low-passed for the tilt and pivot (see the
  // drag loop): the raw finger Y, and still more a velocity
  // prediction of it, jitter frame to frame, and the crease
  // and its shadow swept back and forth over the letters with
  // that jitter. The smoothed value is what applyProgress
  // records as state.dy, so grabbing a settling leaf and the
  // settle's decaying dy continue from the same number.
  dySmooth: number;
  // The touch began while words were already selected (the
  // highlight left behind by Look Up / Translate / Copy) but
  // not on a selection handle, so it may still become a page
  // turn: proving itself a horizontal swipe clears the
  // highlight and turns, a tap away from the words dismisses
  // the highlight, and only a new selection made during this
  // touch (a long press elsewhere, its text differing from
  // selectionText) hands the gesture back to the selection.
  fromSelection?: boolean;
  selectionText?: string;
  startedOnSelection?: boolean;
  // Gesture axis lock, decided by the first clear movement:
  // vertical first means scrolling (or selection extension)
  // and this touch can never turn the page, however it ends;
  // horizontal first means a page turn, and later vertical
  // travel only tilts the crease. Without the lock, a scroll
  // down with a little horizontal drift lifted the leaf and
  // the release turned the page by itself.
  axis: "none" | "horizontal" | "vertical";
  // performance.now() at pointer-down, to tell a swipe that
  // began with a highlight live (Translate dismissal) from a
  // long press that created a selection during this touch.
  downAt: number;
  // performance.now() of the last pointer move (or down): the
  // drag loop parks itself once the finger has been still and
  // the springs have settled, and a drag whose pointer-up was
  // lost is recognised as stale by its age.
  lastMoveAt: number;
  q: number; qVel: number;
  tilt: number; tiltVel: number;
  pivot: number; pivotVel: number; flex: number;
  loopOn: boolean; lastFrame: number;
}

interface Anim {
  dir: 1 | -1;
  target: Pos;
  kind: "curl" | "slide";
  settling: boolean;
  rubber: boolean;
  // Set once the settle decides: a committing leaf already
  // shows the target page, so the section label follows the
  // target instead of lagging on the page being left.
  commit?: boolean;
  // The leaf has landed and the stack is held, frozen at its
  // final geometry, for two frames while the landed page mounts
  // and paints beneath it (see settle's finish).
  finishing?: boolean;
}

// Snap a moving offset to the physical pixel grid. A transform or
// fold edge left at a fractional CSS pixel makes the text under it
// re-raster at a shifting subpixel offset — the grey shimmer that
// reads as roughness while scrolling or turning. On a retina phone
// the grid step is a third of a CSS pixel, far below what a finger
// can feel, so the motion stays continuous and the glyphs stay crisp.
function snapPx(value: number): number {
  const dpr = window.devicePixelRatio || 1;
  return Math.round(value * dpr) / dpr;
}

// Page-turn geometry. Progress (0..1), fold tilt and pivot height
// are driven imperatively during a drag or settle, so the leaf
// tracks the finger frame-by-frame without re-rendering the page
// text.
//
// The fold follows the finger in both axes, after the
// perpendicular-bisector fold of grabfold (the crease is the
// bisector of the grabbed point and the hand's present position,
// so it tilts as the hand moves up or down) and the portrait
// peel of StPageFlip / its gul-labs flipbook fork (either
// direction peels the current leaf away over the page beneath).
// Borrowed as geometry and physics only: wholesale, those
// libraries own the page stack and would break this reader's
// synchronized scrolling, selectable text and block alignment.
// Here the grabbed point is the free edge at the finger's height
// (a swipe may start anywhere), the fold sweeps horizontally
// with the finger's travel as before, and the bisector's tilt is
// damped and capped (see dragTilt) so a straight swipe is still
// exactly the plain perpendicular turn and only a hand that
// actually moves vertically tilts the crease, around the grab
// height, straightening again as the leaf lands square.
//
// Every layer that moves does so by transform alone (see
// TurnStack), written directly to that layer's own style: driving
// the turn through CSS variables on the stack invalidated style
// across the whole subtree — three full pages of text — on every
// frame, which is what made the turn drop frames. A tilted fold
// needs no clip-path either: a clip window sheared by skewX has
// a tilted edge, its counter-sheared inner box keeps the page
// inside in screen coordinates, and the back of the leaf is the
// page reflected across the tilted fold line. A frame of the
// turn is a dozen matrix and opacity writes, compositor work
// only, never a repaint or a style recalc of the page text.

// How far a clip window extends past the page on each side, so
// its sheared far edge never intrudes into the screen at the top
// or bottom corner (the shear shifts it by at most
// tan(2 * max tilt) * half the page height in ordinary use,
// and the tilt envelope is near zero exactly when the fold is
// near an edge).
const CLIP_PAD = 300;

interface TurnGeom {
  dx: number; fold: number; free: number; shade: number;
  // Fold tilt from vertical, radians; pivotY is the height the
  // fold line passes through (the grab height, drifted by the
  // finger's vertical travel). freePivotY is where the free
  // edge — the original edge reflected across the fold, tilted
  // twice as far — crosses its own pivot point. mirrorFold is
  // the line the leaf's back text reflects across: halfway
  // between the lagged fold and the finger's fold when the
  // paper is bending (flex), so the faint text sits centred
  // in the flap band instead of crowding either edge.
  tilt: number; pivotY: number; freePivotY: number;
  mirrorFold: number;
}

function turnGeometry(
  dir: 1 | -1, progress: number, width: number,
  tilt = 0, pivotY = 0, flex = 0,
): TurnGeom {
  // Progress may overshoot a hair past either end while the
  // settle spring lands (flexible paper, not a hard stop); the
  // formulas below all read correctly a few percent outside
  // 0..1, so only the bend envelope is clamped.
  const p = Math.min(1.08, Math.max(-0.08, progress));
  const lift = Math.sin(Math.PI * Math.min(1, Math.max(0, p)));
  // Paper bend: the free edge is where the finger (or the
  // spring's momentum) has pulled it, at progress p, but the
  // fold lags behind by `flex` while the leaf is moving —
  // positive flex widening the flap band as the sheet bulges
  // through the turn, negative narrowing it as the hand
  // reverses. The bend vanishes flat at either end, however
  // fast the leaf arrives.
  const bend = flex * Math.sqrt(Math.max(0, lift));
  const foldP = p - bend;
  const foldAt = (q: number) =>
    snapPx(dir === 1 ? width * (1 - q) : width * q);
  const fold = foldAt(foldP);
  const fingerFold = foldAt(p);
  const edge0 = dir === 1 ? width : 0;
  // One quantised geometry for every layer of the frame: the
  // pivot snapped to the physical pixel grid like the fold,
  // and the tilt snapped to 1/4096 rad, so the fold line's
  // ends move in steps of about a physical pixel and no
  // layer's transform changes at all while the springs creep
  // inside a step. Left continuous, the tilt and pivot fed
  // each shade strip and clip window a slightly different
  // fractional shear every frame; the strips' edges stepped
  // at irregular intervals against text that was not moving,
  // which read as the letters jumping around in the shadow
  // while dragging up and down mid-turn. Every role in
  // turnLayerStyle derives from these same snapped values,
  // so text, clip and shadow stay in lockstep.
  const tiltQ = Math.round(tilt * 4096) / 4096;
  const pivotQ = snapPx(pivotY);
  // Reflect the grabbed edge point (edge0, pivotQ) across the
  // fold line through (fingerFold, pivotQ) tilted `tiltQ`
  // from vertical: the free edge's pivot. At zero tilt and no
  // bend this is the old mirrored edge, 2 * fold - edge0.
  const free = fingerFold
    - (edge0 - fingerFold) * Math.cos(2 * tiltQ);
  const freePivotY = snapPx(pivotQ
    + (edge0 - fingerFold) * Math.sin(2 * tiltQ));
  return {
    dx: snapPx(dir === 1 ? -p * width : p * width),
    fold,
    free: snapPx(free),
    // Shadow strength follows the leaf's lift: nothing while the
    // leaf lies flat at either end, full mid-turn. Squared, so it
    // also *arrives* and *leaves* gently — a plain sine grows at
    // full speed from the first frame, which read as the shadow
    // snapping on even though it started from zero. A bending
    // sheet throws a deeper shadow, so speed deepens it a
    // little beyond the lift alone.
    shade: Math.min(1,
      lift * lift * (1 + Math.min(0.55, Math.abs(bend) * 7))),
    tilt: tiltQ, pivotY: pivotQ, freePivotY,
    mirrorFold: foldAt(p - bend / 2),
  };
}

// Fold tilt from the finger's vertical travel. The bisector of
// the grabbed edge point and the hand tilts by
// atan2(vertical travel, horizontal travel); taken raw that
// swings wildly early in a drag, when both travels are small,
// and reads as the diagonal wedge this reader rejected. So the
// denominator carries some damping and the tilt is capped —
// but loosely, as in the iOS page-curl video the reader
// pointed to: about 17 degrees, reached with roughly a third
// of a page width of damping, so an ordinary diagonal pull
// visibly flexes the crease instead of barely stirring it. A
// lift envelope (zero flat at either end, full mid-turn)
// straightens the leaf as it lands however the hand is still
// moving, and the tilt itself is spring-followed in the drag
// loop, lagging a little like paper but never overshooting:
// an underdamped crease oscillated around its target when the
// hand reversed up/down, and the shadow jumped over the
// letters with each swing. A
// straight horizontal swipe has no vertical travel and no
// tilt at all.
function dragTilt(
  dir: 1 | -1, dy: number, travel: number,
  progress: number, width: number,
): number {
  const p = Math.min(1, Math.max(0, progress));
  const envelope = Math.pow(Math.sin(Math.PI * p), 0.5);
  const raw = Math.atan2(dir * dy, travel + 0.38 * width);
  const capped = Math.min(0.30, Math.max(-0.30, raw));
  return capped * envelope;
}

// Release velocity by least-squares slope over the recent finger
// samples (px/ms, both axes). Averaging first-to-last let one
// jittered or coalesced point swing the flick decision; the
// regression over every coalesced point the hardware reported
// is the hand's actual speed, and it is what the settle leaves
// the finger with.
function sampleVelocity(
  samples: { x: number; y: number; t: number }[],
): { vx: number; vy: number } {
  const n = samples.length;
  if (n < 2) return { vx: 0, vy: 0 };
  let mt = 0, mx = 0, my = 0;
  for (const s of samples) { mt += s.t; mx += s.x; my += s.y; }
  mt /= n; mx /= n; my /= n;
  let den = 0, numX = 0, numY = 0;
  for (const s of samples) {
    const dt = s.t - mt;
    den += dt * dt;
    numX += dt * (s.x - mx);
    numY += dt * (s.y - my);
  }
  if (den < 1) return { vx: 0, vy: 0 };
  return { vx: numX / den, vy: numY / den };
}

// The transform (and, for shading, opacity) of one named turn
// layer at a given geometry. TurnStack renders each layer with
// these values for its first paint; applyProgress then writes the
// same values straight to the layer elements, by data-turn role,
// every frame of the drag or settle.
function turnLayerStyle(
  role: string, dir: 1 | -1, g: TurnGeom, width: number,
): { transform?: string; opacity?: string } {
  const next = dir === 1;
  const r4 = (v: number) => Math.round(v * 10000) / 10000;
  const mat = (
    a: number, b: number, c: number, d: number,
    tx: number, ty: number,
  ) => `matrix(${r4(a)}, ${r4(b)}, ${r4(c)}, ${r4(d)}, `
    + `${snapPx(tx)}, ${snapPx(ty)})`;
  const tx = (x: number) => `translate3d(${snapPx(x)}px, 0, 0)`;
  // Shear about a pivot height: a vertical edge at x = edge
  // becomes the tilted line x = edge + k * (y - pivotY), k the
  // tangent of the tilt. Clip windows and shade strips alike
  // ride their fold/free line this way; top and bottom edges
  // stay horizontal, so nothing uncovers at the corners.
  // Round the shear once and negate the rounded value for
  // the inverse: rounding k and -k separately can disagree
  // at a .5 tie (Math.round is not odd), and deriving the
  // inner translation from the unrounded k let the clip
  // window and its counter-sheared page sit a physical
  // pixel apart — text stepping against its own shadow.
  // Outer and inner now compose to identity exactly.
  const shear = (edge: number, k: number, pivotY: number) =>
    mat(1, 0, r4(k), 1, edge - r4(k) * pivotY, 0);
  const kFold = Math.tan(g.tilt);
  const kFree = Math.tan(2 * g.tilt);
  // Clip window at a tilted edge: "right" keeps the page on the
  // left of the line (the outer box's right border lies on it),
  // "left" keeps the right. The box extends CLIP_PAD past the
  // page each side; the inner box counter-shears by the exact
  // inverse, so the page inside stays in screen coordinates and
  // the two transforms compose to identity.
  const clipOuter = (edge: number, side: "left" | "right",
    k: number, pivotY: number) => shear(
    side === "right" ? edge - width - CLIP_PAD : edge + CLIP_PAD,
    k, pivotY);
  const clipInner = (edge: number, side: "left" | "right",
    k: number, pivotY: number) => {
    const kr = r4(k);
    const outerTx = snapPx((side === "right"
      ? edge - width - CLIP_PAD : edge + CLIP_PAD) - kr * pivotY);
    return mat(1, 0, -kr, 1, -outerTx, 0);
  };
  const foldSide = next ? "right" : "left";
  const freeSide = next ? "left" : "right";
  switch (role) {
    case "leaf": return { transform: tx(g.dx) };
    case "leafShade": return { opacity: g.shade.toFixed(3) };
    case "underShade":
      return {
        transform: shear(next ? g.fold : g.fold - 180, kFold, g.pivotY),
        opacity: g.shade.toFixed(3),
      };
    case "frontOuter":
    case "flapOuter":
      return { transform: clipOuter(g.fold, foldSide, kFold, g.pivotY) };
    case "frontInner":
    case "flapInner":
      return { transform: clipInner(g.fold, foldSide, kFold, g.pivotY) };
    case "frontShade":
      return {
        transform: shear(next ? g.fold - 180 : g.fold, kFold, g.pivotY),
        opacity: g.shade.toFixed(3),
      };
    case "flap2Outer":
      return {
        transform: clipOuter(g.free, freeSide, kFree, g.freePivotY),
      };
    case "flap2Inner":
      return {
        transform: clipInner(g.free, freeSide, kFree, g.freePivotY),
      };
    case "mirror": {
      // Reflection across the tilted fold line through
      // (mirrorFold, pivotY): the back of the leaf, its faint
      // text travelling with it. Zero tilt is the old
      // translateX(2 * fold) scaleX(-1).
      const a = -Math.cos(2 * g.tilt);
      const b = Math.sin(2 * g.tilt);
      const mf = g.mirrorFold;
      return {
        transform: mat(a, b, b, -a,
          mf - (a * mf + b * g.pivotY),
          g.pivotY - (b * mf - a * g.pivotY)),
      };
    }
    case "flapFoldShade":
      return {
        transform: shear(next ? g.fold - 150 : g.fold, kFold, g.pivotY),
        opacity: g.shade.toFixed(3),
      };
    case "flapFreeShade":
      return {
        transform: shear(
          next ? g.free : g.free - 150, kFree, g.freePivotY),
        opacity: g.shade.toFixed(3),
      };
    case "freeEdgeShade":
      return {
        transform: shear(g.free - 36, kFree, g.freePivotY),
        opacity: g.shade.toFixed(3),
      };
    case "foldShade":
      return {
        transform: shear(g.fold - 20, kFold, g.pivotY),
        opacity: g.shade.toFixed(3),
      };
    default: return {};
  }
}

// Breathing room under each aligned unit, inside its slot.
const UNIT_GAP = 12;

// ------------------------------------------------------ aligned halves
// The printed book aligns the facing Arabic and English pages block
// by block: a dialogue turn, rubric or heading starts at (nearly) the
// same height on both pages. Those shared top edges are the
// correspondence. Block starts are detected in each half (speaker
// label, heading, rubric paragraph, paragraph gap, or a vertical jump
// in the printed line positions), the two candidate sequences are
// matched in order by printed height, and the spread is cut into
// units at the matched boundaries. An unmatched start still cuts the
// other half at the corresponding printed height, so no unit ever
// contains text from two different turns on one side only. The
// correspondence is the block, never the line: inside a block the
// printed line counts differ (Presentation p.138, hymn verse 1 is
// 8 Arabic lines against 11 English sense-lines in the original
// PDF), so lines flow naturally from the block's aligned top and
// the shorter side's white space sits under it. Subdividing blocks
// line by line was tried 2026-12-25 and made alignment worse; the
// user asked for this block behaviour back.
type BlockKind = "speaker" | "rubric" | "other";
interface BlockStart { index: number; y: number; kind: BlockKind }

function lineY(line: Line, arabic: boolean): number {
  return (arabic ? line.y : line.bbox?.[1]) ?? 0;
}

function blockStarts(lines: Line[], arabic: boolean): BlockStart[] {
  const out: BlockStart[] = [];
  const allRed = (l: Line) => l.runs.length > 0 && l.runs.every((r) => r.red);
  const rubricSmall = (l: Line) =>
    allRed(l) && Math.max(...l.runs.map((r) => r.size)) <= 20;
  const isSpeaker = (l: Line | undefined): boolean => {
    const first = l?.runs[0];
    return Boolean(first?.red && first.bold && first.size >= 21);
  };
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.noBlockStart) continue;
    const prev = lines[i - 1]!;
    const jump = lineY(line, arabic) - lineY(prev, arabic);
    let kind: BlockKind | null = null;
    if (isSpeaker(line)) kind = "speaker";
    // A small rubric immediately before a speaker turn belongs to
    // that turn's unit (the English "(blessing the congregation)"
    // rubric, whose Arabic counterpart stands inside the speaker
    // line): cutting there shifted every following turn by one,
    // the Christmas p. 86 fault, wherever it occurs.
    else if (rubricSmall(line) && !allRed(prev)
      && !isSpeaker(lines[i + 1])) kind = "rubric";
    // A centred line is a block start only when it is a heading
    // (red, or display size): centred hymn refrain lines are the
    // tail of their verse, and cutting there split verses
    // against empty slots in the other half (Christmas pp. 76–77,
    // and every hymn page like it).
    else if (line.gap === 1
      || (line.align === "center" && (allRed(line)
        || Math.max(...line.runs.map((r) => r.size), 0) >= 27))
      || jump > (arabic ? 0.055 : 0.04)) kind = "other";
    if (kind) out.push({ index: i, y: lineY(line, arabic), kind });
  }
  return out;
}

// Christmas Mass (Glorious Birth, printed pp. 76–86) unit
// boundaries for its hymn, Opening Prayers and Prayer of
// Forgiveness pages, mapped by correspondence against the
// original pages at the user's direction (2026-12-26: "fix the
// alignment between both columns for the Christmas", then the
// same for the rest of the app). The service's other pages —
// entrance dialogue, Qadishat, Psalm of the Readings, Epistle/
// Gospel rubrics, Gospel dialogue — are the template every
// service repeats, so structuralUnits below maps those by their
// anchor lines on all 74 services, Christmas included, with the
// same boundaries first mapped here. Each pair is the [Arabic,
// English] line index a corresponding unit starts at, in
// linesFor order (calligraphic title included; English index 0
// is the running head, never shown). A boundary at the line
// count opens a unit with that half empty (the p. 76 footnote
// has no Arabic counterpart). If the data ever stops matching
// these lengths the generic matcher takes over.
const CHRISTMAS_UNIT_BOUNDS: Record<number, [number, number][]> = {
  // p. 76: title, celebrated note, Entrance Hymn/STAND, الشعب/hymn
  // title, verse 1, verse 2, English footnote alone.
  89: [[0, 1], [1, 2], [2, 4], [3, 6], [4, 7], [12, 16], [16, 21]],
  // p. 77: verse 2 tail with its refrain, then verse 3 whole.
  90: [[0, 1], [4, 6]],
  // p. 79: Opening Prayers dialogue turns.
  92: [[0, 1], [1, 2], [3, 5], [4, 6], [9, 13], [10, 14], [12, 16]],
  // p. 80: Prayer of Forgiveness; the Celebrant prayer is one unit
  // through to Amen, not split against it.
  93: [[0, 1], [1, 2], [3, 4], [7, 8], [12, 14], [13, 15]],
  // p. 81: prayer tail, Amen, Hymn, SIT with the hymn title,
  // verses 1 and 2.
  94: [[0, 1], [9, 14], [10, 15], [11, 16], [12, 18], [14, 22]],
  // p. 82: verse 3, Celebrant prayer, Amen.
  95: [[0, 1], [2, 5], [8, 15]],
};

function christmasUnits(
  spreadIdx: number, arLines: Line[], enLines: Line[],
): RawUnit[] | null {
  const bounds = CHRISTMAS_UNIT_BOUNDS[spreadIdx];
  if (!bounds) return null;
  const units: RawUnit[] = [];
  for (let k = 0; k < bounds.length; k++) {
    const [a0, e0] = bounds[k]!;
    const next = bounds[k + 1];
    const a1 = next ? next[0] : arLines.length;
    const e1 = next ? next[1] : enLines.length;
    if (a0 < 0 || e0 < 1 || a1 < a0 || e1 < e0
      || a1 > arLines.length || e1 > enLines.length) return null;
    units.push({
      ar: Array.from({ length: a1 - a0 }, (_, i) => a0 + i),
      en: Array.from({ length: e1 - e0 }, (_, i) => e0 + i),
    });
  }
  return units.length > 0 ? units : null;
}

function genericUnits(arLines: Line[], enLines: Line[]): RawUnit[] {
  const ca = blockStarts(arLines, true);
  const ce = blockStarts(enLines, false);
  const n = ca.length;
  const m = ce.length;
  const SKIP = 0.035;
  const matchCost = (a: BlockStart, e: BlockStart): number => {
    const dy = Math.abs(a.y - e.y);
    const sameKind = a.kind === e.kind;
    // Corresponding turns can sit noticeably apart in print when a
    // heading block is taller in one language (the Circumcision psalm
    // choirs are ~0.06–0.10 of a page apart), so same-kind starts —
    // speaker to speaker, rubric to rubric — may match across that
    // distance at a discount; crossing kinds stays strict.
    if (dy > (sameKind ? 0.12 : 0.06)) return Infinity;
    return sameKind ? dy * 0.5 : dy + 0.03;
  };
  // Order-preserving matching (dynamic programming): candidates may
  // pair across halves or stand alone as a boundary on one side.
  const dp: number[][] = Array.from({ length: n + 1 },
    () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) dp[i]![m] = dp[i + 1]![m]! + SKIP;
  for (let j = m - 1; j >= 0; j--) dp[n]![j] = dp[n]![j + 1]! + SKIP;
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i]![j] = Math.min(
        matchCost(ca[i]!, ce[j]!) + dp[i + 1]![j + 1]!,
        SKIP + dp[i + 1]![j]!,
        SKIP + dp[i]![j + 1]!,
      );
    }
  }
  const splitAtY = (lines: Line[], arabic: boolean, y: number): number => {
    const at = lines.findIndex((l) => lineY(l, arabic) >= y - 0.015);
    return at >= 0 ? at : lines.length;
  };
  const bounds: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m) {
      const cost = matchCost(ca[i]!, ce[j]!);
      if (Number.isFinite(cost)
        && Math.abs(dp[i]![j]! - (cost + dp[i + 1]![j + 1]!)) < 1e-9) {
        bounds.push([ca[i]!.index, ce[j]!.index]);
        i++; j++;
        continue;
      }
    }
    if (i < n && (j >= m
      || Math.abs(dp[i]![j]! - (SKIP + dp[i + 1]![j]!)) < 1e-9)) {
      bounds.push([ca[i]!.index, splitAtY(enLines, false, ca[i]!.y)]);
      i++;
      continue;
    }
    bounds.push([splitAtY(arLines, true, ce[j]!.y), ce[j]!.index]);
    j++;
  }
  const units: { ar: number[]; en: number[] }[] = [];
  let pa = 0;
  // The English running head (printed page number + section title) is
  // page furniture: the Arabic extraction strips its counterpart, the
  // header already shows the section and the indicator the page.
  // Keeping it as a unit would push the Arabic half down by its
  // height and misalign every heading below it, so it is not shown.
  const enFirst = enLines[0];
  const arFirst = arLines[0];
  let pe = enFirst && lineY(enFirst, false) < 0.085
    && (!arFirst || lineY(arFirst, true) > 0.085)
    && /^\s*(\d+|[IVX]+)\b/.test(lineText(enFirst))
    ? 1
    : 0;
  for (const [a, e] of [...bounds, [arLines.length, enLines.length] as [number, number]]) {
    const na = Math.max(a, pa);
    const ne = Math.max(e, pe);
    if (na > pa || ne > pe) {
      units.push({
        ar: Array.from({ length: na - pa }, (_, k) => pa + k),
        en: Array.from({ length: ne - pe }, (_, k) => pe + k),
      });
    }
    pa = na;
    pe = ne;
  }
  if (units.length === 0) return [{ ar: [], en: [] }];
  return units;
}

// The repeated service pages, mapped by correspondence as the
// Christmas pages first were (2026-12-26), then extended to
// every service at the user's direction. Each service repeats
// the same five page templates — entrance dialogue, Qadishat,
// Psalm of the Readings, Epistle/Gospel rubrics, Gospel
// dialogue — and the generic matcher misaligns each of them the
// same way it misaligned Christmas: the Qadishat chant and
// celebrant prayer land against the wrong English lines, the
// Psalm's third stanza against an empty slot (the Arabic page
// stretches taller than the English), the Epistle reader rubric
// and the Gospel dialogue's English-only "(blessing the
// congregation)" rubric shift every turn by one. Here each
// template's units are cut at its anchor lines in both halves
// (speaker labels, headings, rubrics), so corresponding turns
// start together on all 74 services. Anything before the
// template (a hymn tail above the entrance, the prayer above a
// mid-page Qadishat) is aligned by the generic matcher. If an
// anchor is missing or out of order, the generic matcher (or
// the Christmas bounds) takes over unchanged.
function structuralUnits(
  arLines: Line[], enLines: Line[],
): RawUnit[] | null {
  const arFind = (sub: string, start = 0): number =>
    arLines.findIndex((ln, i) => i >= start && lineText(ln).includes(sub));
  const enFind = (sub: string, start = 0): number =>
    enLines.findIndex((ln, i) => i >= start && lineText(ln).includes(sub));
  const arExact = (text: string, start = 0): number =>
    arLines.findIndex((ln, i) =>
      i >= start && lineText(ln).trim() === text);
  const enExact = (text: string, start = 0): number =>
    enLines.findIndex((ln, i) =>
      i >= start && lineText(ln).trim() === text);

  // Bounds from anchor pairs; a pair with a missing anchor is
  // dropped (the Passion Week Gospel page has no Peace turn, its
  // Epistle page no Alleluia), the rest must strictly increase.
  const fromBounds = (
    pairs: [number, number][],
  ): RawUnit[] | null => {
    const bounds = pairs.filter(([a, e]) => a >= 0 && e >= 0);
    if (bounds.length < 2) return null;
    for (let k = 1; k < bounds.length; k++) {
      if (bounds[k]![0] <= bounds[k - 1]![0]
        || bounds[k]![1] <= bounds[k - 1]![1]) return null;
    }
    const [firstAr, firstEn] = bounds[0]!;
    if (firstAr >= arLines.length || firstEn >= enLines.length) {
      return null;
    }
    // Prefix before the template, generic-matched, offset back.
    const prefix = firstAr > 0 || firstEn > 1
      ? genericUnits(
        arLines.slice(0, firstAr), enLines.slice(0, firstEn),
      ).map((u) => ({
        ar: u.ar,
        en: u.en,
      })).filter((u) => u.ar.length > 0 || u.en.length > 0)
      : [];
    const units: RawUnit[] = [...prefix];
    for (let k = 0; k < bounds.length; k++) {
      const [a0, e0] = bounds[k]!;
      const next = bounds[k + 1];
      const a1 = next ? next[0] : arLines.length;
      const e1 = next ? next[1] : enLines.length;
      units.push({
        ar: Array.from({ length: a1 - a0 }, (_, i) => a0 + i),
        en: Array.from({ length: e1 - e0 }, (_, i) => e0 + i),
      });
    }
    return units;
  };

  // Hymn of Transfer (printed p. 750): title, rubric, then one
  // hymn unit — الشعب with the لحن tune, the Syriac column and
  // the Arabic column against "The Lord Reigns" with its tune
  // line, the translation and both transliterations. Cut any
  // other way, the restored columns/transliterations split
  // against empty slots in the other half.
  if (enExact("The Lord Reigns") >= 0) {
    return fromBounds([
      [0, 1],
      [1, 2],
      [arExact("الشعب:"), enExact("The Lord Reigns")],
    ]);
  }

  // Incense hymn (printed p. 752): rubric, then one hymn unit
  // — الشعب with the لحن tune, the Syriac column and the
  // Arabic column against "Honor Mary, Mother of Our Lord"
  // with its tune line, the translation and both
  // transliterations, as on p. 750.
  if (enExact("Honor Mary, Mother of Our Lord") >= 0) {
    return fromBounds([
      [0, 1],
      [arExact("الشعب:"),
        enExact("Honor Mary, Mother of Our Lord")],
    ]);
  }

  // Institution narrative (every anaphora, bread and chalice
  // pages): the celebrant rubric, the Syriac prayer against the
  // whole English translation (the transliteration above it is
  // removed from the English half, so the translation's printed
  // y sits far below the Syriac's and the generic matcher would
  // split the prayer against empty slots), الشعب with the
  // Syriac Amen against Cong: Amen, the bowing rubric.
  if (enFind("praying in Syriac") >= 0
    && (arFind("يأخذ الخبز") === 0 || arFind("يأخذ الكأس") === 0)) {
    return fromBounds([
      [0, 1],
      [1, 2],
      [arExact("الشعب:"), enFind("Cong: Amen")],
      [arFind("ينحني"), enFind("The Celebrant bows")],
    ]);
  }

  // Qadishat: heading/subtitle, وقوف/STAND, rubric, the Syriac
  // chant with (3) against the whole English chant, celebrant
  // prayer, الشعب آمين.
  if (enFind("sing the Qadeeshat") >= 0) {
    const marker = arFind(")3(");
    const heading = arFind(QADISHAT_HEADING);
    const cel = arExact("المحتفل:", marker);
    const cong = arExact("الشعب:", cel);
    const subtitle = enFind("(You are holy, O God)");
    const celEn = enFind("Cel: Holy and immortal");
    // Injected order: heading, وقوف, rubric, chant, chant, (3).
    return fromBounds([
      [heading, subtitle],
      [heading + 1, enExact("STAND", subtitle)],
      [heading + 2, enFind("sing the Qadeeshat")],
      [heading + 3, enFind("You are holy, O God.", subtitle)],
      [cel, celEn],
      [cong, enFind("Cong: Amen", celEn)],
    ]);
  }

  // Entrance dialogue, and the Approach to the Altar: rubric,
  // Celebrant, congregation, Celebrant rubric with Pray for me
  // in one unit, congregation, closing rubric.
  if (enFind("Pray for me") >= 0
    && (arFind("دخلتُ") >= 0 || arFind("الصعود إِلى المذبح") >= 0)) {
    const approach = arFind("دخلتُ") < 0;
    // The Celebrant label follows the two rubric lines ending
    // "ينشدون بالسريانيّة" (the Syriac turn stands between the
    // label and the Arabic دخلتُ line).
    const cel = approach
      ? arFind("المحتفل: (وهو صاعد") : arFind("بالسريانيّة") + 1;
    const cong1 = arExact("الشعب:", cel + 1);
    const cel2 = arFind("المحتفل: (يلتفت", cong1 + 1);
    const cong2 = arExact("الشعب:", cel2 + 1);
    if (approach) {
      return fromBounds([
        [0, 1],
        [cel, enFind("chanting in Syriac")],
        [cong1, enFind("Cong: Guide me")],
        [cel2, enFind("Cel: (crossing")],
        [cong2, enFind("Cong: May God accept")],
        [arFind("المحتفل: (يصعد", cong2),
          enFind("approaches the altar")],
      ]);
    }
    const rubricEn = enFind("they chant in Syriac") - 1;
    return fromBounds([
      [cel - 2, rubricEn],
      [cel, enFind("Cel: I have entered")],
      [cong1, enFind("Cong: O King of heaven")],
      [cel2, enFind("Cel: (crossing")],
      [cong2, enFind("Cong: May God accept")],
      [arFind("يتوجّهون", cong2), enFind("All enter the sanctuary")],
    ]);
  }

  // Psalm of the Readings: headings together, جلوس/SIT, then
  // the three stanzas (الجوق الثاني/Cong, الجوق الأوّل/Cel,
  // الجميع/All), however far apart they sit in print.
  if (enExact("Psalm of the Readings") >= 0) {
    return fromBounds([
      [0, 1],
      [arExact("جلوس"), enExact("SIT")],
      [arFind("الجوق الثاني"), enFind("Cong:")],
      [arFind("الجوق الأوّل"), enFind("Cel:")],
      [arFind("الجميع:"), enFind("All:")],
    ]);
  }

  // Epistle and Gospel rubrics: each rubric with the lines it
  // introduces, the reader's conclusion with its rubric.
  if (enExact("Epistle") >= 0) {
    const cantor = arFind("المرتّل:");
    const cantorEn = enFind("Cantor:");
    return fromBounds([
      [arExact("الرسائل"), enExact("Epistle")],
      [arFind("القارئ: (يقف"), enFind("The reader stands")],
      [arFind("المحتفل: (يُبارك"), enFind("Cel: (blessing the reader)")],
      [arFind("يبدأ", arFind("المحتفل: (يُبارك")),
        enFind("The reader recites")],
      [arExact("الإنجيل"), enExact("Gospel")],
      [arExact("وقوف"), enExact("STAND")],
      [arFind("الشعب:", arExact("وقوف")), enFind("Cong:", enExact("STAND"))],
      [cantor, cantorEn],
      [arFind("الشعب:", cantor), enFind("Cong:", cantorEn)],
      [arFind("المحتفل: (يضَعُ"), enFind("The Celebrant places incense")],
      [arFind("الشمّاس:"), enFind("Deacon:")],
    ]);
  }

  // Gospel dialogue: the English-only "(blessing the
  // congregation)" rubric shares the Peace unit instead of
  // shifting every turn after it; the chant rubric, the
  // concluding rubric with "This is the truth", the kiss, the
  // congregation, Homily/SIT and Creed/STAND each their unit.
  if (enExact("Homily") >= 0 && enFind("From the Gospel") >= 0) {
    return fromBounds([
      [arFind("أَلسَلامُ لِجَميعِكُم"),
        enFind("Cel: (blessing the congregation)")],
      [arFind("الشعب: وَمَعَ"), enFind("Cong: And with your spirit")],
      [arFind("المحتفل: مِنْ إِنْجِيلِ"), enFind("Cel: From the Gospel")],
      [arFind("الشمّاس:"), enFind("Deacon: Remain silent")],
      [arFind("المحتفل: (بالإِمكان"),
        enFind("The Gospel is now proclaimed")],
      [arFind("المحتفل: (يختم"), enFind("concludes  by  blessing")],
      [arFind("يُقَبِّل الإِنْجِيل"), enFind("He kisses the Book")],
      [arFind("الشعب: للمَسِيحِ"), enFind("Cong: Praise and blessings")],
      [arFind("(العِظَة)"), enExact("Homily")],
      [arFind("قانون الإيمان"), enFind("The Creed can be found")],
    ]);
  }

  return null;
}

function alignUnits(
  arLines: Line[], enLines: Line[], spreadIdx?: number,
): RawUnit[] {
  const structural = structuralUnits(arLines, enLines);
  if (structural) return structural;
  if (spreadIdx !== undefined) {
    const christmas = christmasUnits(spreadIdx, arLines, enLines);
    if (christmas) return christmas;
  }
  return genericUnits(arLines, enLines);
}

// Arabic lines with the Syriac restored where the book prints
// the Qadishat chant, an entrance dialogue, the institution
// narrative, the Hymn of Transfer or the incense hymn (see
// QADISHAT_CHANT_1 / ENTRANCE_SYRIAC /
// INSTITUTION_BREAD_SYRIAC / TRANSFER_SYRIAC /
// INCENSE_SYRIAC above): the heading before وقوف
// and the chant between the rubric and the (3) marker, the
// Syriac of each dialogue turn before its Arabic, or the
// institution prayer between its Arabic rubrics, inside the
// same aligned unit (noBlockStart throughout, a paragraph gap
// before the Arabic), the Arabic column intact. Returns null
// on every other spread, so no other Syriac can appear.
function arabicWithSyriac(spreadIdx: number, lines: Line[]): Line[] | null {
  const find = (sub: string, start = 0): number =>
    lines.findIndex((ln, i) => i >= start && lineText(ln).includes(sub));
  const findExact = (text: string, start = 0): number =>
    lines.findIndex((ln, i) => i >= start && lineText(ln).trim() === text);
  const yOf = (i: number): number => lines[i]?.y ?? 0;
  const gapFirst = (slice: Line[]): Line[] =>
    slice.map((ln, i) =>
      i === 0 ? { ...ln, gap: 1, noBlockStart: true } : ln);

  // Hymn of Transfer (printed p. 750, spread 771): الشعب: with
  // لحن: فْشِيطُو centred under it (printed on the same line),
  // then the Syriac column with the ❖ at its head, then the
  // Arabic column intact — the two printed columns one after
  // the other in the Arabic half, like the entrance dialogue.
  if (spreadIdx === TRANSFER_SPREAD && find("لحن:") < 0) {
    const cong = findExact("الشعب:");
    const ornament = findExact("❖", cong + 1);
    if (cong >= 0 && ornament === cong + 1) {
      const tune: Line = {
        runs: [{
          t: "لحن: فْشِيطُو", red: true, bold: true,
          italic: false, size: 23,
        }],
        indent: 0, gap: 0, align: "center", y: yOf(cong),
        noBlockStart: true,
      };
      const top = yOf(ornament);
      const bottom = yOf(lines.length - 1);
      const syriac = TRANSFER_SYRIAC.map((t, i) => {
        const y = top + (bottom - top) * (i / (TRANSFER_SYRIAC.length - 1));
        if (i > 0) return syriacLine(t, y);
        return {
          runs: [
            { t: "❖", red: true, bold: false, italic: false, size: 26 },
            {
              t, red: false, bold: false, italic: false, size: 25,
              sp: true, syr: true,
            },
          ],
          indent: 1.7, gap: 1, y, noBlockStart: true,
        } as Line;
      });
      return [
        ...lines.slice(0, cong + 1), tune, ...syriac,
        ...gapFirst(lines.slice(ornament + 1)),
      ];
    }
  }

  // Incense hymn (printed p. 752, spread 773): الشعب: with
  // لحن: لمريم يُلْدَاتْ آلوهُو centred under it (printed on
  // the same line), then the Syriac column with the ❖ at its
  // head, then the Arabic column intact. The ornament stands
  // at the Syriac column's head in print; extraction had left
  // it on the Arabic هللويا line, so it moves with the column
  // and appears once, as printed.
  if (spreadIdx === INCENSE_SPREAD && find("لحن:") < 0) {
    const cong = findExact("الشعب:");
    const alleluia = cong + 1;
    if (cong >= 0 && lineText(lines[alleluia]!).includes("للويا")) {
      const tune: Line = {
        runs: [{
          t: "لحن: لِمَرْيَمْ يُلْدَاتْ آلوهُو", red: true,
          bold: true, italic: false, size: 23,
        }],
        indent: 0, gap: 0, align: "center", y: yOf(cong),
        noBlockStart: true,
      };
      const top = yOf(alleluia);
      const bottom = yOf(lines.length - 1);
      const syriac = INCENSE_SYRIAC.map((t, i) => {
        const y = top + (bottom - top) * (i / (INCENSE_SYRIAC.length - 1));
        if (i > 0) return syriacLine(t, y);
        return {
          runs: [
            { t: "❖", red: true, bold: false, italic: false, size: 26 },
            {
              t, red: false, bold: false, italic: false, size: 25,
              sp: true, syr: true,
            },
          ],
          indent: 1.7, gap: 1, y, noBlockStart: true,
        } as Line;
      });
      const arabicColumn = lines.slice(alleluia).map((ln, i) =>
        i === 0
          ? {
            ...ln,
            runs: ln.runs.filter((r) => r.t.trim() !== "❖"),
          }
          : ln);
      return [
        ...lines.slice(0, cong + 1), tune, ...syriac,
        ...gapFirst(arabicColumn),
      ];
    }
  }

  // Communion hymns (spreads 953-956): the red لحن: tune title
  // before the hymn's first verse, centred as printed. On
  // pp. 923-924 it heads the page; on p. 925 it stands mid-page
  // before Hymn 3, a block start pairing with the English
  // Hymn 3 heading block.
  const communion = COMMUNION_TITLES[spreadIdx];
  if (communion && find("لحن:") < 0) {
    const at = find(communion.arAnchor);
    if (at >= 0) {
      const title: Line = {
        runs: [{
          t: communion.arTitle, red: true, bold: true,
          italic: false, size: 23,
        }],
        indent: 0, gap: at === 0 ? 0 : 1, align: "center",
        y: communion.arY,
        noBlockStart: spreadIdx !== 956,
      };
      return [...lines.slice(0, at), title, ...lines.slice(at)];
    }
  }

  // Institution narrative (all eight anaphoras, bread page and
  // chalice page): the Arabic half is the three rubrics alone —
  // celebrant taking the bread/chalice, الشعب:, celebrant
  // bowing — because the prayer between them is Syriac only in
  // the book. The Syriac stands between the first rubric and
  // الشعب:, the Amen after it, y spread evenly between the
  // rubrics so the generic matcher still pairs the page if the
  // structural template ever stops matching.
  const bread = find("يأخذ الخبز");
  const chalice = find("يأخذ الكأس");
  if ((bread === 0 || chalice === 0) && lines.length === 3
    && findExact("الشعب:") === 1 && find("ينحني") === 2) {
    const prayer = bread === 0
      ? INSTITUTION_BREAD_SYRIAC : INSTITUTION_CHALICE_SYRIAC;
    const top = yOf(0);
    const congY = yOf(1);
    const body = prayer.map((t, i) => {
      const line = syriacLine(
        t, top + (congY - top) * ((i + 1) / (prayer.length + 1)));
      return i === 0 ? { ...line, gap: 1, noBlockStart: false } : line;
    });
    return [
      lines[0]!, ...body, lines[1]!,
      syriacLine(INSTITUTION_AMEN, (congY + yOf(2)) / 2),
      lines[2]!,
    ];
  }

  // Qadishat: وقوف, rubric, (3) marker in that order.
  const marker = find(")3(");
  if (marker >= 2 && lineText(lines[marker - 1]!).includes("بالسريانيّة")
    && lineText(lines[marker - 2]!).includes("وقوف")) {
    const stand = marker - 2;
    const rubric = marker - 1;
    const variant = QADISHAT_VARIANT_SPREADS[spreadIdx] ?? "plain";
    const heading: Line = {
      runs: [{
        t: QADISHAT_HEADING, red: true, bold: true,
        italic: false, size: 30,
      }],
      indent: 0, gap: 0, align: "center",
      y: Math.max(0, yOf(stand) - 0.045),
    };
    const chant1: Line = {
      ...syriacLine(QADISHAT_CHANT_1, (yOf(rubric) + yOf(marker)) / 2, 1),
      noBlockStart: false,
    };
    const chant2 = syriacLine(
      QADISHAT_CHANT_2[variant] ?? QADISHAT_CHANT_2.plain!, yOf(marker));
    return [
      ...lines.slice(0, stand), heading,
      lines[stand]!, lines[rubric]!, chant1, chant2,
      ...lines.slice(marker),
    ];
  }

  // Entrance dialogue (74 services, identical) and the Approach
  // to the Altar (spread 770): Celebrant, congregation,
  // Celebrant (salaw), congregation (qabel), each turn's Syriac
  // before its Arabic. Any hymn tail before the Celebrant label
  // and the closing rubric after the qabel turn stand as
  // extracted.
  const approach = spreadIdx === APPROACH_SPREAD;
  const cel = approach ? find("المحتفل: (وهو صاعد") : find("دخلتُ") - 1;
  if (cel < 0) return null;
  const cong1 = findExact("الشعب:", cel + 1);
  const cel2 = find("المحتفل: (يلتفت", cong1 + 1);
  const cong2 = findExact("الشعب:", cel2 + 1);
  if (cong1 < 0 || cel2 < 0 || cong2 < 0) return null;
  const syr = approach ? APPROACH_SYRIAC : ENTRANCE_SYRIAC;
  const syrTurn = (from: number, to: number, arabicAt: number): Line[] =>
    syr.slice(from, to).map((t, i) => syriacLine(t, yOf(arabicAt + i)));
  return [
    ...lines.slice(0, cel + 1),
    ...syrTurn(0, 4, cel + 1),
    ...gapFirst(lines.slice(cel + 1, cong1)),
    lines[cong1]!,
    ...syrTurn(4, 6, cong1 + 1),
    ...gapFirst(lines.slice(cong1 + 1, cel2)),
    lines[cel2]!,
    ...syrTurn(6, 7, cel2 + 1),
    ...gapFirst(lines.slice(cel2 + 1, cong2)),
    lines[cong2]!,
    ...syrTurn(7, 9, cong2 + 1),
    ...gapFirst(lines.slice(cong2 + 1)),
  ];
}

// While a turn stack is up, every copy of the page (resting,
// leaf front, mirror, target) holds its scroll position:
// the browser autoscrolling one copy for a live selection,
// or a vertical drag scrolling the copy under the finger,
// desynced the copies and the halves, and overwrote the
// recorded place the landed page restores from. Reader sets
// this from its anim state each render; PairPage and the
// single-pane listener read it in their scroll handlers.
// A module flag, not context, so toggling it never
// re-renders the page text at the start of a turn.
let turnScrollLock = false;

function Reader({ initial }: { initial: Settings }) {
  // The saved place, canonicalised to its section page. One
  // migration: a reader left in the English-only Christmas
  // sample (the layout's first form) opens at that service's
  // Entrance Hymn in the section organization, once.
  const [initialPos] = useState<Pos>(() => {
    try {
      if (initial.englishOnly
        && window.localStorage.getItem(
          "qurbono-christmas-sample-separate-seen")
        && !window.localStorage.getItem("qurbono-sections-opened")) {
        return { spread: 89, mode: "spread", part: 0, sub: 0 };
      }
    } catch {
      // The saved place governs either way.
    }
    const savedSpread = Math.min(
      Math.max(initial.spread, 0), SPREADS.length - 1);
    const candidate: Pos = {
      spread: savedSpread, mode: "spread", part: 0,
      sub: Math.min(Math.max(initial.section, 0), 6),
    };
    return pageSection(candidate)
      ? candidate
      : posForSpreadLine(savedSpread, null);
  });
  useEffect(() => {
    try {
      window.localStorage.setItem("qurbono-sections-opened", "1");
    } catch {
      // Nothing depends on the marker beyond the one migration.
    }
  }, []);
  const [spread, setSpread] = useState(initialPos.spread);
  const [dayIndex, setDayIndex] = useState(() =>
    Math.min(Math.max(initial.dayIndex, 0), DAYS.length - 1));
  // The Arabic and English halves are fixed 50/50; the dividing line is
  // a fixed ornament between them, not a draggable handle.
  const clampScale = (v: number) => Math.min(2.4, Math.max(0.7, v));
  const [qorbonoFontScale, setQorbonoFontScale] = useState(() =>
    clampScale(initial.qorbonoFontScale));
  const [readingsFontScale, setReadingsFontScale] = useState(() =>
    clampScale(initial.readingsFontScale));
  // Three Qurbono layouts: the bilingual aligned halves,
  // English only, and Arabic only — the same section pages
  // every way, A+/A− enlarging each layout's own text size.
  // The small header button cycles EN+AR → EN → AR; switching
  // keeps the place, only the rendering changes.
  const [layout, setLayout] = useState<"bilingual" | "english" | "arabic">(
    initial.arabicOnly ? "arabic"
      : initial.englishOnly ? "english" : "bilingual");
  const englishOnly = layout === "english";
  const arabicOnly = layout === "arabic";
  const [englishFontScale, setEnglishFontScale] = useState(() =>
    clampScale(initial.englishFontScale));
  const [arabicFontScale, setArabicFontScale] = useState(() =>
    clampScale(initial.arabicFontScale));
  const [mode, setMode] = useState<"spread" | "reading">("spread");
  const [part, setPart] = useState<0 | 1>(0);
  const [sub, setSub] = useState(initialPos.sub);
  const [drawer, setDrawer] = useState<Drawer>(null);
  // The query handed from Contents' one search bar to the full-text
  // search, so he types it once.
  const [searchQuery, setSearchQuery] = useState("");
  const [anim, setAnim] = useState<Anim | null>(null);
  const [bodySize, setBodySize] = useState({ w: 0, h: 0 });
  const [measured, setMeasured] = useState<{
    sig: string; units: Record<string, AlignedUnit[]>;
  }>({ sig: "", units: {} });
  // Spreads already measured at the current signature and font
  // state. Only unmeasured spreads go through the measurer:
  // rebuilding and re-measuring every wanted spread on every
  // landing (hidden DOM, forced layout, alignment) was
  // main-thread work in the turn's landing frame, and grew
  // with the accumulated record it was compared against.
  const measuredKeysRef = useRef<{
    sig: string; fontsTick: number; keys: Set<string>;
  }>({ sig: "", fontsTick: -1, keys: new Set() });
  const [loadTick, setLoadTick] = useState(0);
  // Bumped once when the bundled faces land, so spreads measured
  // in a fallback face are measured again in Amiri/Serto.
  const [fontsTick, setFontsTick] = useState(0);
  const [loadedReadings, setLoadedReadings] = useState<{
    dayIndex: number; readings: Reading[];
  } | null>(null);
  // Readings language: English or Arabic, never together.
  // The floating EN / عربي button on the readings screens
  // switches; the choice and each language's size persist.
  const [readingsArabic, setReadingsArabic] = useState(
    initial.readingsArabic);
  const [readingsArabicFontScale, setReadingsArabicFontScale] =
    useState(() => clampScale(initial.readingsArabicFontScale));
  const [loadedReadingsAr, setLoadedReadingsAr] = useState<{
    dayIndex: number; readings: ReadingAr[];
  } | null>(null);
  const [highlight, setHighlight] = useState<{ spread: number; line: number } | null>(null);
  // Today's liturgical day (see liturgicalDayIndex), shown at
  // the top of Contents in every layout (2026-12-26: moved
  // there with the rest
  // of the upper banner; the header keeps the centred
  // Qurbono/Readings switch and A−/A+ at the top right).
  // Recomputed as the date rolls
  // over, so an app left open past midnight offers the new day.
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => {
      setToday((prev) => {
        const now = new Date();
        return now.toDateString() === prev.toDateString() ? prev : now;
      });
    }, 60_000);
    return () => clearInterval(t);
  }, []);
  const todayIndex = liturgicalDayIndex(today);

  const bodyRef = useRef<HTMLDivElement>(null);
  const measurerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<Anim | null>(null);
  animRef.current = anim;
  const rafRef = useRef<number>(0);
  const settleTokenRef = useRef(0);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressClickRef = useRef(0);
  // A touch that began on a selection handle, or that became a
  // selection by long press, belongs to the selection and must
  // never turn the page, however it ends. Tracked by pointer
  // id, not as a bare flag: if its pointer-up is lost to the
  // native callout or the Look Up sheet, a flag would stay set
  // and suppress the next touch's click, while a stale id
  // simply never matches again and is overwritten.
  const selectionTouchRef = useRef<number | null>(null);
  const pendingLineRef = useRef<{ spread: number; line: number } | null>(null);
  const pendingFractionRef = useRef<{
    key: string; mode: "spread" | "reading";
    fractions: Record<string, number>;
  } | null>(null);
  // Scroll position of every screen visited, by screen key and pane
  // role, so a page turn (or a snap-back) lands where the reader was.
  const scrollMapRef = useRef(new Map<string, number>());
  const scrollPaneSeenRef = useRef(new WeakSet<HTMLElement>());

  // Single-pane screens (readings, cover, front matter) record their
  // place from a passive native listener: no React synthetic event,
  // no layout reads, nothing that can stall native momentum. The
  // Qorbono pair has its own scroller inside PairPage.
  const scrollPaneRef = useCallback((el: HTMLDivElement | null) => {
    if (!el || scrollPaneSeenRef.current.has(el)) return;
    scrollPaneSeenRef.current.add(el);
    el.addEventListener("scroll", () => {
      const key = el.dataset.scrollKey;
      const role = el.dataset.scrollRole;
      if (!key || !role) return;
      if (turnScrollLock) {
        const want = scrollMapRef.current.get(`${key}:${role}`) ?? 0;
        if (Math.abs(el.scrollTop - want) > 0.5) el.scrollTop = want;
        return;
      }
      scrollMapRef.current.set(`${key}:${role}`, el.scrollTop);
    }, { passive: true });
  }, []);

  const recordPairScroll = useCallback((key: string, top: number) => {
    scrollMapRef.current.set(`${key}:pair`, top);
  }, []);

  // Rare imperative jumps (restore, A+/A− fraction, search) write the
  // pair's transforms directly alongside the scroller's scrollTop, so the
  // halves land in the same frame instead of waiting for the scroll
  // event. Ordinary scrolling never takes this path.
  const writePairTransform = useCallback(
    (driver: HTMLElement, top: number) => {
      // With scroll-driven animations the halves follow the
      // scroller on the compositor; an inline transform write
      // only costs a style recalc and loses to the animation.
      if (SCROLL_TIMELINE) return;
      const transform = `translate3d(0, ${-snapPx(top)}px, 0)`;
      driver.closest("[data-pair]")
        ?.querySelectorAll<HTMLElement>("[data-scroll-content]")
        .forEach((content) => {
          content.style.transform = transform;
        });
    }, []);
  const dragRef = useRef<DragState | null>(null);
  const dragLoopRef = useRef<number>(0);
  // A settling leaf's spring, simulated up front into samples
  // and handed to the compositor as Web Animations keyframes
  // (see settle), so the landing runs at display rate even if
  // the main thread stalls — the same smoothness the
  // scroll-driven halves get. The samples are kept so grabbing
  // the leaf mid-settle can read exactly where it is.
  const settleRef = useRef<{
    token: number; start: number; pivotY: number;
    samples: {
      t: number; x: number; v: number;
      tilt: number; tiltVel: number; dy: number; flex: number;
    }[];
    animations: Animation[];
  } | null>(null);
  // Turn state lives outside React state: the drag loop and the
  // settle write it straight to the turn layers' own
  // transforms. dy is the vertical travel the current tilt was
  // computed from, kept so grabbing a settling leaf continues
  // its tilt without a jump; vel is the leaf's speed toward
  // completing the turn, progress per second.
  const turnStateRef = useRef({
    progress: 0, tilt: 0, pivotY: 0, dy: 0, flex: 0, vel: 0,
  });
  const turnStackRef = useRef<HTMLDivElement>(null);
  // The turn stack's layer elements by data-turn role, gathered once
  // per stack (kind slide/curl) so a frame never queries the DOM.
  const turnLayersRef = useRef<{
    stack: HTMLElement; kind: Anim["kind"];
    layers: { el: HTMLElement; role: string }[];
  } | null>(null);
  // The page nodes the stack is showing, refreshed every render,
  // and the copy frozen at landing: applying the landed position
  // recomputes current/target for the new page, so the finishing
  // stack must keep showing the old pair until it is removed.
  const stackNodesRef = useRef<{
    current: ReactNode; target: ReactNode;
  } | null>(null);
  const frozenStackRef = useRef<{
    current: ReactNode; target: ReactNode;
  } | null>(null);
  // Stop every turn effect at once — drag loop, settle fallback
  // frames, and the compositor animations — for jumps that
  // leave the page outright (Contents, today's feast).
  const cancelTurnFx = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    cancelAnimationFrame(dragLoopRef.current);
    if (settleTimerRef.current !== null) {
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    settleTokenRef.current++;
    settleRef.current?.animations.forEach((a) => {
      try { a.cancel(); } catch { /* already finished */ }
    });
    settleRef.current = null;
    frozenStackRef.current = null;
    const state = turnStateRef.current;
    state.progress = 0;
    state.tilt = 0;
    state.dy = 0;
    state.flex = 0;
    state.vel = 0;
    const activeDrag = dragRef.current;
    dragRef.current = null;
    if (activeDrag) {
      activeDrag.loopOn = false;
      try {
        if (bodyRef.current?.hasPointerCapture?.(activeDrag.id)) {
          bodyRef.current.releasePointerCapture(activeDrag.id);
        }
      } catch { /* capture already gone */ }
    }
    bodyRef.current?.removeAttribute("data-turning");
    selectionTouchRef.current = null;
  }, []);

  // Unmount cleanup so no rAF, timer, or WAAPI animation lingers.
  useEffect(() => () => cancelTurnFx(), [cancelTurnFx]);

  const day = DAYS[dayIndex] ?? DAYS[0]!;
  const hasGospel = day.types.includes("G");
  const pos: Pos = { spread, mode, part, sub };
  const currentSection = pageSection(pos);
  const posRef = useRef(pos);
  posRef.current = pos;
  const readings = loadedReadings?.dayIndex === dayIndex
    ? loadedReadings.readings : null;
  const readingsAr = loadedReadingsAr?.dayIndex === dayIndex
    ? loadedReadingsAr.readings : null;

  const bodyW = bodySize.w || 375;
  const sig = `${bodyW}|${qorbonoFontScale}`;

  // Body width drives unit measurement; observe rotation / resize.
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setBodySize((prev) =>
        Math.abs(prev.w - r.width) > 1 || Math.abs(prev.h - r.height) > 1
          ? { w: Math.round(r.width), h: Math.round(r.height) }
          : prev);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Persist place + preferences (debounced). Scroll position is
  // deliberately not persisted; the halves are fixed, nothing to save.
  const save = useMutation({
    mutationFn: (s: Settings) => api.saveSettings(s),
    // A save that fails on a weak connection retries instead of
    // silently leaving the other device at an old place.
    retry: 2,
    onError: () => undefined,
  });
  const saveRef = useRef(save.mutate);
  saveRef.current = save.mutate;
  const firstSave = useRef(true);
  useEffect(() => {
    if (firstSave.current) { firstSave.current = false; return; }
    const t = setTimeout(() => {
      saveRef.current({
        spread, dayIndex, split: 0.5, zoom: 1,
        qorbonoFontScale, readingsFontScale,
        englishOnly, englishFontScale,
        arabicOnly, arabicFontScale,
        readingsArabic, readingsArabicFontScale,
        section: sub, textMode: true,
      });
    }, 600);
    return () => clearTimeout(t);
  }, [spread, sub, dayIndex, qorbonoFontScale, readingsFontScale,
    englishOnly, englishFontScale, arabicOnly, arabicFontScale,
    readingsArabic, readingsArabicFontScale]);

  // Load text chunks for this page and its neighbours — every
  // spread their sections draw on — so the page underneath a
  // curl is ready before the swipe starts.
  useEffect(() => {
    let live = true;
    const here: Pos = { spread, mode, part, sub };
    const wanted = new Set<number>();
    // Two pages each way, so a text chunk's fetch and JSON parse
    // happen while reading, not in the middle of the turn that
    // first needs it (a chunk boundary landed as a freeze).
    const n1 = nextPagePos(here, hasGospel);
    const p1 = prevPagePos(here, hasGospel);
    for (const p of [here, n1, p1,
      n1 ? nextPagePos(n1, hasGospel) : null,
      p1 ? prevPagePos(p1, hasGospel) : null]) {
      if (!p) continue;
      const slices = pageSlices(p);
      if (slices) slices.forEach(([i]) => wanted.add(i));
      else wanted.add(p.spread);
    }
    // English text loads in every layout: Arabic-only section
    // pages are cut by the aligned units, which are matched
    // against the English line coordinates the sections use.
    Promise.all([...wanted].flatMap((i) => [
      loadEnTextChunk(Math.floor(i / 100)),
      ...(englishOnly
        ? [] : [loadArTextChunk(Math.floor(i / 100))]),
    ])).then(() => { if (live) setLoadTick((t) => t + 1); })
      .catch(() => { if (live) setLoadTick((t) => t + 1); });
    return () => { live = false; };
  }, [spread, sub, mode, part, hasGospel, englishOnly]);

  useEffect(() => {
    let live = true;
    // Amiri and the Serto face load as font files beside the app
    // (see fonts.ts) instead of inside the stylesheet, so they no
    // longer hold up first paint on a slow connection; once the
    // real glyphs arrive, unit heights re-measure.
    fontsReady
      .then(() => { if (live) setFontsTick((t) => t + 1); })
      .catch(() => undefined);
    return () => { live = false; };
  }, []);

  // The day's readings load when they are near — the Psalm and
  // Epistle sections, or the readings screens themselves — in the
  // language chosen, not at startup: opening the Qurbono on LTE
  // no longer waits on a readings chunk he may not reach.
  const readingsNear = mode === "reading" || sub >= 4;
  useEffect(() => {
    if (!readingsNear || readingsArabic) return;
    let live = true;
    loadReadings(dayIndex)
      .then((r) => { if (live) setLoadedReadings({ dayIndex, readings: r }); })
      .catch(() => { if (live) setLoadedReadings({ dayIndex, readings: [] }); });
    return () => { live = false; };
  }, [dayIndex, readingsNear, readingsArabic]);

  useEffect(() => {
    if (!readingsNear || !readingsArabic) return;
    let live = true;
    loadReadingsAr(dayIndex)
      .then((r) => {
        if (live) setLoadedReadingsAr({ dayIndex, readings: r });
      })
      .catch(() => {
        if (live) setLoadedReadingsAr({ dayIndex, readings: [] });
      });
    return () => { live = false; };
  }, [dayIndex, readingsNear, readingsArabic]);

  useEffect(() => {
    if (mode === "reading" && part === 1 && !hasGospel) setPart(0);
  }, [mode, part, hasGospel]);

  // Arabic lines with the restored calligraphic title(s) first, where
  // the printed page has one (see TITLES). Cached so the array keeps
  // its identity across renders.
  const titledArCache = useRef(new Map<number, Line[]>());
  const titledEnCache = useRef(new Map<number, Line[]>());
  const linesFor = (spreadIdx: number, half: "ar" | "en"): Line[] | null => {
    const cache = half === "ar" ? arTextCache : enTextCache;
    const lines = cache.get(Math.floor(spreadIdx / 100))?.[String(spreadIdx)] ?? null;
    if (!lines) return lines;
    if (half === "ar") {
      // Qadishat / entrance / institution Syriac restored (see
      // arabicWithSyriac); cached so the array keeps its
      // identity across renders.
      const cached = titledArCache.current.get(spreadIdx);
      if (cached && cached.some((ln) => ln.runs.some((r) =>
        r.syr || r.t.startsWith("لحن:")))) return cached;
      const injected = arabicWithSyriac(spreadIdx, lines);
      if (injected) {
        titledArCache.current.set(spreadIdx, injected);
        return injected;
      }
    }
    if (half === "en" && (spreadIdx === TRANSFER_SPREAD
      || spreadIdx === INCENSE_SPREAD
      || spreadIdx === HEM_SPREAD)) {
      // Hymn of Transfer (p. 750) and incense hymn (p. 752):
      // tune line and both transliterations restored; p. 303:
      // the Cong: hem oo-hem response (see
      // englishWithTransferHymn / englishWithIncenseHymn /
      // englishWithHem), cached like the Arabic injection.
      let titled = titledEnCache.current.get(spreadIdx);
      if (!titled) {
        titled = (spreadIdx === TRANSFER_SPREAD
          ? englishWithTransferHymn(lines)
          : spreadIdx === INCENSE_SPREAD
            ? englishWithIncenseHymn(lines)
            : englishWithHem(lines)) ?? lines;
        titledEnCache.current.set(spreadIdx, titled);
      }
      return titled;
    }
    if (half === "en" && COMMUNION_TITLES[spreadIdx]) {
      // Communion hymns: the red Syriac: tune line under the
      // hymn title (see englishWithCommunionTitle), cached like
      // the Arabic injection.
      let titled = titledEnCache.current.get(spreadIdx);
      if (!titled) {
        titled = englishWithCommunionTitle(spreadIdx, lines) ?? lines;
        titledEnCache.current.set(spreadIdx, titled);
      }
      return titled;
    }
    if (spreadIdx === CHRISTMAS_PSALM_SPREAD) {
      // Christmas Psalm of the Readings: Arabic column only, real
      // text with its printed accents, no Syriac column or
      // transliteration. Only the y values are adjusted: they are
      // alignment coordinates matched to the English stanza tops
      // (Cong/Cel/All), because the printed Arabic page stretches
      // taller than the English (الجميع sits at printed y 0.69
      // against All at 0.56, beyond the matcher's tolerance, which
      // would split the third stanza across two units). The
      // English Readings/Psalm headings likewise stay inside the
      // heading unit, so القراءات/مزمور القراءات align with
      // Readings/Psalm of the Readings and جلوس with SIT.
      if (half === "en") {
        return lines.map((ln, i) =>
          i === 1 || i === 2 ? { ...ln, noBlockStart: true } : ln);
      }
      let psalm = titledArCache.current.get(spreadIdx);
      if (!psalm) {
        const ys = [
          0.101, 0.13, 0.2,
          0.293, 0.32, 0.347, 0.374, 0.401,
          0.428, 0.455, 0.482, 0.509, 0.536,
          0.564, 0.591, 0.618, 0.645, 0.672,
        ];
        psalm = lines.map((ln, i) => ({
          ...ln,
          y: ys[i] ?? ln.y,
          ...(i === 1 ? { noBlockStart: true } : {}),
        }));
        titledArCache.current.set(spreadIdx, psalm);
      }
      return psalm;
    }
    if (half !== "ar") return lines;
    const crops = TITLES[String(spreadIdx)];
    if (!crops) return lines;
    let titled = titledArCache.current.get(spreadIdx);
    if (!titled) {
      titled = [
        ...crops.map((c): Line => ({
          runs: [], gap: 0, align: "center", y: c.y,
          img: TITLE_URLS[c.file], imgW: c.w, imgH: c.h, wFrac: c.wFrac,
        })),
        ...lines,
      ];
      titledArCache.current.set(spreadIdx, titled);
    }
    return titled;
  };

  const spreadKey = (i: number) => `s${i}`;

  const posKeyOf = (p: Pos) =>
    `${p.spread}-${p.mode}-${p.part}-${p.sub}`;
  const currentKey = posKeyOf(pos);

  const clearScroll = useCallback((key: string) => {
    for (const k of [...scrollMapRef.current.keys()]) {
      if (k.startsWith(`${key}:`)) scrollMapRef.current.delete(k);
    }
  }, []);

  const nextPos = useCallback(
    (p: Pos): Pos | null => nextPagePos(p, hasGospel), [hasGospel]);

  const prevPos = useCallback(
    (p: Pos): Pos | null => prevPagePos(p, hasGospel), [hasGospel]);

  const applyPos = useCallback((p: Pos) => {
    setSpread(p.spread);
    setMode(p.mode);
    setPart(p.part);
    setSub(p.sub);
  }, []);

  const goSpread = useCallback((
    index: number, keepHighlight = false, line: number | null = null,
  ) => {
    if (!keepHighlight) setHighlight(null);
    cancelTurnFx();
    setAnim(null);
    const target = posForSpreadLine(
      Math.min(Math.max(index, 0), SPREADS.length - 1), line);
    clearScroll(posKeyOf(target));
    applyPos(target);
    setDrawer(null);
  }, [applyPos, clearScroll, cancelTurnFx]);

  // A section of the service being read, from Contents.
  const goSection = useCallback((svc: ServiceSections, sub: number) => {
    setHighlight(null);
    cancelTurnFx();
    setAnim(null);
    const target: Pos = {
      spread: sectionAnchor(svc, sub), mode: "spread", part: 0, sub,
    };
    clearScroll(posKeyOf(target));
    applyPos(target);
    setDrawer(null);
  }, [applyPos, clearScroll, cancelTurnFx]);

  const goReadings = useCallback((index: number, p: 0 | 1 = 0) => {
    const dayIdx = Math.min(Math.max(index, 0), DAYS.length - 1);
    setHighlight(null);
    cancelTurnFx();
    setAnim(null);
    setDayIndex(dayIdx);
    const targetSpread = rubricSpreadForDay(dayIdx);
    clearScroll(`${targetSpread}-reading-${p}-0`);
    applyPos({ spread: targetSpread, mode: "reading", part: p, sub: 0 });
    setDrawer(null);
  }, [applyPos, clearScroll, cancelTurnFx]);

  // Today's feast opens at the beginning of that day's Qurbono —
  // the first page of its service — with the day set so the
  // readings stand in their place inside it.
  const goTodayQurbono = useCallback(() => {
    const dayIdx = Math.min(Math.max(todayIndex, 0), DAYS.length - 1);
    setHighlight(null);
    cancelTurnFx();
    setAnim(null);
    setDayIndex(dayIdx);
    const targetSpread = serviceStartSpreadForDay(dayIdx);
    const target = posForSpreadLine(targetSpread, null);
    clearScroll(posKeyOf(target));
    applyPos(target);
    setDrawer(null);
  }, [applyPos, clearScroll, todayIndex, cancelTurnFx]);

  // Segmented switch, same as in Contents: tap a half to go there;
  // tapping the half already showing does nothing.
  const selectMode = (next: "qurbono" | "readings") => {
    // A settling leaf landing after the switch would apply its
    // own target and undo it.
    cancelTurnFx();
    setAnim(null);
    if (next === "qurbono" && mode === "reading") {
      // Back to the Epistle and Gospel section the readings
      // were crossed into from.
      setHighlight(null);
      const svc = SERVICES.find((s) => s.epistle === spread);
      applyPos({
        spread, mode: "spread", part: 0, sub: svc ? 5 : 0,
      });
    } else if (next === "readings" && mode !== "reading") {
      goReadings(dayIndex);
    }
  };

  // ---------------------------------------------------------- page turn
  // Turn state is written straight to each turn layer's own
  // transform and opacity, so the leaf follows the finger (or the
  // settle animation) every frame without re-rendering the page
  // text and without invalidating style anywhere else in the stack.
  const getTurnLayers = useCallback((a: Anim) => {
    const stack = turnStackRef.current;
    if (!stack) return null;
    let cached = turnLayersRef.current;
    if (!cached || cached.stack !== stack || cached.kind !== a.kind) {
      cached = {
        stack, kind: a.kind,
        layers: Array.from(
          stack.querySelectorAll<HTMLElement>("[data-turn]"),
        ).map((el) => ({ el, role: el.dataset.turn ?? "" })),
      };
      turnLayersRef.current = cached;
    }
    return cached.layers;
  }, []);

  const applyProgress = useCallback((
    a: Anim, progress: number, tilt: number, pivotY: number,
    dy: number, flex = 0, vel = 0,
  ) => {
    const state = turnStateRef.current;
    // A hair past either end is allowed: the settle spring
    // overshoots as the paper lands, and clamping here would
    // pin it flat for the last frames instead.
    state.progress = Math.min(1.08, Math.max(-0.08, progress));
    state.tilt = tilt;
    state.pivotY = pivotY;
    state.dy = dy;
    state.flex = flex;
    state.vel = vel;
    const layers = getTurnLayers(a);
    if (!layers) return;
    const geom = turnGeometry(
      a.dir, state.progress, bodyW, tilt, pivotY, flex);
    for (const { el, role } of layers) {
      const style = turnLayerStyle(role, a.dir, geom, bodyW);
      if (style.transform !== undefined) {
        el.style.transform = style.transform;
      }
      if (style.opacity !== undefined) {
        el.style.opacity = style.opacity;
      }
    }
  }, [bodyW, getTurnLayers]);

  // Release physics: the leaf is a spring, not an easing
  // curve. It leaves the hand at the hand's speed (velocity in
  // progress per second, positive toward completing the turn),
  // coasts on that inertia, overshoots a hair as it lands and
  // settles square — the flexible landing of the iOS curl in
  // the reader's video, where a fixed-duration ease read as
  // stiff however it was tuned. A release already moving
  // against its target briefly continues that way before the
  // spring turns it, as paper does. The fold tilt springs
  // straight on its own, lagging the leaf a little; `arc`
  // gives a programmatic turn (edge tap, arrow key) the slight
  // tilt of a hand pulling the lower half of the leaf, peaking
  // mid-turn and gone at both ends.
  //
  // The spring is simulated up front into samples, then handed
  // to the compositor as Web Animations keyframes, one per
  // turn layer: the landing then runs at display rate off the
  // main thread, as smooth as the scroll-driven scrolling,
  // instead of depending on a JavaScript frame landing every
  // vsync. Browsers without WAAPI step through the same
  // samples in rAF. Grabbing the leaf mid-settle reads its
  // place from the samples (see onPointerDown).
  const settle = useCallback((
    a: Anim, commit: boolean, velocity = 0, arc = 0,
    tiltVel0 = 0,
  ) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = commit ? 1 : 0;
    const state = turnStateRef.current;
    const token = ++settleTokenRef.current;
    if (settleRef.current) {
      // Pin the leaf where it is in inline styles before
      // cancelling: cancelling a fill-forwards animation
      // reverts its layers to their inline transforms, which
      // still hold the release point — a half-turned leaf
      // flashing back for a frame.
      applyProgress(a, state.progress, state.tilt, state.pivotY,
        state.dy, state.flex, state.vel);
    }
    settleRef.current?.animations.forEach((anim) => {
      try { anim.cancel(); } catch { /* already finished */ }
    });
    settleRef.current = null;
    const finish = () => {
      if (settleTokenRef.current !== token) return;
      settleTokenRef.current++;
      if (settleTimerRef.current !== null) {
        clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
      // Land the leaf in inline styles BEFORE cancelling the
      // compositor animations. Their fill-forwards final frame
      // is the landed page; cancelling first reverted every
      // layer to the inline transform from the release point,
      // so the half-turned leaf flashed back for a frame while
      // React committed the landed page — the flicker at the
      // end of every turn.
      applyProgress(a, to, 0, state.pivotY, 0, 0, 0);
      settleRef.current?.animations.forEach((anim) => {
        try { anim.cancel(); } catch { /* already finished */ }
      });
      settleRef.current = null;
      cancelAnimationFrame(rafRef.current);
      if (commit) {
        setHighlight(null);
        window.getSelection()?.removeAllRanges();
        applyPos(a.target);
      }
      state.tilt = 0;
      state.dy = 0;
      state.flex = 0;
      state.vel = 0;
      // Hold the landed stack, frozen, over the page beneath
      // while that page mounts and paints in its resting place
      // (the always-mounted wrapper in the render below). The
      // stack is lifted two frames later (see the finishing
      // effect), revealing a page already rasterised instead
      // of remounting it in the open — the other half of the
      // landing flicker. progress stays at the landed value
      // so the frozen stack renders at its final geometry.
      const frozen = stackNodesRef.current;
      if (frozen?.target) {
        frozenStackRef.current = frozen;
        setAnim({ ...a, settling: false, finishing: true, commit });
      } else {
        state.progress = 0;
        setAnim(null);
      }
    };
    if (reduced || (Math.abs(to - state.progress) < 0.01
      && Math.abs(velocity) < 0.4)) {
      finish();
      return;
    }
    // Simulate the spring at 240Hz, sampling at 120Hz — dense
    // enough that linear interpolation between keyframes is
    // indistinguishable from the curve itself.
    const omega = commit ? 15 : 16;
    const zeta = 0.84;
    const pivotY = state.pivotY;
    const fromDy = state.dy;
    let x = state.progress;
    let v = Math.min(3.4, Math.max(-3, velocity));
    let tilt = a.kind === "curl" ? state.tilt : 0;
    let tiltVel = a.kind === "curl" ? tiltVel0 : 0;
    type Sample = {
      t: number; x: number; v: number;
      tilt: number; tiltVel: number; dy: number; flex: number;
    };
    const samples: Sample[] = [];
    const dt = 1 / 240;
    let t = 0;
    const push = () => samples.push({
      t, x, v, tilt, tiltVel,
      dy: fromDy * Math.exp(-3 * t),
      flex: Math.min(0.055, Math.max(-0.055, v * 0.016)),
    });
    push();
    while (t < 1.2) {
      for (let i = 0; i < 2; i++) {
        const acc = omega * omega * (to - x)
          - 2 * zeta * omega * v;
        v += acc * dt;
        x += v * dt;
        const tiltTarget = a.kind === "curl"
          ? arc * Math.sin(Math.PI
            * Math.min(1, Math.max(0, x)))
          : 0;
        // Critically damped, as in the drag loop: no crease
        // oscillation for the shadow to jump with.
        const tiltAcc = 256 * (tiltTarget - tilt)
          - 2 * 16 * tiltVel;
        tiltVel += tiltAcc * dt;
        tilt += tiltVel * dt;
        t += dt;
      }
      push();
      if (Math.abs(x - to) < 0.002 && Math.abs(v) < 0.06
        && Math.abs(tilt) < 0.004) break;
    }
    // Land exactly square on the final sample.
    const last = samples[samples.length - 1];
    if (last) {
      last.x = to; last.v = 0; last.tilt = 0;
      last.tiltVel = 0; last.flex = 0;
    }
    const durMs = Math.max(60, t * 1000);
    settleRef.current = {
      token, start: performance.now(), pivotY, samples,
      animations: [],
    };
    // Fallback: if the animation stalls (backgrounded
    // webview), still land the page.
    if (settleTimerRef.current !== null) {
      clearTimeout(settleTimerRef.current);
    }
    settleTimerRef.current = setTimeout(() => {
      settleTimerRef.current = null;
      if (settleTokenRef.current !== token) return;
      if (!animRef.current?.settling) return;
      finish();
    }, durMs + 200);
    setAnim({ ...a, settling: true, commit });
    const startAnimations = (): boolean => {
      if (settleTokenRef.current !== token) return true;
      const layers = getTurnLayers(a);
      if (!layers || layers.length === 0) return false;
      const first = samples[0];
      if (first) {
        applyProgress(a, first.x, first.tilt, pivotY,
          first.dy, first.flex, first.v);
      }
      if (layers.some(({ el }) => typeof el.animate !== "function")) {
        return false;
      }
      const animations: Animation[] = [];
      for (const { el, role } of layers) {
        const frames = samples.map((sample) => {
          const geom = turnGeometry(
            a.dir, sample.x, bodyW, sample.tilt, pivotY,
            sample.flex);
          const style = turnLayerStyle(role, a.dir, geom, bodyW);
          const frame: Keyframe = { offset: sample.t / t };
          if (style.transform !== undefined) {
            frame.transform = style.transform;
          }
          if (style.opacity !== undefined) {
            frame.opacity = style.opacity;
          }
          return frame;
        });
        try {
          animations.push(el.animate(frames, {
            duration: durMs, easing: "linear", fill: "forwards",
          }));
        } catch {
          animations.forEach((created) => {
            try { created.cancel(); } catch { /* noop */ }
          });
          return false;
        }
      }
      if (settleRef.current?.token === token) {
        settleRef.current.animations = animations;
        settleRef.current.start = performance.now();
      }
      animations[0]?.finished.then(
        () => finish(), () => { /* cancelled by a grab */ });
      return true;
    };
    if (!startAnimations()) {
      // The stack mounts with the settling state (a
      // programmatic turn); start on the next frame, once it
      // exists — or step the samples in rAF where WAAPI is
      // unavailable, so the physics is the same either way.
      rafRef.current = requestAnimationFrame(() => {
        if (settleTokenRef.current !== token) return;
        if (startAnimations()) return;
        const start = performance.now();
        if (settleRef.current?.token === token) {
          settleRef.current.start = start;
        }
        const step = (now: number) => {
          if (settleTokenRef.current !== token) return;
          const elapsed = (now - start) / 1000;
          let sample = samples[samples.length - 1];
          for (const candidate of samples) {
            if (candidate.t >= elapsed) {
              sample = candidate;
              break;
            }
          }
          if (sample) {
            applyProgress(a, sample.x, sample.tilt, pivotY,
              sample.dy, sample.flex, sample.v);
          }
          if (elapsed < t) {
            rafRef.current = requestAnimationFrame(step);
          } else {
            finish();
          }
        };
        rafRef.current = requestAnimationFrame(step);
      });
    }
  }, [applyPos, applyProgress, bodyW, getTurnLayers]);

  const turn = useCallback((dir: 1 | -1) => {
    if (animRef.current || drawer) return;
    // A highlight left by Look Up / Translate anchors in the
    // resting copy; left live it rides over the turning leaf
    // and the browser autoscrolls copies to keep it visible.
    window.getSelection()?.removeAllRanges();
    const p = posRef.current;
    const target = dir === 1 ? nextPos(p) : prevPos(p);
    if (!target) return;
    const kind = p.mode === "spread" && target.mode === "spread"
      ? "curl" : "slide";
    const state = turnStateRef.current;
    state.progress = 0;
    state.tilt = 0;
    state.dy = 0;
    state.flex = 0;
    state.vel = 0;
    // Pulled from a little below the middle, as a hand does,
    // and thrown with a hand's impulse so the spring leaves
    // at speed instead of gathering from rest.
    state.pivotY = (bodySize.h || 600) * 0.62;
    settle({ dir, target, kind, settling: true, rubber: false },
      true, 2.4, kind === "curl" ? dir * 0.07 : 0);
  }, [nextPos, prevPos, settle, drawer, bodySize.h]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (drawer) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") turn(1);
      if (e.key === "ArrowLeft" || e.key === "PageUp") turn(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [turn, drawer]);

  // Lift the frozen landed stack once the page beneath it has
  // painted: two frames from the finishing commit (this effect
  // runs after that commit's paint), then the resting page —
  // the same DOM the whole time — stands alone.
  useEffect(() => {
    if (!anim?.finishing) return;
    const lift = () => {
      if (!animRef.current?.finishing) return;
      frozenStackRef.current = null;
      turnStateRef.current.progress = 0;
      setAnim(null);
    };
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(lift);
    });
    // If the frames never come (webview throttling), the frozen
    // stack must not sit over the page refusing every turn —
    // turn() and the swipe both stand down while anim is set.
    const fallback = setTimeout(lift, 200);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(fallback);
    };
  }, [anim]);

  // Swipe: the page turn is tied continuously to the finger in
  // both axes, through springs. Horizontal travel sweeps the
  // fold (drag left reveals the next page, drag right the
  // previous; crossing back over the start point flips
  // direction mid-drag, pausing holds the leaf still,
  // reversing retraces it), and vertical travel tilts the fold
  // around the grab height (see dragTilt). The leaf springs
  // after the hand with a few tens of milliseconds of lag —
  // stiff enough to feel attached, loose enough that the
  // crease angle, the pivot and the paper bend (flex, from
  // the leaf's own speed) trail and overshoot like the sheet
  // in the reader's iOS curl video instead of moving as a
  // rigid card. Release commits or cancels by where the
  // finger's velocity projects the leaf, and the settle
  // spring carries that velocity home. The scroll panes have
  // touch-action: pan-y, so vertical movement scrolls the
  // text (and cancels this drag) while horizontal movement
  // turns the page.
  const hasSelection = () => {
    const sel = window.getSelection();
    return !!sel && !sel.isCollapsed && sel.toString().length > 0;
  };
  const clearSelection = () => {
    window.getSelection()?.removeAllRanges();
  };
  const selectionRects = (): DOMRect[] => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return [];
    return Array.from(sel.getRangeAt(0).getClientRects())
      .filter((rect) => rect.width > 0 && rect.height > 0);
  };
  // The native selection handles sit just outside the first
  // line's top corners and the last line's bottom corners
  // (which corner is start vs end flips with the text
  // direction, so all four are checked). A touch landing on
  // one is dragging the selection wider or narrower and is
  // never a page turn; a touch anywhere else — including on
  // the highlighted words themselves — may still swipe.
  const touchOnSelectionHandle = (x: number, y: number) => {
    const rects = selectionRects();
    const first = rects[0];
    const last = rects[rects.length - 1];
    if (!first || !last) return false;
    const dots = [
      { x: first.left, y: first.top - 6 },
      { x: first.right, y: first.top - 6 },
      { x: last.left, y: last.bottom + 6 },
      { x: last.right, y: last.bottom + 6 },
    ];
    return dots.some((dot) => Math.hypot(x - dot.x, y - dot.y) <= 24);
  };
  const touchOnSelection = (x: number, y: number) =>
    selectionRects().some((rect) =>
      x >= rect.left - 4 && x <= rect.right + 4
      && y >= rect.top - 4 && y <= rect.bottom + 4);

  // The drag loop: one write per display frame, springing the
  // leaf toward the finger's predicted position. Pointer moves
  // only record samples; writing transforms in the move event
  // painted at the touch hardware's phase against the display
  // refresh and juddered, where scrolling — compositor-paced
  // — did not. Predicting the finger ~18ms ahead along its
  // regressed horizontal velocity cancels the spring's lag
  // and the input latency together, so the leaf stays under
  // the hand. The vertical travel is never predicted: it only
  // tilts the crease, and the regressed vertical velocity is
  // noisy enough that predicting with it threw the tilt and
  // pivot — and with them the shadow — back and forth over
  // the letters while dragging up and down mid-turn. It is
  // low-passed instead (dySmooth below).
  const startDragLoop = (drag: DragState) => {
    if (drag.loopOn) return;
    drag.loopOn = true;
    drag.lastFrame = performance.now();
    const frame = (now: number) => {
      if (dragRef.current !== drag || !drag.active) {
        drag.loopOn = false;
        return;
      }
      const dt = Math.min(0.05,
        Math.max(0.001, (now - drag.lastFrame) / 1000));
      drag.lastFrame = now;
      const recent = drag.samples.filter((sample) => sample.t >= now - 110);
      const { vx } = sampleVelocity(recent);
      const clamp = (v: number, limit: number) =>
        Math.min(limit, Math.max(-limit, v));
      const predX = drag.latestX + clamp(vx * 18, 34);
      const dx = drag.baseDx + (predX - drag.startX);
      const dy = drag.baseDy + (drag.latestY - drag.startY);
      // The vertical travel the tilt and pivot actually follow:
      // low-passed with a ~60ms time constant, so touch-sample
      // jitter and quick up/down reversals ease the crease
      // around instead of snapping its shadow across the
      // letters, while a sustained drag up or down still tilts
      // the fold the full amount a breath behind the hand.
      drag.dySmooth += (dy - drag.dySmooth)
        * (1 - Math.exp(-dt / 0.06));
      const dyTilt = drag.dySmooth;
      // Direction follows the finger's signed displacement:
      // dragging back across the start flips to the other
      // page. The activation travel is subtracted (and the
      // remaining travel rescaled to the full width), so the
      // leaf lifts from flat under the finger instead of
      // jumping to where the finger already is; crossing
      // back, it settles flat through the same dead zone
      // before lifting the other way. Signed q carries the
      // spring through flat with no seam at the flip.
      const p = posRef.current;
      const dir: 1 | -1 = dx < 0 ? 1
        : dx > 0 ? -1 : (animRef.current?.dir ?? 1);
      const target = dir === 1 ? nextPos(p) : prevPos(p);
      const kind = target && p.mode === "spread"
        && target.mode === "spread" ? "curl" : "slide";
      const next: Anim = {
        dir, target: target ?? p, kind,
        settling: false, rubber: !target,
      };
      const travel = Math.max(0, Math.abs(dx) - drag.threshold);
      // At the book's ends the leaf resists like rubber: it
      // gives at first, then stiffens, and never lifts far
      // however hard it is pulled (the iOS rubber-band curve).
      const magnitude = next.rubber
        ? (travel * bodyW * 0.28) / (bodyW + 0.28 * travel) / bodyW
        : Math.min(1, travel / Math.max(1, bodyW - drag.threshold));
      const qTarget = dir === 1 ? magnitude : -magnitude;
      const prev = animRef.current;
      if (!prev || prev.dir !== next.dir || prev.kind !== next.kind
        || prev.rubber !== next.rubber
        || prev.target.spread !== next.target.spread
        || prev.target.mode !== next.target.mode
        || prev.target.part !== next.target.part
        || prev.target.sub !== next.target.sub) {
        setAnim(next);
      }
      // The crease tilts with the finger's vertical travel
      // around the grab height, the pivot itself drifting
      // with the hand. Readings slide plainly, no tilt.
      const bodyH = bodySize.h || 600;
      const pivotTarget = Math.min(bodyH + 40, Math.max(-40,
        drag.grabY + dyTilt * 0.6));
      // Springs, substepped at 240Hz so a dropped frame
      // cannot make the stiff leaf spring unstable. The leaf
      // spring is near-critically damped (attached, a breath
      // of overshoot); tilt and pivot are looser and critically
      // damped, so the crease flexes after the hand without
      // oscillating around it — the old underdamped tilt
      // (zeta 0.8) and stiff pivot (omega 30) swung the shadow
      // back and forth over the text whenever the hand
      // reversed vertically.
      const steps = Math.max(1, Math.round(dt * 240));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const qAcc = 3600 * (qTarget - drag.q)
          - 2 * 0.94 * 60 * drag.qVel;
        drag.qVel += qAcc * h;
        drag.q += drag.qVel * h;
        const tiltTarget = kind === "curl"
          ? dragTilt(dir, dyTilt, travel, Math.abs(drag.q), bodyW)
          : 0;
        const tiltAcc = 256 * (tiltTarget - drag.tilt)
          - 2 * 16 * drag.tiltVel;
        drag.tiltVel += tiltAcc * h;
        drag.tilt += drag.tiltVel * h;
        const pivotAcc = 400 * (pivotTarget - drag.pivot)
          - 2 * 20 * drag.pivotVel;
        drag.pivotVel += pivotAcc * h;
        drag.pivot += drag.pivotVel * h;
        const towardVel = dir === 1 ? drag.qVel : -drag.qVel;
        const flexTarget = clamp(towardVel * 0.016, 0.055);
        drag.flex += (flexTarget - drag.flex)
          * (1 - Math.exp(-10 * h));
      }
      const velToward = dir === 1 ? drag.qVel : -drag.qVel;
      applyProgress(next, Math.abs(drag.q), drag.tilt,
        drag.pivot, dyTilt, drag.flex, velToward);
      // Park the loop once the finger has been still and the
      // springs have settled: a held leaf needs no frame work,
      // and a drag whose pointer-up was lost must not spin a
      // rAF loop (and its transform writes) forever. The next
      // pointer move restarts it (see onPointerMove).
      if (now - drag.lastMoveAt > 150
        && Math.abs(dy - drag.dySmooth) < 0.5
        && Math.abs(drag.q - qTarget) < 0.001
        && Math.abs(drag.qVel) < 0.01
        && Math.abs(drag.tiltVel) < 0.01
        && Math.abs(drag.pivotVel) < 1) {
        drag.loopOn = false;
        return;
      }
      dragLoopRef.current = requestAnimationFrame(frame);
    };
    dragLoopRef.current = requestAnimationFrame(frame);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drawer) return;
    // No pinch gesture: a second finger landing while one is
    // already down is ignored by the drag guard below (and
    // its lift-off suppressed as a click), so two fingers can
    // neither resize the text nor turn the page; A−/A+ is the
    // only size control.
    if (dragRef.current) {
      // A second finger while one drags is ignored — unless the
      // recorded drag is stale, its pointer-up lost (system
      // gesture, selection callout, webview interruption):
      // keeping it would refuse every later touch and freeze
      // page turning for the rest of the session.
      const stale = performance.now() - dragRef.current.lastMoveAt > 1200;
      if (!stale) {
        // A second finger: ignored, and neither finger's
        // lift-off may read as an edge tap.
        if (e.pointerId !== dragRef.current.id) {
          suppressClickRef.current = Date.now();
        }
        return;
      }
      const oldDrag = dragRef.current;
      oldDrag.loopOn = false;
      cancelAnimationFrame(dragLoopRef.current);
      dragRef.current = null;
      try {
        if (bodyRef.current?.hasPointerCapture?.(oldDrag.id)) {
          bodyRef.current.releasePointerCapture(oldDrag.id);
        }
      } catch { /* capture already gone */ }
      bodyRef.current?.removeAttribute("data-turning");
      if (animRef.current && !animRef.current.settling) {
        turnStateRef.current.progress = 0;
        setAnim(null);
      }
    }
    // Words are selectable: a mouse drag selects text (page turn by
    // edge tap or arrow keys). A touch that starts on a selection
    // handle belongs to the selection, never to the page turn.
    // Any other touch that starts with a live selection — the
    // highlight Look Up, Translate or Copy leaves behind —
    // is recorded as a
    // possible page turn instead of being discarded: discarding
    // it froze page turning after every look-up, because a
    // swipe does not dismiss the highlight the way a tap does,
    // so the next swipe was discarded too, and every one after
    // it. Now the swipe clears the highlight as it activates
    // (see onPointerMove) and a tap away from the words
    // dismisses it (see endDragAt); the highlight itself, its
    // handles and the native menu are untouched until then.
    if (e.pointerType === "mouse") return;
    let fromSelection = false;
    let selectionText: string | undefined;
    let startedOnSelection = false;
    if (hasSelection()) {
      if (touchOnSelectionHandle(e.clientX, e.clientY)) {
        selectionTouchRef.current = e.pointerId;
        return;
      }
      fromSelection = true;
      selectionText = window.getSelection()?.toString();
      startedOnSelection = touchOnSelection(e.clientX, e.clientY);
    }
    const rect = bodyRef.current?.getBoundingClientRect();
    const grabY = rect ? e.clientY - rect.top : (bodySize.h || 600) / 2;
    const current = animRef.current;
    if (current?.settling) {
      // Grabbing a settling leaf takes hold of it where it
      // is: its place is read from the settle spring's
      // samples at this instant, the compositor animations
      // are cancelled, and the drag springs continue from
      // the leaf's exact displacement, tilt, bend and speed
      // — pulled back or pushed through by hand with no
      // jump in fold, crease angle or shadow.
      cancelAnimationFrame(rafRef.current);
      if (settleTimerRef.current !== null) {
        clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
      settleTokenRef.current++;
      const state = turnStateRef.current;
      const settling = settleRef.current;
      if (settling) {
        const elapsed = (performance.now() - settling.start) / 1000;
        let sample = settling.samples[settling.samples.length - 1];
        for (const candidate of settling.samples) {
          if (candidate.t >= elapsed) {
            sample = candidate;
            break;
          }
        }
        settling.animations.forEach((anim) => {
          try { anim.cancel(); } catch { /* already finished */ }
        });
        settleRef.current = null;
        if (sample) {
          state.progress = sample.x;
          state.tilt = sample.tilt;
          state.dy = sample.dy;
          state.flex = sample.flex;
          state.vel = sample.v;
          state.pivotY = settling.pivotY;
          applyProgress(current, sample.x, sample.tilt,
            settling.pivotY, sample.dy, sample.flex, sample.v);
        }
      }
      const baseDx = current.dir === 1
        ? -state.progress * bodyW
        : state.progress * bodyW;
      setAnim({ ...current, settling: false });
      const drag: DragState = {
        id: e.pointerId, startX: e.clientX, startY: e.clientY,
        baseDx, baseDy: state.dy,
        // Pivot height is grab height drifted by vertical
        // travel; back the drift out so the pivot stays put.
        grabY: state.pivotY - state.dy * 0.6,
        lastX: e.clientX, active: true, threshold: 0,
        samples: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }],
        latestX: e.clientX, latestY: e.clientY,
        dySmooth: state.dy,
        lastMoveAt: performance.now(),
        q: current.dir === 1 ? state.progress : -state.progress,
        qVel: current.dir === 1 ? state.vel : -state.vel,
        tilt: state.tilt, tiltVel: 0,
        pivot: state.pivotY, pivotVel: 0, flex: state.flex,
        loopOn: false, lastFrame: 0,
        fromSelection, selectionText, startedOnSelection,
        axis: "horizontal", downAt: performance.now(),
      };
      // Grabbing the leaf mid-settle is already a page turn,
      // so a leftover highlight goes now rather than on the
      // first move.
      if (fromSelection) clearSelection();
      bodyRef.current?.setAttribute("data-turning", "true");
      dragRef.current = drag;
      try { bodyRef.current?.setPointerCapture(e.pointerId); } catch { /* noop */ }
      startDragLoop(drag);
      return;
    }
    if (current) return;
    dragRef.current = {
      id: e.pointerId, startX: e.clientX, startY: e.clientY,
      baseDx: 0, baseDy: 0, grabY,
      lastX: e.clientX, active: false, threshold: 14,
      samples: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }],
      latestX: e.clientX, latestY: e.clientY,
      dySmooth: 0,
      lastMoveAt: performance.now(),
      q: 0, qVel: 0, tilt: 0, tiltVel: 0,
      pivot: grabY, pivotVel: 0, flex: 0,
      loopOn: false, lastFrame: 0,
      fromSelection, selectionText, startedOnSelection,
      axis: "none", downAt: performance.now(),
    };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.id) return;
    // Every point the hardware reported since the last event,
    // with its own timestamp, for the velocity regression; the
    // drag loop places the leaf each frame from the freshest
    // of them, predicted a frame ahead horizontally.
    const coalesced = e.nativeEvent.getCoalescedEvents?.() ?? [];
    const points = coalesced.length > 0 ? coalesced : [e.nativeEvent];
    for (const point of points) {
      drag.samples.push({
        x: point.clientX, y: point.clientY, t: point.timeStamp,
      });
    }
    const lastPoint = points[points.length - 1] ?? e.nativeEvent;
    const now = lastPoint.timeStamp;
    while (drag.samples.length > 2
      && (drag.samples[0]?.t ?? now) < now - 110) {
      drag.samples.shift();
    }
    drag.latestX = lastPoint.clientX;
    drag.latestY = lastPoint.clientY;
    drag.lastMoveAt = performance.now();
    drag.lastX = lastPoint.clientX;
    if (!drag.active) {
      const dx = drag.baseDx + (lastPoint.clientX - drag.startX);
      const dy = drag.baseDy + (lastPoint.clientY - drag.startY);
      // Gesture axis lock, decided by the first clear
      // movement and never revisited for this touch. Vertical
      // first is a scroll (or a selection being extended):
      // it must never lift the leaf, however much horizontal
      // drift follows — that drift, released, was turning
      // the page by itself after scrolling down. Horizontal
      // first is a page turn; vertical travel after that
      // only tilts the crease.
      if (drag.axis === "none") {
        if (Math.abs(dy) >= 12 && Math.abs(dy) >= Math.abs(dx)) {
          drag.axis = "vertical";
        } else if (Math.abs(dx) >= drag.threshold
          && Math.abs(dx) >= Math.abs(dy) * 1.35) {
          drag.axis = "horizontal";
        }
      }
      if (drag.axis !== "horizontal") {
        // A long press has turned this touch into a selection
        // (the finger held, then dragged to extend it): hand
        // the gesture over to the selection and abandon the
        // page turn. A touch that merely began with a
        // highlight already live — the leftover of Translate,
        // Look Up or Copy — keeps its chance to swipe below.
        if (hasSelection()
          && (!drag.fromSelection
            || window.getSelection()?.toString()
              !== drag.selectionText)) {
          drag.loopOn = false;
          cancelAnimationFrame(dragLoopRef.current);
          bodyRef.current?.removeAttribute("data-turning");
          dragRef.current = null;
          selectionTouchRef.current = e.pointerId;
        }
        return;
      }
      // Horizontal proved first, so this touch is a swipe
      // even if the browser already started extending the
      // leftover highlight under it (the selection text
      // changing used to abandon the turn here, and the
      // swipe dragged a huge selection across the page
      // instead). The one exception: a selection created by
      // a long press during this same touch, held long
      // enough to be deliberate, then dragged sideways to
      // extend it — that stays the selection's.
      if (!drag.fromSelection && hasSelection()
        && performance.now() - drag.downAt > 400) {
        drag.loopOn = false;
        cancelAnimationFrame(dragLoopRef.current);
        bodyRef.current?.removeAttribute("data-turning");
        dragRef.current = null;
        selectionTouchRef.current = e.pointerId;
        return;
      }
      drag.active = true;
      // While the leaf is up, text selection is locked out
      // (see theme.css): a selection starting mid-turn is
      // what froze the turn after Translate/Look Up/Copy.
      bodyRef.current?.setAttribute("data-turning", "true");
      // The swipe has proved itself horizontal: any leftover
      // highlight goes and the leaf turns under the finger,
      // instead of the highlight silently vetoing the turn.
      clearSelection();
      try { bodyRef.current?.setPointerCapture(e.pointerId); } catch { /* noop */ }
    }
    startDragLoop(drag);
  };
  const endDragAt = (
    clientX: number, clientY: number, timeStamp: number,
    cancelled: boolean, pointerId?: number,
    interrupted = false,
  ) => {
    if (selectionTouchRef.current !== null
      && (pointerId === undefined
        || selectionTouchRef.current === pointerId)) {
      selectionTouchRef.current = null;
      suppressClickRef.current = Date.now();
    }
    const drag = dragRef.current;
    dragRef.current = null;
    // Whatever ended the touch, the turning lock and any
    // pointer capture go with it — left behind, either one
    // blocks selection or swallows the next swipe.
    bodyRef.current?.removeAttribute("data-turning");
    if (drag) {
      drag.loopOn = false;
      cancelAnimationFrame(dragLoopRef.current);
      try {
        if (bodyRef.current?.hasPointerCapture?.(drag.id)) {
          bodyRef.current.releasePointerCapture(drag.id);
        }
      } catch { /* capture already gone */ }
    }
    if (!drag && animRef.current && !animRef.current.settling
      && !animRef.current.finishing) {
      turnStateRef.current.progress = 0;
      setAnim(null);
    }
    if (!drag || !drag.active) {
      // A tap that began with a highlight live dismisses the
      // highlight and nothing else — never an edge-tap turn
      // on the same tap. Tapping the highlighted words
      // themselves is left to the native menu (it may be
      // bringing Look Up back); tapping anywhere else clears
      // the highlight here rather than trusting the browser
      // to, so the next swipe is never vetoed by a highlight
      // the reader already dismissed. A cancelled touch was
      // taken by scrolling or the system, not a dismissal,
      // so the highlight survives it.
      if (drag?.fromSelection && !cancelled) {
        suppressClickRef.current = Date.now();
        // Only the highlight this touch began with is
        // dismissed: if a long press during the touch selected
        // a new word instead, that selection is the reader's
        // and stays.
        if (!drag.startedOnSelection
          && window.getSelection()?.toString()
            === drag.selectionText) {
          clearSelection();
        }
      }
      return;
    }
    suppressClickRef.current = Date.now();
    const a = animRef.current;
    if (!a) return;
    if (a.settling) {
      if (!settleRef.current) {
        turnStateRef.current.progress = 0;
        setAnim(null);
      }
      return;
    }
    const state = turnStateRef.current;
    applyProgress(a, state.progress, state.tilt, state.pivotY,
      state.dy, state.flex, state.vel);
    // Release velocity from the last ~110ms of finger travel,
    // the lift-off point included, regressed over every
    // coalesced sample. A finger that paused before lifting has
    // no recent travel and so no flick, however fast it moved
    // earlier in the drag.
    if (!cancelled) {
      drag.samples.push({ x: clientX, y: clientY, t: timeStamp });
    }
    const now = timeStamp;
    const recent = drag.samples.filter((s) => s.t >= now - 110);
    const { vx } = sampleVelocity(recent);
    // Finger velocity in progress/second, positive toward
    // completing the turn. The settle spring leaves with a
    // blend of the hand's speed and the leaf's own spring
    // speed, so the hand-off has no step in either.
    const fingerVelocity = ((a.dir === 1 ? -vx : vx) * 1000)
      / Math.max(1, bodyW);
    const velocity = cancelled
      ? state.vel
      : 0.65 * fingerVelocity + 0.35 * state.vel;
    // Commit by projection, as paging scroll views do: where
    // the leaf would coast in the next fifth of a second
    // decides. A slow drag past a third still turns; a short
    // fast flick turns; a leaf dragged most of the way but
    // flicked back hard cancels and settles home instead of
    // being dragged through against the hand.
    // Net travel decides what the gesture was, whatever the
    // leaf is doing: a touch that travelled mostly vertically
    // was a scroll and must never commit a turn on release.
    const netDx = drag.baseDx + (clientX - drag.startX);
    const netDy = drag.baseDy + (clientY - drag.startY);
    const verticalGesture = drag.axis !== "horizontal"
      || (Math.abs(netDy) > Math.abs(netDx) * 1.5
        && state.progress < 0.55);
    // A pointercancel after the axis locked horizontal — the
    // scroll pane or a leftover selection taking the gesture
    // over mid-turn — is a release, not a veto: a leaf already
    // lifted past a third lands instead of snapping home,
    // which was the repeated failed swipe after Translate.
    // An interruption (blur, backgrounding, the native sheet)
    // still settles home.
    const releaseVelocity = cancelled ? state.vel : fingerVelocity;
    const projected = state.progress + releaseVelocity * 0.2;
    const commit = !interrupted && !a.rubber && !verticalGesture
      && (!cancelled || state.progress >= 0.34)
      && (projected > 0.34
        || (state.progress > 0.55 && releaseVelocity > -0.8));
    settle(a, commit, velocity, 0, drag.tiltVel);
  };
  const endDrag = (
    e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean,
  ) => {
    endDragAt(e.clientX, e.clientY, e.timeStamp, cancelled,
      e.pointerId);
  };

  // A pointer-up that never reaches the page body — lifted over
  // the header, taken by a system gesture, the webview
  // backgrounded mid-swipe — must still end the drag. Left
  // recorded, it refused every later touch (onPointerDown
  // stands down while a drag exists) and page turning froze
  // for the rest of the session. The body's own handlers run
  // first when they do fire; these then find no drag.
  const endDragRef = useRef(endDragAt);
  endDragRef.current = endDragAt;
  useEffect(() => {
    const onUp = (e: PointerEvent) => {
      if (selectionTouchRef.current === e.pointerId) {
        selectionTouchRef.current = null;
        suppressClickRef.current = Date.now();
      }
      if (dragRef.current && e.pointerId === dragRef.current.id) {
        endDragRef.current(e.clientX, e.clientY, e.timeStamp,
          false, e.pointerId);
      }
    };
    const onCancel = (e: PointerEvent) => {
      if (selectionTouchRef.current === e.pointerId) {
        selectionTouchRef.current = null;
        suppressClickRef.current = Date.now();
      }
      if (dragRef.current && e.pointerId === dragRef.current.id) {
        endDragRef.current(e.clientX, e.clientY, e.timeStamp,
          true, e.pointerId);
      }
    };
    const onInterrupt = () => {
      const drag = dragRef.current;
      if (drag) {
        endDragRef.current(
          drag.latestX, drag.latestY, performance.now(), true,
          drag.id, true);
      }
      bodyRef.current?.removeAttribute("data-turning");
      selectionTouchRef.current = null;
      const a = animRef.current;
      if (a && !a.settling && !a.finishing && !dragRef.current) {
        turnStateRef.current.progress = 0;
        setAnim(null);
      }
    };
    // No pinch at all: iOS Safari's own pinch-zoom gesture is
    // refused too, so two fingers do nothing to the page (the
    // viewport already carries user-scalable=no).
    const onGestureStart = (e: Event) => e.preventDefault();
    document.addEventListener("gesturestart", onGestureStart);
    const onVisibility = () => {
      if (document.hidden) onInterrupt();
    };
    // The native selection callout (contextmenu), the page
    // being hidden (pagehide) and a selection appearing
    // mid-drag all take the gesture away from the page:
    // end the drag and reset the curl instead of leaving
    // it recorded against the next touch. A selection that
    // is merely the leftover highlight the touch began
    // with does not interrupt — that swipe must still turn.
    const onSelectionChange = () => {
      const drag = dragRef.current;
      if (!drag) return;
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.toString().length === 0) return;
      if (drag.active || sel.toString() !== drag.selectionText) {
        onInterrupt();
      }
    };
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("blur", onInterrupt);
    window.addEventListener("pagehide", onInterrupt);
    window.addEventListener("contextmenu", onInterrupt);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("selectionchange", onSelectionChange);
    return () => {
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("blur", onInterrupt);
      window.removeEventListener("pagehide", onInterrupt);
      window.removeEventListener("contextmenu", onInterrupt);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("selectionchange", onSelectionChange);
      document.removeEventListener("gesturestart", onGestureStart);
    };
  }, []);

  // Watchdog: if an active non-settling turn ever loses its drag
  // ref (e.g., swallowed pointerup/cancel during a native Look Up
  // or Translate sheet), clear it so turnScrollLock and invisible
  // page state can never stay frozen.
  useEffect(() => {
    if (!anim || anim.settling || anim.finishing) return;
    const id = setTimeout(() => {
      if (!dragRef.current && animRef.current
        && !animRef.current.settling && !animRef.current.finishing) {
        bodyRef.current?.removeAttribute("data-turning");
        turnStateRef.current.progress = 0;
        setAnim(null);
      }
    }, 400);
    return () => clearTimeout(id);
  }, [anim]);

  // A+/A− enlarges the type itself, in the category being read only:
  // Qorbono, Readings and the English-only and Arabic-only layouts
  // each keep their own size, restored when the layout cycles
  // back. The scroll fraction is kept, so the reader stays at
  // the same place in the text at the new size.
  const adjustSize = (dir: 1 | -1) => {
    const currentScale = mode === "reading"
      ? readingsArabic ? readingsArabicFontScale : readingsFontScale
      : englishOnly ? englishFontScale
        : arabicOnly ? arabicFontScale : qorbonoFontScale;
    const next = clampScale(+(currentScale + dir * 0.15).toFixed(2));
    if (next === currentScale) return;
    const fractions: Record<string, number> = {};
    bodyRef.current
      ?.querySelectorAll<HTMLElement>(
        `[data-scroll-key="${currentKey}"]`)
      .forEach((el) => {
        const role = el.dataset.scrollRole;
        const max = el.scrollHeight - el.clientHeight;
        if (role && !(role in fractions)) {
          fractions[role] = max > 0 ? el.scrollTop / max : 0;
        }
      });
    pendingFractionRef.current = { key: currentKey, mode, fractions };
    if (mode === "reading") {
      if (readingsArabic) setReadingsArabicFontScale(next);
      else setReadingsFontScale(next);
    }
    else if (englishOnly) setEnglishFontScale(next);
    else if (arabicOnly) setArabicFontScale(next);
    else setQorbonoFontScale(next);
  };

  // ------------------------------------------------------- measurement
  // A hidden measurer renders every pair spread the current and
  // neighbouring pages draw on at the real pane width, so each
  // aligned unit's slot height (the taller side) is known before
  // the page is shown or turned to. That is all that is measured:
  // the text itself simply scrolls, in both halves together.
  interface MeasureGroup {
    key: string;
    spreadIdx: number;
    units: RawUnit[];
    arBlocks: ReactNode[];
    enBlocks: ReactNode[];
  }

  // Memoised on what can change the measurement — the page, the
  // width/type-size signature, and text/font loading — so ordinary
  // renders (a turn starting or settling, the drawer opening) never
  // rebuild the measurer lines or re-measure them: that work
  // landed exactly at gesture start and read as lag.
  const measureGroups = useMemo<MeasureGroup[]>(() => {
    if (layout !== "bilingual") return [];
    const mk = measuredKeysRef.current;
    if (mk.sig !== sig || mk.fontsTick !== fontsTick) {
      mk.sig = sig;
      mk.fontsTick = fontsTick;
      mk.keys = new Set();
    }
    const lineBlocks = (
      lines: Line[], arabic: boolean, unitFirsts?: Set<number>,
    ): ReactNode[] =>
      lines.map((ln, i) => (
        <LineP
          key={i} line={ln} arabic={arabic} fontScale={qorbonoFontScale}
          noGap={unitFirsts?.has(i)}
        />
      ));
    const groups: MeasureGroup[] = [];
    const here: Pos = { spread, mode, part, sub };
    const wanted = new Set<number>();
    for (const p of [here, nextPagePos(here, hasGospel),
      prevPagePos(here, hasGospel)]) {
      if (!p || p.mode !== "spread") continue;
      const slices = pageSlices(p);
      if (slices) slices.forEach(([i]) => wanted.add(i));
      else wanted.add(p.spread);
    }
    for (const idx of wanted) {
      if (mk.keys.has(spreadKey(idx))) continue;
      const sp = SPREADS[idx];
      if (!sp || sp.kind !== "pair") continue;
      const ar = linesFor(idx, "ar");
      const en = linesFor(idx, "en");
      if (!ar || !en) continue;
      // Block-first lines are measured without paragraph-gap padding,
      // exactly as they render inside their slot.
      const units = alignUnits(ar, en, idx);
      const arFirsts = new Set(units.flatMap((u) => u.ar.slice(0, 1)));
      const enFirsts = new Set(units.flatMap((u) => u.en.slice(0, 1)));
      groups.push({
        key: spreadKey(idx), spreadIdx: idx, units,
        arBlocks: lineBlocks(ar, true, arFirsts),
        enBlocks: lineBlocks(en, false, enFirsts),
      });
    }
    return groups;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spread, sub, mode, part, hasGospel, sig, loadTick, fontsTick,
    layout]);

  useLayoutEffect(() => {
    const root = measurerRef.current;
    if (!root) return;
    const units: Record<string, AlignedUnit[]> = {};
    root.querySelectorAll<HTMLElement>("[data-group]").forEach((groupEl) => {
      const key = groupEl.dataset.group ?? "";
      const spec = measureGroups.find((g) => g.key === key);
      if (!spec) return;
      const heights: Record<string, number[]> = {};
      groupEl.querySelectorAll<HTMLElement>("[data-half]").forEach((halfEl) => {
        heights[halfEl.dataset.half ?? ""] = Array.from(halfEl.children)
          .map((c) => (c as HTMLElement).offsetHeight);
      });
      const arH = heights.ar ?? [];
      const enH = heights.en ?? [];
      units[key] = spec.units.map((u) => {
        const arLineH = u.ar.map((k) => arH[k] ?? 0);
        const enLineH = u.en.map((k) => enH[k] ?? 0);
        const arSum = arLineH.reduce((sum, h) => sum + h, 0);
        const enSum = enLineH.reduce((sum, h) => sum + h, 0);
        return {
          ...u, arLineH, enLineH,
          h: Math.max(arSum, enSum) + UNIT_GAP,
        };
      });
    });
    const mk = measuredKeysRef.current;
    if (mk.sig === sig && mk.fontsTick === fontsTick) {
      for (const key of Object.keys(units)) mk.keys.add(key);
    }
    // Measured spreads accumulate at one signature, so a section
    // page turned back to is already slotted; a width or type-size
    // change starts the record over. The unchanged check compares
    // only the spreads just measured — stringifying the whole
    // accumulated record on every landing grew with every page
    // visited and landed in the turn's final frame.
    setMeasured((prev) => {
      if (prev.sig !== sig) return { sig, units };
      const changed = Object.entries(units).some(([key, next]) =>
        JSON.stringify(prev.units[key]) !== JSON.stringify(next));
      return changed
        ? { sig, units: { ...prev.units, ...units } }
        : prev;
    });
    // Only when the groups themselves change (spread, width, type
    // size, text/font load) — never on a turn or drawer render.
  }, [measureGroups, sig, fontsTick]);

  // Restore scroll positions whenever a screen mounts: the current
  // page, the page underneath a turn, and the mirrored leaf all show
  // the text where the reader left it; a page never visited (or
  // jumped to from Contents) starts at the top.
  // Keyed on which stack is mounted, not the anim object: the
  // settling/finishing transitions mount no new screen, and
  // re-running this then wrote scroll positions across every
  // copy of the page in the landing frame.
  const animStackKey = anim
    ? `${anim.dir}:${anim.kind}:${posKeyOf(anim.target)}:${anim.rubber}`
    : "";
  useLayoutEffect(() => {
    bodyRef.current
      ?.querySelectorAll<HTMLElement>("[data-scroll-key]")
      .forEach((el) => {
        const want = scrollMapRef.current.get(
          `${el.dataset.scrollKey}:${el.dataset.scrollRole}`) ?? 0;
        if (Math.abs(el.scrollTop - want) <= 0.5) return;
        el.scrollTop = want;
        if (el.dataset.scrollRole === "pair") {
          writePairTransform(el, el.scrollTop);
        }
      });
  }, [animStackKey, spread, sub, mode, part, writePairTransform]);

  // After A+/A−, put the reader back at the same fraction of the
  // text once the new type size has been measured.
  useLayoutEffect(() => {
    const pending = pendingFractionRef.current;
    if (!pending) return;
    // The bilingual Qorbono waits for the aligned units to be
    // re-measured at the new size; the single-language layouts
    // and readings have no measurement, restore at once.
    if (layout === "bilingual" && pending.mode === "spread"
      && measured.sig !== sig) return;
    pendingFractionRef.current = null;
    bodyRef.current
      ?.querySelectorAll<HTMLElement>(
        `[data-scroll-key="${pending.key}"]`)
      .forEach((el) => {
        const role = el.dataset.scrollRole ?? "";
        const fraction = pending.fractions[role];
        if (fraction === undefined) return;
        const max = el.scrollHeight - el.clientHeight;
        el.scrollTop = fraction * Math.max(0, max);
        if (role === "pair") writePairTransform(el, el.scrollTop);
        scrollMapRef.current.set(`${pending.key}:${role}`, el.scrollTop);
      });
  }, [measured, sig, qorbonoFontScale, readingsFontScale, englishFontScale, arabicFontScale, layout, writePairTransform]);

  // Search jump: scroll so the found English line is at the top of
  // the English half (or the English-only page), the Arabic half
  // locked to the same position. In Arabic only, scroll to the
  // Arabic line of the aligned unit the found line belongs to.
  useEffect(() => {
    const pending = pendingLineRef.current;
    if (!pending || mode !== "spread") return;
    const slices = pageSlices(pos);
    const onPage = slices
      ? slices.some(([sp]) => sp === pending.spread)
      : pending.spread === spread;
    if (!onPage) return;
    if (layout === "bilingual") {
      const pairSpreads = slices
        ? slices.map(([sp]) => sp)
        : SPREADS[spread]?.kind === "pair" ? [spread] : [];
      if (pairSpreads.some((sp) => !measured.units[spreadKey(sp)])) {
        return;
      }
    }
    const lineKey = `${pending.spread}:${pending.line}`;
    const driver = bodyRef.current?.querySelector<HTMLElement>(
      `[data-scroll-key="${currentKey}"][data-scroll-role="pair"]`);
    if (driver) {
      const pair = driver.closest("[data-pair]");
      const lineEl = pair?.querySelector<HTMLElement>(
        `[data-en-line="${lineKey}"]`);
      const viewport = lineEl?.closest<HTMLElement>(
        "[data-scroll-viewport]");
      if (!lineEl || !viewport) return;
      pendingLineRef.current = null;
      const jump = () => {
        const delta = lineEl.getBoundingClientRect().top
          - viewport.getBoundingClientRect().top;
        driver.scrollTop = Math.max(0, driver.scrollTop + delta - 16);
        writePairTransform(driver, driver.scrollTop);
        scrollMapRef.current.set(`${currentKey}:pair`, driver.scrollTop);
      };
      jump();
      requestAnimationFrame(() => {
        if (!lineEl.isConnected) return;
        const delta = lineEl.getBoundingClientRect().top
          - viewport.getBoundingClientRect().top;
        if (Math.abs(delta - 16) > 2) jump();
      });
      return;
    }
    const role = arabicOnly ? "ar" : "en";
    const pane = bodyRef.current?.querySelector<HTMLElement>(
      `[data-scroll-key="${currentKey}"][data-scroll-role="${role}"]`);
    // The cover and front matter have no Arabic and show as
    // printed in every layout, so their found line is English
    // even in Arabic only.
    let targetSelector = `[data-en-line="${lineKey}"]`;
    if (arabicOnly && SPREADS[pending.spread]?.kind === "pair") {
      const ar = linesFor(pending.spread, "ar");
      const en = linesFor(pending.spread, "en");
      if (!ar || !en) return;
      const units = alignUnits(ar, en, pending.spread);
      const unit = units.find(
        (u) => u.en.includes(pending.line) && u.ar.length > 0)
        ?? units.find(
          (u) => (u.en[0] ?? Infinity) > pending.line
            && u.ar.length > 0)
        ?? [...units].reverse().find((u) => u.ar.length > 0);
      const arIdx = unit?.ar[0];
      if (arIdx === undefined) return;
      targetSelector = `[data-ar-line="${pending.spread}:${arIdx}"]`;
    }
    const lineEl = pane?.querySelector<HTMLElement>(targetSelector);
    if (!pane || !lineEl) return;
    pendingLineRef.current = null;
    const delta = lineEl.getBoundingClientRect().top
      - pane.getBoundingClientRect().top;
    pane.scrollTop += delta - 16;
    scrollMapRef.current.set(`${currentKey}:${role}`, pane.scrollTop);
  }, [spread, sub, mode, measured, highlight, loadTick, currentKey,
    layout, writePairTransform]);

  // ------------------------------------------------------------ render
  const renderPos = (p: Pos): ReactNode => {
    const key = posKeyOf(p);
    // Each screen renders at its own category's size — including the
    // page underneath a turn, which may be the other category.
    const fontScale = p.mode === "reading"
      ? readingsArabic ? readingsArabicFontScale : readingsFontScale
      : englishOnly ? englishFontScale
        : arabicOnly ? arabicFontScale : qorbonoFontScale;
    const highlightKey = highlight
      ? `${highlight.spread}:${highlight.line}` : null;
    if (p.mode === "reading") {
      const blocks = readingsArabic
        ? readingBlocksAr(day.label, p.part, readingsAr, fontScale)
        : readingBlocks(day.label, p.part, readings, fontScale);
      return (
        <div
          className="scroll-pane h-full bg-white"
          data-scroll-key={key}
          data-scroll-role="reading"
          ref={scrollPaneRef}
          role="region"
          aria-label={p.part === 0 ? "Epistle reading" : "Gospel reading"}
        >
          <div className="mx-auto max-w-2xl px-4 pb-10 pt-2">
            {blocks.map((b) => b.node)}
          </div>
        </div>
      );
    }
    const section = pageSection(p);
    const slices = section
      ? sectionSlices(section.svc, section.sub) : null;
    const sp = SPREADS[p.spread] ?? SPREADS[0]!;
    if (arabicOnly) {
      // Arabic alone: the same section pages as the other
      // layouts, scrolled within the page. Section slices are
      // English-line coordinates, so a section's Arabic lines
      // are the Arabic of the aligned units the slice cuts —
      // the same cut the bilingual halves make, Arabic cut at
      // the corresponding fraction where a boundary falls
      // inside a unit, the calligraphic title and the Syriac
      // Qadishat/entrance lines standing as they do there.
      // Outside the services the whole Arabic page shows.
      if (sp.kind === "divider" && !slices) {
        // The divider's Arabic title is the restored
        // calligraphic crop, alone as the English title is
        // alone in English only.
        const crops = TITLES[String(p.spread)] ?? [];
        return (
          <div
            className="flex h-full flex-col items-center justify-center bg-white px-8 text-center"
            role="region"
            aria-label={fixApostrophes(
              sp.title ?? sp.section ?? "Divider")}
          >
            <p className="text-[var(--accent)]" aria-hidden>✠</p>
            {crops.map((c) => (
              <img
                key={c.file}
                src={TITLE_URLS[c.file]}
                alt=""
                draggable={false}
                className="mt-5 select-none"
                style={{
                  width: `${Math.min(100, c.wFrac * 130 * Math.min(fontScale, 1.5))}%`,
                  aspectRatio: `${c.w} / ${c.h}`,
                }}
              />
            ))}
          </div>
        );
      }
      const nodes: ReactNode[] = [];
      let firstLine = true;
      if (!slices && sp.kind !== "pair") {
        // Cover and front matter have no Arabic in the book;
        // they show as printed, as the readings stay English
        // in every layout.
        const en = linesFor(p.spread, "en");
        if (!en) {
          nodes.push(
            <p key="loading" className="py-16 text-center text-base text-[var(--dim)]">
              Loading text…
            </p>);
        } else {
          en.forEach((ln, i) => {
            const lineKey = `${p.spread}:${i}`;
            nodes.push(
              <div
                key={`en-${i}`}
                data-en-line={lineKey}
                className={highlightKey === lineKey
                  ? "rounded bg-[var(--panel)]" : undefined}
              >
                <LineP
                  line={ln} arabic={false} fontScale={fontScale}
                  noGap={firstLine}
                />
              </div>);
            firstLine = false;
          });
          if (sp.kind === "front") {
            linesFor(p.spread, "ar")?.forEach((ln, i) => {
              nodes.push(
                <LineP
                  key={`facing-${i}`} line={ln} arabic={false}
                  fontScale={fontScale}
                />);
            });
          }
        }
        return (
          <div
            className="scroll-pane h-full bg-white"
            data-scroll-key={key}
            data-scroll-role="ar"
            ref={scrollPaneRef}
            role="region"
            aria-label="English text"
          >
            <div className="mx-auto max-w-2xl px-4 pb-12 pt-3">
              {nodes}
            </div>
          </div>
        );
      }
      const arSlices: [number, number, number][] = slices
        ?? [[p.spread, 0, 9999]];
      for (const [sliceSpread, from, to] of arSlices) {
        const ar = linesFor(sliceSpread, "ar");
        const en = linesFor(sliceSpread, "en");
        if (!ar || (slices && !en)) {
          nodes.push(
            <p key={`loading-${sliceSpread}`} dir="ltr" className="py-16 text-center text-base text-[var(--dim)]">
              Loading text…
            </p>);
          continue;
        }
        const units = en ? alignUnits(ar, en, sliceSpread) : [];
        // A searched English line highlights its unit's Arabic.
        const highlighted = new Set<number>(
          highlight?.spread === sliceSpread
            ? units.find((u) => u.en.includes(highlight.line))?.ar
              ?? []
            : []);
        let indices: number[];
        if (!slices) {
          indices = ar.map((_, i) => i);
        } else {
          indices = [];
          let addedForSlice = 0;
          for (const unit of units) {
            const enIdx = unit.en.filter((i) => i >= from && i < to);
            if (unit.en.length > 0 && enIdx.length === 0) continue;
            if (unit.en.length === 0) {
              // An Arabic-only unit at the page top (the
              // restored calligraphic title) belongs to the
              // section that opens the page; any other stands
              // with the unit before it.
              if (from > 1 || addedForSlice > 0) continue;
            }
            let arIdx = unit.ar;
            if (enIdx.length < unit.en.length && unit.en.length > 0) {
              const first = unit.en[0]!;
              const a0 = Math.round(unit.ar.length
                * Math.max(0, from - first) / unit.en.length);
              const a1 = Math.max(a0, Math.round(unit.ar.length
                * Math.min(unit.en.length, to - first)
                / unit.en.length));
              arIdx = unit.ar.slice(a0, a1);
            }
            indices.push(...arIdx);
            addedForSlice++;
          }
        }
        for (const lineIdx of indices) {
          const ln = ar[lineIdx];
          if (!ln) continue;
          nodes.push(
            <div
              key={`${sliceSpread}-${lineIdx}-${nodes.length}`}
              data-ar-line={`${sliceSpread}:${lineIdx}`}
              className={highlighted.has(lineIdx)
                ? "rounded bg-[var(--panel)]" : undefined}
            >
              <LineP
                line={ln} arabic fontScale={fontScale}
                noGap={firstLine}
              />
            </div>);
          firstLine = false;
        }
      }
      if (nodes.length === 0) {
        nodes.push(
          <p key="none" dir="ltr" className="py-16 text-center text-base text-[var(--dim)]">
            No Arabic text on this page.
          </p>);
      }
      return (
        <div
          className="scroll-pane h-full bg-white"
          data-scroll-key={key}
          data-scroll-role="ar"
          ref={scrollPaneRef}
          role="region"
          aria-label={section
            ? SECTION_TITLES[section.sub] : "Arabic text"}
        >
          <div
            dir="rtl" lang="ar"
            className="mx-auto max-w-2xl px-4 pb-12 pt-3 text-right"
          >
            {nodes}
          </div>
        </div>
      );
    }

    if (englishOnly) {
      // English alone: the section's slices scrolled within the
      // page, running heads dropped; outside the services the
      // printed English page the same way.
      if (sp.kind === "divider" && !slices) {
        return (
          <div className="flex h-full flex-col items-center justify-center bg-white px-8 text-center">
            <p className="text-[var(--accent)]" aria-hidden>✠</p>
            <h2
              className="mt-4 font-bold leading-snug text-[var(--accent)]"
              style={{ fontSize: 30 * fontScale }}
            >
              {fixApostrophes(sp.title ?? sp.section ?? "")}
            </h2>
          </div>
        );
      }
      const enSlices: [number, number, number][] = slices
        ?? [[p.spread, sp.printed ? 1 : 0, 9999]];
      let firstLine = true;
      const nodes: ReactNode[] = [];
      for (const [sliceSpread, from, to] of enSlices) {
        const lines = linesFor(sliceSpread, "en");
        if (!lines) {
          nodes.push(
            <p key={`loading-${sliceSpread}`} className="py-16 text-center text-base text-[var(--dim)]">
              Loading text…
            </p>);
          continue;
        }
        lines.slice(from, to).forEach((ln, i) => {
          const lineIdx = from + i;
          const lineKey = `${sliceSpread}:${lineIdx}`;
          nodes.push(
            <div
              key={`${sliceSpread}-${lineIdx}-${nodes.length}`}
              data-en-line={lineKey}
              className={highlightKey === lineKey
                ? "rounded bg-[var(--panel)]" : undefined}
            >
              <LineP
                line={ln} arabic={false} fontScale={fontScale}
                noGap={firstLine}
              />
            </div>);
          firstLine = false;
        });
      }
      // Front matter: the facing page is English too, following on.
      if (!slices && sp.kind === "front") {
        const facing = linesFor(p.spread, "ar");
        facing?.forEach((ln, i) => {
          nodes.push(
            <LineP
              key={`facing-${i}`} line={ln} arabic={false}
              fontScale={fontScale}
            />);
        });
      }
      return (
        <div
          className="scroll-pane h-full bg-white"
          data-scroll-key={key}
          data-scroll-role="en"
          ref={scrollPaneRef}
          role="region"
          aria-label={section
            ? SECTION_TITLES[section.sub] : "English text"}
        >
          <div className="mx-auto max-w-2xl px-4 pb-12 pt-3">
            {nodes}
          </div>
        </div>
      );
    }

    if (slices && section) {
      // Bilingual section page: the aligned units of every
      // spread the section draws on, cut at the section's
      // boundaries and concatenated, so the halves scroll in
      // lockstep through the whole section exactly as they did
      // through one printed spread.
      const arAll: Line[] = [];
      const enAll: Line[] = [];
      const enKeys: string[] = [];
      const unitsAll: AlignedUnit[] = [];
      let ready = true;
      for (const [sliceSpread, from, to] of slices) {
        const ar = linesFor(sliceSpread, "ar");
        const en = linesFor(sliceSpread, "en");
        const units = measured.units[spreadKey(sliceSpread)];
        if (!ar || !en || !units) { ready = false; break; }
        const arOff = arAll.length;
        const enOff = enAll.length;
        arAll.push(...ar);
        enAll.push(...en);
        en.forEach((_, i) => enKeys.push(`${sliceSpread}:${i}`));
        let addedForSlice = 0;
        for (const unit of units) {
          const enIdx = unit.en.filter((i) => i >= from && i < to);
          if (unit.en.length > 0 && enIdx.length === 0) continue;
          if (unit.en.length === 0) {
            // An Arabic-only unit at the page top (the restored
            // calligraphic title) belongs to the section that
            // opens the page; any other stands with the unit
            // before it, already shown or already passed.
            if (from > 1 || addedForSlice > 0) continue;
          }
          let arIdx = unit.ar;
          let arHeights = unit.arLineH;
          if (enIdx.length < unit.en.length && unit.en.length > 0) {
            // A unit cut by the boundary: the Arabic is cut at
            // the corresponding fraction, so neither half is
            // shown twice or lost.
            const first = unit.en[0]!;
            const a0 = Math.round(unit.ar.length
              * Math.max(0, from - first) / unit.en.length);
            const a1 = Math.max(a0, Math.round(unit.ar.length
              * Math.min(unit.en.length, to - first) / unit.en.length));
            arIdx = unit.ar.slice(a0, a1);
            arHeights = unit.arLineH.slice(a0, a1);
          }
          const enHeights = enIdx.map(
            (i) => unit.enLineH[unit.en.indexOf(i)] ?? 0);
          const whole = enIdx.length === unit.en.length
            && arIdx.length === unit.ar.length;
          unitsAll.push({
            ar: arIdx.map((i) => i + arOff),
            en: enIdx.map((i) => i + enOff),
            arLineH: arHeights,
            enLineH: enHeights,
            h: whole ? unit.h : Math.max(
              arHeights.reduce((sum, h) => sum + h, 0),
              enHeights.reduce((sum, h) => sum + h, 0)) + UNIT_GAP,
          });
          addedForSlice++;
        }
      }
      if (ready) {
        return (
          <PairPage
            key={key}
            scrollKey={key}
            units={unitsAll}
            arLines={arAll}
            enLines={enAll}
            enLineKeys={enKeys}
            fontScale={fontScale}
            highlightKey={highlight
              && slices.some(([s]) => s === highlight.spread)
              ? highlightKey : null}
            bodyH={bodySize.h}
            bodyW={bodyW}
            initialScroll={scrollMapRef.current.get(`${key}:pair`) ?? 0}
            onScrollPos={recordPairScroll}
          />
        );
      }
      // Until text and measurement land, the halves show plainly.
      const arSpreads = [...new Set(slices.map(([s]) => s))];
      return (
        <div className="flex h-full flex-col bg-white">
          <div
            className="scroll-pane relative min-h-0 flex-1 basis-0 bg-white"
            data-scroll-key={key}
            data-scroll-role="ar"
            ref={scrollPaneRef}
            role="region"
            aria-label="Arabic text"
          >
            {arSpreads.map((s) => (
              <ArabicLines
                key={s} lines={linesFor(s, "ar")} fontScale={fontScale}
              />
            ))}
          </div>
          <div
            aria-hidden
            className="pointer-events-none relative z-10 flex h-[18px] shrink-0 select-none items-center justify-center bg-white"
          >
            <div className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-[var(--accent)]" />
            <span className="relative bg-white px-2 text-[11px] leading-none text-[var(--accent)]">
              ✠
            </span>
          </div>
          <div
            className="scroll-pane relative min-h-0 flex-1 basis-0 bg-white"
            data-scroll-key={key}
            data-scroll-role="en"
            ref={scrollPaneRef}
            role="region"
            aria-label="English text"
          >
            <div className="mx-auto max-w-2xl px-4 pb-8 pt-4">
              {slices.flatMap(([sliceSpread, from, to]) => {
                const lines = linesFor(sliceSpread, "en");
                if (!lines) return [];
                return lines.slice(from, to).map((ln, i) => (
                  <div
                    key={`${sliceSpread}-${from + i}`}
                    data-en-line={`${sliceSpread}:${from + i}`}
                  >
                    <LineP line={ln} arabic={false} fontScale={fontScale} />
                  </div>
                ));
              })}
            </div>
          </div>
        </div>
      );
    }

    if (sp.kind === "divider") {
      // The divider's Arabic title is calligraphy (an image mask in
      // the PDF), restored as a crop above the English title, as the
      // printed divider gives both.
      const crops = TITLES[String(p.spread)] ?? [];
      return (
        <div className="flex h-full flex-col items-center justify-center bg-white px-8 text-center">
          <p className="text-[var(--accent)]" aria-hidden>✠</p>
          {crops.map((c) => (
            <img
              key={c.file}
              src={TITLE_URLS[c.file]}
              alt=""
              draggable={false}
              className="mt-5 select-none"
              style={{
                width: `${Math.min(100, c.wFrac * 130 * Math.min(fontScale, 1.5))}%`,
                aspectRatio: `${c.w} / ${c.h}`,
              }}
            />
          ))}
          <h2
            className="mt-4 font-bold leading-snug text-[var(--accent)]"
            style={{ fontSize: 30 * fontScale }}
          >
            {fixApostrophes(sp.title ?? sp.section ?? "")}
          </h2>
        </div>
      );
    }
    if (sp.kind === "cover" || sp.kind === "last") {
      const en = linesFor(p.spread, "en");
      return (
        <div
          className="scroll-pane h-full bg-white"
          data-scroll-key={key}
          data-scroll-role="full"
          ref={scrollPaneRef}
        >
          <EnglishLines lines={en} fontScale={fontScale} />
        </div>
      );
    }
    const front = sp.kind === "front";
    const topLines = front ? linesFor(p.spread, "en") : linesFor(p.spread, "ar");
    const bottomLines = front ? linesFor(p.spread, "ar") : linesFor(p.spread, "en");
    // Aligned units: the same units in both halves, each unit in a
    // slot of identical height above and below the divider, so the
    // halves scroll in lockstep and corresponding Arabic and English
    // stay at the same relative position. Until measurement lands
    // (first frame / text still loading) the halves show their lines
    // plainly. The front-matter spread (two sequential English pages)
    // scrolls each half on its own.
    const aligned = front
      ? undefined
      : measured.units[spreadKey(p.spread)];
    if (!front && aligned && topLines && bottomLines) {
      return (
        <PairPage
          key={key}
          scrollKey={key}
          units={aligned}
          arLines={topLines}
          enLines={bottomLines}
          enLineKeys={bottomLines.map((_, i) => `${p.spread}:${i}`)}
          fontScale={fontScale}
          highlightKey={highlight?.spread === p.spread
            ? highlightKey : null}
          bodyH={bodySize.h}
          bodyW={bodyW}
          initialScroll={scrollMapRef.current.get(`${key}:pair`) ?? 0}
          onScrollPos={recordPairScroll}
        />
      );
    }
    return (
      <div className="flex h-full flex-col bg-white">
        <div
          className="scroll-pane relative min-h-0 flex-1 basis-0 bg-white"
          data-scroll-key={key}
          data-scroll-role="ar"
          ref={scrollPaneRef}
          role="region"
          aria-label={front ? "English text, page 2" : "Arabic text"}
        >
          {front ? (
            <EnglishLines lines={topLines} fontScale={fontScale} />
          ) : (
            <ArabicLines lines={topLines} fontScale={fontScale} />
          )}
        </div>
        {/* Fixed ornamental separator between the halves: a red line
            with a cross at its centre. Not draggable, no handle; the
            scrolling halves move under it. */}
        <div
          aria-hidden
          className="pointer-events-none relative z-10 flex h-[18px] shrink-0 select-none items-center justify-center bg-white"
        >
          <div className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-[var(--accent)]" />
          <span className="relative bg-white px-2 text-[11px] leading-none text-[var(--accent)]">
            ✠
          </span>
        </div>
        <div
          className="scroll-pane relative min-h-0 flex-1 basis-0 bg-white"
          data-scroll-key={key}
          data-scroll-role="en"
          ref={scrollPaneRef}
          role="region"
          aria-label={front ? "English text, page 3" : "English text"}
        >
          <EnglishLines
            lines={bottomLines}
            fontScale={fontScale}
            lineKeys={bottomLines?.map((_, i) => `${p.spread}:${i}`)}
            highlightKey={front ? null : highlightKey}
          />
        </div>
      </div>
    );
  };

  // Page nodes are memoised so drag/settle frames (which only rewrite
  // transforms on the turn layers) never re-render the page text.
  const currentNode = useMemo(
    () => renderPos(pos),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [spread, mode, part, sub, measured, readings, qorbonoFontScale, readingsFontScale, highlight,
      loadTick, dayIndex, bodySize.h, layout, englishFontScale, arabicFontScale,
      readingsArabic, readingsAr, readingsArabicFontScale],
  );
  // Adjacent pages are pre-created (their text and unit heights are
  // already loaded/measured for the neighbours), so starting a
  // turn mounts a ready element instead of rendering a page mid-gesture.
  const nextTarget = nextPos(pos);
  const prevTarget = prevPos(pos);
  const nextNode = useMemo(
    () => (nextTarget ? renderPos(nextTarget) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nextTarget?.spread, nextTarget?.mode, nextTarget?.part, nextTarget?.sub,
      measured, readings, qorbonoFontScale, readingsFontScale, highlight, loadTick, dayIndex, bodySize.h,
      layout, englishFontScale, arabicFontScale,
      readingsArabic, readingsAr, readingsArabicFontScale],
  );
  const prevNode = useMemo(
    () => (prevTarget ? renderPos(prevTarget) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [prevTarget?.spread, prevTarget?.mode, prevTarget?.part, prevTarget?.sub,
      measured, readings, qorbonoFontScale, readingsFontScale, highlight, loadTick, dayIndex, bodySize.h,
      layout, englishFontScale, arabicFontScale,
      readingsArabic, readingsAr, readingsArabicFontScale],
  );
  const targetNode = !anim
    ? null
    : anim.rubber
      ? currentNode
      : anim.dir === 1
        ? nextNode ?? currentNode
        : prevNode ?? currentNode;
  stackNodesRef.current = { current: currentNode, target: targetNode };

  // The measurer's DOM, memoised with its groups: reconciling
  // the hidden lines on every render (a turn starting,
  // settling, the drawer) was main-thread work in the gesture's way.
  const measurerNode = useMemo(() => (
    <div
      ref={measurerRef}
      aria-hidden
      className="pointer-events-none invisible fixed top-0 select-none"
      style={{ width: bodyW, left: -10000 }}
    >
      {measureGroups.map((g) => (
        <div key={g.key} data-group={g.key}>
          <div
            data-half="ar" dir="rtl" lang="ar"
            className="mx-auto px-4 text-right"
            style={{ width: Math.min(bodyW, 672) }}
          >
            {g.arBlocks}
          </div>
          <div data-half="en" className="mx-auto max-w-2xl px-4">
            {g.enBlocks}
          </div>
        </div>
      ))}
    </div>
  ), [measureGroups, bodyW]);

  // While a committing leaf settles, the target page is what
  // is on screen; the label names it at once instead of
  // lagging on the section being left until the spring ends.
  const indicatorPos = anim?.commit
    && (anim.settling || anim.finishing) ? anim.target : pos;
  const indicatorSection = pageSection(indicatorPos);
  const indicator = indicatorPos.mode === "reading"
    ? (indicatorPos.part === 0 ? "Epistle" : "Gospel")
    : indicatorSection
      ? indicatorSection.sub < 6
        ? `${SECTION_TITLES[indicatorSection.sub]} · ${indicatorSection.sub + 1}/6`
        : "Homily"
      : SPREADS[indicatorPos.spread]?.printed
        ? `p. ${SPREADS[indicatorPos.spread]?.printed}` : "";
  // Hold every page copy's scroll while the stack is up (see
  // turnScrollLock); set during render so the copies the
  // stack mounts in this same commit are locked from birth.
  turnScrollLock = anim !== null;

  return (
    <div className="pb-safe fixed inset-0 flex flex-col overflow-hidden bg-white text-[var(--text)]">
      {/* Header — the Qurbono/Readings switch centred, the
          EN+AR / EN / AR layout button at the top left, A−/A+
          text size at the top right. Today's feast lives at
          the top of Contents; a small floating ☰ at the bottom
          left of the page opens it. */}
      <header className="pt-safe shrink-0 touch-none select-none border-b border-[var(--border)] bg-white">
        <div className="relative flex items-center justify-center px-1 py-1">
          {/* Layout switch, the size of the A−/A+ buttons:
              shows the layout in use — EN+AR for the bilingual
              halves, EN for English only, AR for Arabic only —
              and each tap cycles to the next, keeping the
              place. */}
          <div className="absolute left-1 top-1/2 flex -translate-y-1/2 items-center">
            <ControlButton
              label={layout === "bilingual"
                ? "English and Arabic. Tap for English only"
                : layout === "english"
                  ? "English only. Tap for Arabic only"
                  : "Arabic only. Tap for English and Arabic"}
              onClick={() => {
                cancelTurnFx();
                setAnim(null);
                setLayout(
                  layout === "bilingual" ? "english"
                    : layout === "english" ? "arabic" : "bilingual");
              }}
            >
              {layout === "bilingual" ? "EN+AR"
                : layout === "english" ? "EN" : "AR"}
            </ControlButton>
          </div>
          <QurbonoReadingsSwitch
            value={mode === "reading" ? "readings" : "qurbono"}
            onChange={selectMode}
            size="header"
          />
          <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
            <ControlButton
              label={mode === "reading"
                ? "Reduce readings text size"
                : englishOnly
                  ? "Reduce English-only text size"
                  : arabicOnly
                    ? "Reduce Arabic-only text size"
                    : "Reduce Qurbono text size"}
              onClick={() => adjustSize(-1)}
            >
              A−
            </ControlButton>
            <ControlButton
              label={mode === "reading"
                ? "Enlarge readings text size"
                : englishOnly
                  ? "Enlarge English-only text size"
                  : arabicOnly
                    ? "Enlarge Arabic-only text size"
                    : "Enlarge Qurbono text size"}
              onClick={() => adjustSize(1)}
            >
              A+
            </ControlButton>
          </div>
        </div>
      </header>

      {/* Scrolling page. Scroll down within the page; swipe left/right
          to turn to the next printed page. No banner, no edge arrows —
          only the faintest page-edge shading, like the edge of a leaf
          at rest. Tapping an edge still turns the page (invisible
          fallback, with the arrow keys). */}
      <div
        ref={bodyRef}
        className={`page-surface relative min-h-0 flex-1 overflow-hidden bg-white ${anim ? "turning" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endDrag(e, false)}
        onPointerCancel={(e) => endDrag(e, true)}
        onLostPointerCapture={(e) => endDrag(e, true)}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          if (Date.now() - suppressClickRef.current < 350) return;
          if (hasSelection()) return;
          const rect = bodyRef.current?.getBoundingClientRect();
          if (!rect) return;
          const x = e.clientX - rect.left;
          if (x < 28) turn(-1);
          else if (x > rect.width - 28) turn(1);
        }}
      >
        {/* The resting page, always mounted in this wrapper: a
            turn overlays its stack on top, and at landing the
            wrapper's page swaps to the landed one underneath
            the frozen stack, so lifting the stack reveals the
            same DOM already painted instead of remounting the
            page in the open. While the leaf is moving the
            resting copy is invisible — it is a fourth full page
            of text under an opaque stack, and rasterising it
            through every turn is memory and GPU work the phone
            feels as a freeze; it reappears for the finishing
            frames, when it must paint beneath the frozen stack. */}
        <div
          className={`absolute inset-0 bg-white ${
            anim ? "pointer-events-none" : ""} ${
            anim && !anim.finishing ? "invisible" : ""}`}
          aria-hidden={anim ? true : undefined}
        >
          {currentNode}
        </div>
        {anim && (
          <TurnStack
            anim={anim}
            width={bodyW}
            progress={turnStateRef.current.progress}
            tilt={turnStateRef.current.tilt}
            pivotY={turnStateRef.current.pivotY}
            flex={turnStateRef.current.flex}
            stackRef={turnStackRef}
            current={anim.finishing && frozenStackRef.current
              ? frozenStackRef.current.current : currentNode}
            target={anim.finishing && frozenStackRef.current
              ? frozenStackRef.current.target : targetNode}
          />
        )}

        {/* Page-edge shading at rest: a soft shadow where the leaf
            meets the next page, no buttons or arrows. */}
        {(!anim || anim.finishing) && (
          <>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[26px]"
              style={{
                background: "linear-gradient(90deg, rgba(60,35,30,0.055), rgba(60,35,30,0.035) 32%, rgba(60,35,30,0.018) 58%, rgba(60,35,30,0.006) 82%, transparent)",
              }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[26px]"
              style={{
                background: "linear-gradient(270deg, rgba(60,35,30,0.07), rgba(60,35,30,0.045) 32%, rgba(60,35,30,0.022) 58%, rgba(60,35,30,0.007) 82%, transparent)",
              }}
            />
          </>
        )}


        {indicator && (
          <p className="pointer-events-none absolute bottom-1.5 left-1/2 z-30 -translate-x-1/2 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.12)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--dim)]">
            {indicator}
          </p>
        )}

        {/* Contents opener: the one piece of the old upper
            banner that cannot live inside Contents itself.
            Small and floating at the bottom left, clear of the
            centred page indicator; its pointer events stop
            here so a tap or drag on it never turns the page. */}
        {/* Readings language: English or Arabic, never
            together. Shows the language in use — EN or
            عربي — and each tap switches, keeping the day
            and the Epistle/Gospel place. Only on the
            readings screens; the Qurbono layouts keep
            their own header button. */}
        {mode === "reading" && (
          <button
            type="button"
            aria-label={readingsArabic
              ? "Arabic readings. Tap for English readings"
              : "English readings. Tap for Arabic readings"}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setReadingsArabic(!readingsArabic)}
            className="absolute bottom-2 right-2 z-30 flex h-10 min-w-10 touch-none select-none items-center justify-center rounded-full border border-[var(--border)] bg-white/95 px-2.5 text-sm font-semibold text-[var(--accent)] shadow-[0_1px_6px_rgba(0,0,0,0.16)] active:bg-[var(--panel)]"
          >
            {readingsArabic ? (
              <span lang="ar" dir="rtl">عربي</span>
            ) : "EN"}
          </button>
        )}

        <button
          type="button"
          aria-label="Contents"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            cancelTurnFx();
            setAnim(null);
            setDrawer("toc");
          }}
          className="absolute bottom-2 left-2 z-30 flex h-10 w-10 touch-none select-none items-center justify-center rounded-full border border-[var(--border)] bg-white/95 text-lg text-[var(--accent)] shadow-[0_1px_6px_rgba(0,0,0,0.16)] active:bg-[var(--panel)]"
        >
          ☰
        </button>
      </div>

      {/* Hidden measurer for aligned unit slot heights. */}
      {measurerNode}

      {drawer === "toc" && (
        <ContentsDrawer
          onClose={() => setDrawer(null)}
          onJump={(i) => { goSpread(i); }}
          onJumpReadings={(i) => { goReadings(i); }}
          currentService={currentSection?.svc
            ?? (mode === "reading"
              ? SERVICES.find((svc) => svc.epistle === spread) ?? null
              : null)}
          currentSub={mode === "reading" ? 5 : sub}
          onJumpSection={(svc, sectionSub) => {
            goSection(svc, sectionSub);
          }}
          onSearch={(query) => { setSearchQuery(query); setDrawer("search"); }}
          currentSpread={spread}
          currentDay={dayIndex}
          todayDay={todayIndex}
          today={today}
          onOpenToday={goTodayQurbono}
          inReadings={mode === "reading"}
        />
      )}
      {drawer === "search" && (
        <SearchDrawer
          initialQuery={searchQuery}
          onClose={() => setDrawer(null)}
          onJumpSpread={(index, line) => {
            setHighlight(line !== null ? { spread: index, line } : null);
            pendingLineRef.current = line !== null
              ? { spread: index, line } : null;
            goSpread(index, true, line);
          }}
          onJumpReading={(dayIdx, p) => { goReadings(dayIdx, p); }}
        />
      )}
    </div>
  );
}

// One Qorbono spread, Arabic above the ornamental divider and
// English below, scrolling together smoothly.
//
// The halves themselves never scroll. The page is one native
// scroller whose only tall content is a spacer; the two halves sit
// in a sticky full-height wrapper pinned inside it, so the text
// itself is the touch surface — a long press selects words
// natively (Look Up / Translate / Copy), a vertical drag scrolls
// with the system's own momentum and rubber-banding, and a
// horizontal drag still reaches the page turn. A passive scroll
// listener moves both halves' contents by transform in the scroll
// event itself — compositor work only, no scrollTop write into
// the other half, no echo handler, no DOM queries or layout reads
// per scroll event, and nothing that disturbs a live selection.
// Even that trailed a fast flick: scroll events reach JavaScript
// after the compositor has already moved, so at speed the halves
// advanced in visible steps while slow scrolling felt fine. Where
// scroll-driven animations exist (Safari 26, Chrome), the halves
// instead move by a CSS animation on the scroller's own timeline
// (see .pair-content in theme.css) — the same compositor pass as
// the momentum, no JavaScript in the loop — and the scroll handler
// only records the place. The event writes below remain the
// fallback, snapped to the physical pixel grid so the text does
// not shimmer at a subpixel offset. The
// spacer height makes the scroll range exactly the content's
// overflow past one half: content height (identical in both
// halves, unit slot by unit slot) plus one half plus the
// divider, minus the full-page height. Corresponding units
// therefore stay aligned under the divider at every position,
// exactly as with two synced panes. Units render in full up
// front — content-visibility was tried and its render-on-approach
// landed mid-momentum as a hitch, worst in the Arabic half.
const SCROLL_TIMELINE =
  typeof CSS !== "undefined" &&
  CSS.supports("animation-timeline: --pair") &&
  CSS.supports("scroll-timeline: --pair block");

function PairPage({
  scrollKey, units, arLines, enLines, enLineKeys, fontScale,
  highlightKey, bodyH, bodyW, initialScroll, onScrollPos,
}: {
  scrollKey: string;
  units: AlignedUnit[];
  arLines: Line[];
  enLines: Line[];
  // "spread:line" for each English line, so a searched line can
  // be found and highlighted across a section's spreads.
  enLineKeys: string[];
  fontScale: number;
  highlightKey: string | null;
  bodyH: number;
  bodyW: number;
  initialScroll: number;
  onScrollPos: (key: string, top: number) => void;
}) {
  const driverRef = useRef<HTMLDivElement>(null);
  const arContentRef = useRef<HTMLDivElement>(null);
  const enContentRef = useRef<HTMLDivElement>(null);
  const initialRef = useRef(initialScroll);
  // This copy's held scroll position while a turn is up (see
  // turnScrollLock): updated by every unlocked scroll, so the
  // lock holds the copy exactly where the reader left it.
  const heldTopRef = useRef(initialScroll);

  // With scroll-driven animations the compositor moves the halves
  // (theme.css .pair-content); JavaScript transform writes would
  // only cost a style recalc per scroll event and lose to the
  // animation anyway, so they are skipped entirely.
  const applyTop = useCallback((top: number) => {
    if (SCROLL_TIMELINE) return;
    const transform = `translate3d(0, ${-snapPx(top)}px, 0)`;
    if (arContentRef.current) {
      arContentRef.current.style.transform = transform;
    }
    if (enContentRef.current) {
      enContentRef.current.style.transform = transform;
    }
  }, []);

  // Land where the reader left this page, before first paint.
  useLayoutEffect(() => {
    const driver = driverRef.current;
    if (driver) driver.scrollTop = initialRef.current;
    heldTopRef.current = driver
      ? driver.scrollTop : initialRef.current;
    applyTop(heldTopRef.current);
  }, [applyTop]);

  useEffect(() => {
    const driver = driverRef.current;
    if (!driver) return;
    // Fallback path: both halves move in the scroll event itself
    // rather than a following rAF, so the text trails the finger
    // and the momentum curve by as little as JavaScript allows.
    // With scroll-driven animations applyTop is a no-op and this
    // handler only records the place.
    const onScroll = () => {
      const top = driver.scrollTop;
      if (turnScrollLock) {
        // A copy of this page is turning: hold position, and
        // never record — the browser autoscrolling one copy
        // for a selection, or a vertical drag scrolling the
        // copy under the finger, desynced the copies/halves
        // and corrupted the place the landing restores.
        if (Math.abs(top - heldTopRef.current) > 0.5) {
          driver.scrollTop = heldTopRef.current;
          applyTop(heldTopRef.current);
        }
        return;
      }
      heldTopRef.current = top;
      onScrollPos(scrollKey, top);
      applyTop(top);
    };
    driver.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      driver.removeEventListener("scroll", onScroll);
    };
  }, [scrollKey, onScrollPos, applyTop]);

  // Content height is the same in both halves: top padding, the unit
  // slots, bottom padding. The spacer adds back one half and the
  // divider so the scroll range equals the halves' overflow.
  const contentH = 16 + units.reduce((sum, u) => sum + u.h, 0) + 32;
  const halfH = Math.max(0, (bodyH - 18) / 2);
  const spacerH = bodyH > 0 ? contentH + halfH + 18 : contentH;
  // The scroller's full travel; the scroll-driven animation maps
  // its progress onto exactly this distance (see theme.css).
  const pairRange = Math.max(0, contentH - halfH);
  const initialTransform = `translate3d(0, ${-snapPx(initialScroll)}px, 0)`;

  const unitNodes = (arabic: boolean): ReactNode[] =>
    units.map((unit, ui) => {
      return (
        <div key={ui} style={{ minHeight: unit.h }}>
          {arabic
            ? unit.ar.map((i, j) => {
              const ln = arLines[i];
              if (!ln) return null;
              return (
                <LineP
                  key={i} line={ln} arabic fontScale={fontScale}
                  noGap={j === 0}
                />
              );
            })
            : unit.en.map((i, j) => {
            const ln = enLines[i];
            if (!ln) return null;
            return (
              <div
                key={i}
                data-en-line={enLineKeys[i]}
                className={
                  highlightKey !== null && highlightKey === enLineKeys[i]
                    ? "rounded bg-[var(--panel)]"
                    : undefined}
              >
                <LineP
                  line={ln} arabic={false} fontScale={fontScale}
                  noGap={j === 0}
                />
              </div>
            );
          })}
        </div>
      );
    });

  return (
    <div
      ref={driverRef}
      className="pair-driver scroll-pane relative h-full bg-white outline-none"
      data-pair={scrollKey}
      data-scroll-key={scrollKey}
      data-scroll-role="pair"
    >
      {/* The halves, pinned in view while the spacer below scrolls
          past. The wrapper sits above the spacer so touches land on
          the text: long-press selection, vertical scroll and the
          horizontal page turn all start on the words themselves. */}
      <div
        className={`sticky top-0 z-10 flex flex-col bg-white ${bodyH > 0 ? "" : "h-full"}`}
        style={bodyH > 0 ? { height: bodyH } : undefined}
      >
        <div
          className="relative min-h-0 flex-1 basis-0 overflow-hidden bg-white [contain:paint]"
          role="region"
          aria-label="Arabic text"
          data-scroll-viewport="ar"
        >
          {/* Real Arabic text, right-to-left, rewrapping inside
              the half as A+/A− scales the letters — the same
              treatment as the English half below. */}
          <div className="h-full" dir="rtl">
            {/* will-change promotes the column so the compositor
                moves its tiles with the scroll transform instead of
                repainting the text on the main thread each frame;
                tiling still discards what is far from the half's
                window. Without it the scroll dropped frames. */}
            <div
              ref={arContentRef}
              dir="rtl"
              lang="ar"
              data-scroll-content="ar"
              className="pair-content mx-auto px-4 pb-8 pt-4 text-right"
              style={{
                transform: initialTransform,
                backfaceVisibility: "hidden",
                willChange: "transform",
                width: Math.min(bodyW, 672),
                "--pair-range": `${pairRange}px`,
              } as CSSProperties}
            >
              {unitNodes(true)}
            </div>
          </div>
        </div>
        {/* Fixed ornamental separator between the halves: a red line
            with a cross at its centre. Not draggable, no handle; the
            scrolling halves move under it. */}
        <div
          aria-hidden
          className="pointer-events-none relative z-10 flex h-[18px] shrink-0 select-none items-center justify-center bg-white"
        >
          <div className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-[var(--accent)]" />
          <span className="relative bg-white px-2 text-[11px] leading-none text-[var(--accent)]">
            ✠
          </span>
        </div>
        <div
          className="relative min-h-0 flex-1 basis-0 overflow-hidden bg-white [contain:paint]"
          role="region"
          aria-label="English text"
          data-scroll-viewport="en"
        >
          <div
            ref={enContentRef}
            data-scroll-content="en"
            className="pair-content mx-auto max-w-2xl px-4 pb-8 pt-4"
            style={{
              transform: initialTransform,
              backfaceVisibility: "hidden",
              willChange: "transform",
              "--pair-range": `${pairRange}px`,
            } as CSSProperties}
          >
            {unitNodes(false)}
          </div>
        </div>
      </div>
      {/* The spacer that gives the page its scroll range. Empty and
          behind the pinned halves; it never takes a touch. */}
      <div
        aria-hidden
        style={{ height: Math.max(0, spacerH - bodyH) }}
      />
    </div>
  );
}

// Page-turn stack. The fold sweeps with the finger's horizontal
// travel and tilts, damped, with its vertical travel around the
// grab height (see turnGeometry/dragTilt) — a straight swipe is
// the plain perpendicular turn, one straight fold, the back of
// the leaf showing faint mirrored text, the next page revealed
// underneath. Every layer is opaque — solid paper backgrounds,
// no drop-shadow filters, no see-through leaf; only the fold
// shading is a translucent gradient laid over solid paper.
// Geometry is written straight to each layer's own transform by
// role (data-turn), so the leaf pauses, reverses and flips
// direction with the drag and a frame touches nothing else.
// Readings use a plain slide that follows the finger the same
// way, no turn.
//
// Smoothness: nothing in the stack repaints while it moves. The
// leaf's front and back are clipped by nested transform windows
// (ClipWindow) rather than a clip-path whose polygon changed
// every frame and repainted the full page text with it — the
// windows shear, so even the tilted fold is transform-only —
// and every shadow is a fixed-width gradient strip painted once
// and carried by transform, rather than a full-screen gradient
// whose stops were anchored to the fold and repainted across
// the whole page each frame. A frame of the turn is the
// compositor moving layers.
function ClipWindow({ role, dir, geom, width, zIndex, children }: {
  // Shows only the part of the children on one side of a tilted
  // edge (the fold, or the free edge for the nested window): the
  // outer box is sheared so its border lies on the edge line and
  // clips there; the inner box counter-shears by the exact
  // inverse so the children stay in screen coordinates. The box
  // extends CLIP_PAD past the page on each side so the sheared
  // far edge never intrudes at a corner; the children sit in a
  // page-sized wrapper offset by that pad. Both moves are
  // transforms, written by role (see turnLayerStyle), so the
  // clip sweeps and tilts without repainting what it clips.
  // Nesting two windows gives the flap its band between fold
  // and free edge.
  role: string;
  dir: 1 | -1;
  geom: TurnGeom;
  width: number;
  zIndex?: number;
  children: ReactNode;
}) {
  return (
    <div
      data-turn={`${role}Outer`}
      className="absolute inset-y-0 overflow-hidden will-change-transform"
      style={{
        left: -CLIP_PAD,
        width: width + 2 * CLIP_PAD,
        transform: turnLayerStyle(`${role}Outer`, dir, geom, width).transform,
        transformOrigin: "0 0",
        zIndex,
      }}
    >
      <div
        data-turn={`${role}Inner`}
        className="absolute inset-0 will-change-transform"
        style={{
          transform: turnLayerStyle(`${role}Inner`, dir, geom, width).transform,
          transformOrigin: "0 0",
        }}
      >
        <div
          className="absolute inset-y-0"
          style={{ left: CLIP_PAD, width }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

// One band of turn shading: a fixed-width eased gradient, painted
// once, carried by transform (sheared along its fold/free line)
// and faded by the shade envelope so it grows as the leaf lifts
// and settles away as it lands. The falloffs ease through
// several stops — a two-stop linear gradient bands and ends in a
// visible edge — and peak a few pixels from the fold or free
// edge rather than ruling a hard line on it.
function ShadeStrip({ role, dir, geom, pageWidth, width, background, zIndex }: {
  role: string;
  dir: 1 | -1;
  geom: TurnGeom;
  pageWidth: number;
  width: number;
  background: string;
  zIndex?: number;
}) {
  const style = turnLayerStyle(role, dir, geom, pageWidth);
  return (
    <div
      aria-hidden
      data-turn={role}
      className="pointer-events-none absolute inset-y-0 left-0"
      style={{
        width, background, zIndex,
        transform: style.transform,
        transformOrigin: "0 0",
        opacity: style.opacity,
        willChange: "transform, opacity",
      }}
    />
  );
}

function TurnStack({
  anim, width, progress, tilt, pivotY, flex, stackRef,
  current, target,
}: {
  anim: Anim; width: number; progress: number;
  tilt: number; pivotY: number; flex: number;
  stackRef: React.RefObject<HTMLDivElement | null>;
  current: ReactNode; target: ReactNode;
}) {
  const geom = turnGeometry(anim.dir, progress, width, tilt, pivotY, flex);
  if (anim.kind === "slide") {
    const next = anim.dir === 1;
    return (
      <div
        ref={stackRef}
        className="absolute inset-0 select-none overflow-hidden bg-white [contain:paint]"
      >
        <div className="absolute inset-0 bg-white">{target}</div>
        <div
          data-turn="leaf"
          className="absolute inset-0 bg-white will-change-transform"
          style={{
            transform: turnLayerStyle("leaf", anim.dir, geom, width).transform,
          }}
        >
          {current}
          {/* Shadow cast by the sliding leaf's trailing edge: a
              feathered strip riding the leaf, faded by the same
              lift envelope as the curl's shading. */}
          <div
            aria-hidden
            data-turn="leafShade"
            className={`pointer-events-none absolute inset-y-0 w-16 ${
              next ? "right-0" : "left-0"}`}
            style={{
              transform: next ? "translateX(100%)" : "translateX(-100%)",
              opacity: turnLayerStyle("leafShade", anim.dir, geom, width).opacity,
              willChange: "opacity",
              background: `linear-gradient(${next ? 90 : 270}deg, rgba(50,30,25,0.14), rgba(50,30,25,0.09) 16px, rgba(50,30,25,0.04) 36px, transparent 64px)`,
            }}
          />
        </div>
      </div>
    );
  }

  const next = anim.dir === 1;
  // Paper bend along the fold. Each gradient is drawn
  // once in its strip with the peak at the strip's fold/free edge;
  // the mirrored direction reuses the same stops at 270deg, which
  // lays them from the opposite edge. The shadow on the page
  // underneath falls on the revealed side of the fold and feathers
  // out over ~180px; the front of the leaf highlights, then curves
  // away into shadow at the fold; the back is lit near its lifted
  // free edge and darkens into the fold.
  const toward = next ? 90 : 270;
  const underShade =
    `linear-gradient(${toward}deg, rgba(50,30,25,0.10), rgba(50,30,25,0.15) 7px, rgba(50,30,25,0.125) 18px, rgba(50,30,25,0.085) 36px, rgba(50,30,25,0.052) 62px, rgba(50,30,25,0.028) 96px, rgba(50,30,25,0.012) 134px, transparent 180px)`;
  const frontBend =
    `linear-gradient(${toward}deg, transparent, rgba(255,255,255,0.025) 46px, rgba(255,255,255,0.08) 92px, rgba(255,255,255,0.125) 128px, rgba(255,255,255,0.075) 152px, rgba(50,30,25,0.03) 164px, rgba(50,30,25,0.085) 174px, rgba(50,30,25,0.135) 180px)`;
  const flapFoldShade =
    `linear-gradient(${toward}deg, transparent, rgba(50,30,25,0.02) 52px, rgba(50,30,25,0.055) 96px, rgba(50,30,25,0.11) 128px, rgba(50,30,25,0.17) 150px)`;
  const flapFreeShade =
    `linear-gradient(${toward}deg, rgba(50,30,25,0.09), rgba(255,255,255,0.10) 14px, rgba(255,255,255,0.19) 36px, rgba(255,255,255,0.10) 70px, rgba(255,255,255,0.025) 108px, transparent 150px)`;
  const freeEdgeShade =
    `linear-gradient(${toward}deg, transparent, rgba(50,30,25,0.035) 14px, rgba(50,30,25,0.085) 28px, rgba(50,30,25,0.11) 34px, rgba(255,255,255,0.5) 36px, rgba(255,255,255,0.10) 38px, rgba(50,30,25,0.03) 46px, transparent 72px)`;
  const foldValley =
    "linear-gradient(90deg, transparent, rgba(50,30,25,0.03) 10px, rgba(50,30,25,0.085) 16px, rgba(50,30,25,0.12) 20px, rgba(50,30,25,0.085) 24px, rgba(50,30,25,0.03) 30px, transparent 40px)";
  // Strip placements (in turnLayerStyle): a strip whose gradient
  // peaks at its right edge ends on the fold/free edge; one
  // peaking at its left edge starts there. Direction flips which
  // is which.
  const strip = {
    dir: anim.dir, geom, pageWidth: width,
  };

  return (
    <div
      ref={stackRef}
      className="absolute inset-0 select-none overflow-hidden bg-white [contain:paint]"
    >
      {/* Page underneath, shadowed near the fold. */}
      <div className="absolute inset-0 bg-white">
        {target}
        <ShadeStrip
          {...strip} role="underShade" width={180}
          background={underShade}
        />
      </div>
      {/* Front of the turning leaf, clipped at the fold. Solid
          paper, bending into shadow as it reaches the fold. */}
      <ClipWindow
        role="front" dir={anim.dir} geom={geom} width={width} zIndex={10}
      >
        <div className="absolute inset-0 bg-white">
          {current}
          <ShadeStrip
            {...strip} role="frontShade" width={180}
            background={frontBend}
          />
        </div>
      </ClipWindow>
      {/* Back of the leaf: the band between fold and free edge,
          solid paper, faint text reflected across the fold line
          so it travels with the leaf. */}
      <ClipWindow
        role="flap" dir={anim.dir} geom={geom} width={width} zIndex={20}
      >
        <ClipWindow role="flap2" dir={anim.dir} geom={geom} width={width}>
          <div className="absolute inset-0 bg-[#f8f4f1]">
            <div
              aria-hidden
              data-turn="mirror"
              className="absolute inset-0 opacity-[0.18] will-change-transform"
              style={{
                transform: turnLayerStyle(
                  "mirror", anim.dir, geom, width).transform,
                transformOrigin: "0 0",
              }}
            >
              {current}
            </div>
            <ShadeStrip
              {...strip} role="flapFoldShade" width={150}
              background={flapFoldShade}
            />
            <ShadeStrip
              {...strip} role="flapFreeShade" width={150}
              background={flapFreeShade}
            />
          </div>
        </ClipWindow>
      </ClipWindow>
      {/* Lifted free edge: a hairline of light where the leaf's
          edge catches it, travelling with the edge, its shadow
          spread wide and faint so it feathers instead of ruling
          a line. */}
      <ShadeStrip
        {...strip} role="freeEdgeShade" width={72}
        background={freeEdgeShade}
        zIndex={30}
      />
      {/* Fold edge: one straight fold line, shaded as a soft
          valley across ~40px rather than a ruled line. */}
      <ShadeStrip
        {...strip} role="foldShade" width={40}
        background={foldValley}
        zIndex={30}
      />
    </div>
  );
}

// The Qurbono/Readings segmented switch, one control used in both
// places: full width in Contents, compact and centred in the
// header (A−/A+ sits at the header's top right), the same small
// type and height in both. Same red pill either way — the
// selected half solid red with white text, the other white with
// red text.
function QurbonoReadingsSwitch({ value, onChange, size }: {
  value: "qurbono" | "readings";
  onChange: (next: "qurbono" | "readings") => void;
  size: "header" | "contents";
}) {
  const half = (next: "qurbono" | "readings", label: string) => (
    <button
      type="button"
      aria-label={size === "header" ? `Show ${label}` : label}
      aria-pressed={value === next}
      onClick={() => onChange(next)}
      className={`flex-1 font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]/60 ${
        "py-1.5 text-[12px]"} ${
        value === next
          ? "bg-[var(--accent)] text-white"
          : "bg-white text-[var(--accent)] active:bg-[var(--panel)]"}`}
    >
      {label}
    </button>
  );
  return (
    <div
      className={`flex shrink-0 overflow-hidden rounded-full border border-[var(--accent)] bg-white ${
        size === "header" ? "w-[140px]" : "w-full"}`}
      role="group"
      aria-label={size === "header" ? "Qurbono or Readings" : "Contents category"}
    >
      {half("qurbono", "Qurbono")}
      {half("readings", "Readings")}
    </div>
  );
}

// ------------------------------------------------------------------ pieces
function ControlButton({ label, onClick, pressed, children }: {
  label: string; onClick: () => void; pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="min-w-9 rounded-full px-1.5 py-1 text-[15px] font-semibold text-[var(--accent)] active:bg-[var(--panel)]"
    >
      {children}
    </button>
  );
}

function Runs({ runs, baseSize, spaced, arabic }: {
  runs: Run[]; baseSize: number; spaced?: boolean; arabic?: boolean;
}) {
  // Arabic sizes follow the printed hierarchy the way the English
  // column's do: body (printed 24/25) at base, speaker labels (23)
  // and rubrics (21) a step down, small rubrics (18) smaller still,
  // headings (30) larger. Arabic is never italicised and never
  // letter-spaced — either breaks the joining of the letters.
  const runSize = (size: number): number => {
    if (!arabic) {
      // Size 14 is the small oo of the waw prefix in the Hymn
      // of Transfer transliteration, printed smaller than the
      // line around it; no extracted English run is that small.
      return size >= 27 ? baseSize * 1.25
        : size <= 14 ? baseSize * 0.62
        : size <= 19 ? baseSize * 0.88 : baseSize;
    }
    if (size >= 30) return baseSize * 1.28;
    if (size >= 24) return baseSize;
    if (size >= 23) return baseSize * 0.94;
    if (size >= 21) return baseSize * 0.88;
    if (size >= 18) return baseSize * 0.78;
    return baseSize * 0.72;
  };
  return (
    <>
      {runs.map((r, i) => (
        <span
          key={i}
          // Syriac (Qadishat, entrance, institution): Serto face,
          // a step larger than the Arabic body size because the
          // Serto glyphs sit smaller on the same point size, at
          // the regular weight the book prints (weight 600 was
          // tried for the qoph's tail against the waw's circle
          // and read too bold against the original PDF). Still
          // selectable text scaling with A+/A− like the Arabic.
          lang={r.syr ? "syr" : undefined}
          dir={r.syr ? "rtl" : undefined}
          className={r.red ? "text-[var(--accent)]" : undefined}
          style={{
            fontWeight: r.bold ? 700 : 400,
            fontStyle: !arabic && r.italic ? "italic" : "normal",
            letterSpacing: arabic ? "normal" : undefined,
            fontSize: runSize(r.size) * (r.syr ? 1.12 : 1),
          }}
        >
          {spaced && arabic && !r.syr
            ? <>
                {i > 0 && r.sp ? " " : ""}
                {arabicBracketNodes(fixArabicBrackets(
                  joinSplitArabicWords(fixApostrophes(r.t))))}
              </>
            : spaced
              ? `${i > 0 && r.sp ? " " : ""}${fixApostrophes(r.t)}`
              : `${fixApostrophes(r.t)}${i < runs.length - 1 && !/^[.,;:!?…)\]]/.test(runs[i + 1]?.t ?? "") ? " " : ""}`}
        </span>
      ))}
    </>
  );
}

// One sense-line. Gap is padding (not margin) so the measurer's
// offsetHeight includes it.
function LineP({ line, arabic, fontScale, noGap }: {
  line: Line; arabic: boolean; fontScale: number;
  // First line of an aligned unit: the slot already separates it from
  // the unit above, so its paragraph-gap padding would only push the
  // glyphs down inside the slot and misalign them against the other
  // half, whose first line may carry no gap.
  noGap?: boolean;
}) {
  const base = (arabic ? 19.5 : 16.5) * fontScale;
  const centered = line.align === "center";
  if (line.img) {
    // Restored calligraphic title, centred at its printed width
    // relative to the column, growing with A+/A− like the type.
    // The only Arabic image left: in the PDF it is an image mask,
    // not text.
    return (
      <p style={{ textAlign: "center", lineHeight: 1 }}>
        <img
          src={line.img}
          alt=""
          draggable={false}
          className="inline-block select-none"
          style={{
            width: `${Math.min(100, (line.wFrac ?? 0.5) * 100 * Math.min(fontScale, 1.6))}%`,
            aspectRatio: `${line.imgW ?? 1} / ${line.imgH ?? 1}`,
          }}
        />
      </p>
    );
  }
  return (
    <p
      style={{
        paddingTop: line.gap && !noGap ? base * (arabic ? 0.7 : 0.9) : 0,
        paddingRight: arabic && !centered
          ? `${Math.min(line.indent ?? 0, 60)}%` : 0,
        paddingLeft: !arabic && !centered
          ? `${Math.min(line.indent ?? 0, 60)}%` : 0,
        textAlign: centered ? "center" : arabic ? "right" : "left",
        // 1.85 gives the printed tashkeel room above and below the
        // line; words are never broken across lines.
        lineHeight: arabic ? 1.85 : 1.45,
        wordBreak: arabic ? "normal" : undefined,
        overflowWrap: arabic ? "normal" : undefined,
      }}
    >
      <Runs
        runs={line.runs}
        baseSize={base}
        arabic={arabic}
        spaced={arabic || line.runs.some((r) => r.sp)}
      />
    </p>
  );
}

// The Arabic half before alignment measurement lands (and on
// front-matter-style screens): the same text lines the aligned
// pair shows, right-to-left in Amiri, selectable and rewrapping
// as A+/A− scales the letters, exactly like the English half.
function ArabicLines({ lines, fontScale }: {
  lines: Line[] | null; fontScale: number;
}) {
  if (lines === null) {
    return <p className="px-6 py-16 text-center text-base text-[var(--dim)]">Loading text…</p>;
  }
  if (lines.length === 0) {
    return <p className="px-6 py-16 text-center text-base text-[var(--dim)]">No Arabic text on this page.</p>;
  }
  return (
    <div dir="rtl">
      <div
        dir="rtl" lang="ar"
        className="mx-auto max-w-2xl px-4 pb-8 pt-4 text-right"
      >
        {lines.map((ln, i) => (
          <LineP key={i} line={ln} arabic fontScale={fontScale} />
        ))}
      </div>
    </div>
  );
}

function EnglishLines({ lines, fontScale, lineKeys, highlightKey }: {
  lines: Line[] | null; fontScale: number;
  lineKeys?: string[];
  highlightKey?: string | null;
}) {
  if (lines === null) {
    return <p className="px-6 py-16 text-center text-base text-[var(--dim)]">Loading text…</p>;
  }
  return (
    <div className="mx-auto max-w-2xl px-4 pb-8 pt-4">
      {lines.map((ln, i) => {
        return (
          <div
            key={i}
            data-en-line={lineKeys?.[i]}
            className={highlightKey != null && highlightKey === lineKeys?.[i]
              ? "rounded bg-[var(--panel)]" : undefined}
          >
            <LineP line={ln} arabic={false} fontScale={fontScale} />
          </div>
        );
      })}
    </div>
  );
}

// Readings presented as the original lectionary PDFs present them
// (Old Testament, Epistles and Gospels lectionaries, checked
// 2026-12-26): black small-caps day heading centred, citation in
// black with its title in red centred on the same line, introduction,
// salutation, justified Times body, closing after a blank line, and
// any printed note after the closing. No type label and no ornament
// — the originals have neither. The day name itself stays the
// calendar's (the user's standing rule); the citation titles are the
// originals' (scripts/clean_readings.py restored the ones the
// combined data had dropped). Sense-lines from the combined
// lectionary are joined back into the originals' paragraphs, with
// line-break hyphens removed (understand-ing -> understanding).
// Old Testament readings keep the original book's straight quotes;
// Epistles and Gospels keep their curly quotes.
const READING_FONT = '"Times New Roman", Times, serif';

function splitCitation(citation: string): { ref: string; title: string } {
  const c = fixApostrophes(citation).replace(/\s+/g, " ").trim();
  const m = c.match(
    /^(.+?\d+:\d+[a-z]?(?:\s*[-–]\s*(?:\d+:)?\d+[a-z]?)?(?:\s*,\s*\d+[a-z]?(?:\s*[-–]\s*(?:\d+:)?\d+[a-z]?)?)*)\s+(.+)$/);
  if (m) return { ref: m[1]!.replace(/:\s+/, ":"), title: m[2]! };
  const chapterless = c.match(/^(\S+ \d+-\d+)\s+(.+)$/);
  if (chapterless) return { ref: chapterless[1]!, title: chapterless[2]! };
  const glued = c.match(/^(.+?\d+:\d+-\d+)([A-Z].*)$/);
  if (glued) return { ref: glued[1]!, title: glued[2]! };
  return { ref: c, title: "" };
}

function straightQuotes(text: string): string {
  return text
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
}

// Join sense-lines into one paragraph's runs, preserving red rubrics
// and bold/italic. A line-break hyphen before a lowercase letter is
// the printed justification hyphen and joins without a space.
function joinLines(lines: Line[], ot: boolean): Run[] {
  const out: Run[] = [];
  lines.forEach((ln, li) => {
    ln.runs.forEach((run, ri) => {
      let t = fixApostrophes(run.t);
      if (ot) t = straightQuotes(t);
      if (li > 0 && ri === 0 && out.length > 0) {
        const prev = out[out.length - 1]!;
        if (prev.t.endsWith("-") && /^[a-z]/.test(t)) {
          prev.t = prev.t.slice(0, -1);
        } else if (!/^[.,;:!?…)\]]/.test(t)) {
          t = ` ${t}`;
        }
      } else if (ri > 0 && !/^[.,;:!?…)\]]/.test(t)) {
        t = ` ${t}`;
      }
      const last = out[out.length - 1];
      if (last && last.red === run.red && last.bold === run.bold
        && last.italic === run.italic) {
        last.t += t;
      } else {
        out.push({ ...run, t });
      }
    });
  });
  return out;
}

function ReadingRuns({ runs, base }: { runs: Run[]; base: number }) {
  return (
    <>
      {runs.map((r, i) => (
        <span
          key={i}
          className={r.red ? "text-[var(--accent)]" : undefined}
          style={{
            fontWeight: r.bold ? 700 : 400,
            fontStyle: r.italic ? "italic" : "normal",
            fontSize: base,
          }}
        >
          {r.t}
        </span>
      ))}
    </>
  );
}

interface ReadingPara {
  kind: "intro" | "salutation" | "body" | "closing" | "note";
  lines: Line[];
}

function readingParagraphs(r: Reading): ReadingPara[] {
  const texts = r.lines.map((ln) => lineText(ln).trim());
  const closingAt = texts.findIndex((t) =>
    t.startsWith("Praise be to God always")
    || t.startsWith("This is the truth. Peace be with you."));
  // A citation line duplicated inside the lines (Great Friday
  // Gospel) is dropped; the citation is rendered above.
  const citeNorm = r.citation.replace(/\s+/g, " ").trim();
  const kept = r.lines.filter((_ln, j) =>
    !(j < 4 && texts[j]!.replace(/\s+/g, " ") === citeNorm));
  const main = closingAt >= 0
    ? kept.slice(0, kept.length - (r.lines.length - closingAt))
    : kept;
  const mainTexts = main.map((ln) => lineText(ln).trim());
  const paras: ReadingPara[] = [];
  let i = 0;
  if (r.type === "G") {
    // Introduction ("Let us be attentive ... as recorded by ..."),
    // then the salutation line ("The Apostle John writes:", "The
    // Lord Jesus says:", ...) where the original gives one, then
    // the body. A note before the introduction ("Both of the
    // following gospels are proclaimed.") stays as a note.
    const introAt = mainTexts.findIndex((t) =>
      t.startsWith("Let us be attentive"));
    const introEnd = mainTexts.findIndex((t) =>
      t.includes("as recorded by"));
    if (introAt > 0) {
      paras.push({ kind: "note", lines: main.slice(0, introAt) });
    }
    if (introAt >= 0 && introEnd >= introAt) {
      paras.push({ kind: "intro", lines: main.slice(introAt, introEnd + 1) });
      i = introEnd + 1;
      const sal = mainTexts[i] ?? "";
      if (/^(The (Apostle|Evangelist|Evengelist|Lord Jesus|Apostles)\b.*(writes|says|said)\b.*:|At that time Jesus said:|Again Jesus (spoke to them, saying|said to them):|Jesus cried aloud:)$/.test(sal)) {
        paras.push({ kind: "salutation", lines: main.slice(i, i + 1) });
        i++;
      }
    }
  } else {
    // Introduction ends with the red rubric "Pause for the blessing,
    // then read:"; "Brothers and Sisters:" / "Beloved:" follows as
    // its own line where the original gives it. Passion Week
    // readings are proclaimed without introduction or conclusion:
    // their first line is the introduction or the note saying so.
    const rubricAt = mainTexts.findIndex((t) => t.includes("then read"));
    if (rubricAt >= 0) {
      paras.push({ kind: "intro", lines: main.slice(0, rubricAt + 1) });
      i = rubricAt + 1;
    } else if (/^(A Reading|A reading|The Reading today)\b/.test(mainTexts[0] ?? "")) {
      paras.push({ kind: "intro", lines: main.slice(0, 1) });
      i = 1;
    }
    const sal = mainTexts[i] ?? "";
    if (/^(Brothers and Sisters:|Beloved:)$/.test(sal)) {
      paras.push({ kind: "salutation", lines: main.slice(i, i + 1) });
      i++;
    }
  }
  if (i < main.length) {
    paras.push({ kind: "body", lines: main.slice(i) });
  }
  if (closingAt >= 0) {
    paras.push({ kind: "closing", lines: r.lines.slice(closingAt, closingAt + 1) });
    if (closingAt + 1 < r.lines.length) {
      paras.push({ kind: "note", lines: r.lines.slice(closingAt + 1) });
    }
  }
  return paras;
}

function readingBlocks(
  dayLabel: string, part: 0 | 1,
  readings: Reading[] | null, fontScale: number,
): { node: ReactNode; keep: boolean }[] {
  const base = 18.5 * fontScale;
  const blocks: { node: ReactNode; keep: boolean }[] = [];
  let k = 0;
  const dayHeading = (first: boolean) => (
    <h2
      key={k++}
      className="text-center font-bold text-[var(--text)]"
      style={{
        fontFamily: READING_FONT,
        fontVariant: "small-caps",
        fontSize: base * 0.98,
        lineHeight: 1.3,
        paddingTop: first ? base * 0.4 : base * 1.6,
      }}
    >
      {fixApostrophes(dayLabel)}
    </h2>
  );
  if (readings === null) {
    blocks.push({ keep: true, node: dayHeading(true) });
    blocks.push({
      keep: false,
      node: (
        <p key={k++} className="py-16 text-center text-base text-[var(--dim)]">
          Loading readings…
        </p>
      ),
    });
    return blocks;
  }
  const shown = readings.filter((r) => (part === 0 ? r.type !== "G" : r.type === "G"));
  if (shown.length === 0) {
    blocks.push({ keep: true, node: dayHeading(true) });
    blocks.push({
      keep: false,
      node: (
        <p key={k++} className="py-16 text-center text-base text-[var(--dim)]">
          No {part === 0 ? "Epistle" : "Gospel"} reading for this day.
        </p>
      ),
    });
    return blocks;
  }
  shown.forEach((r, ri) => {
    // Each reading opens as its own page in the originals, day
    // heading repeated, so the heading repeats here too.
    blocks.push({ keep: true, node: dayHeading(ri === 0) });
    const { ref, title } = splitCitation(r.citation);
    const ot = r.type === "OT";
    blocks.push({
      keep: true,
      node: (
        <h3
          key={k++}
          className="text-center text-[var(--text)]"
          style={{
            fontFamily: READING_FONT,
            fontSize: base * 0.98,
            lineHeight: 1.35,
            paddingTop: base * 0.55,
          }}
        >
          {ot ? straightQuotes(ref) : ref}
          {title && (
            <>
              {"  "}
              <span className="text-[var(--accent)]">
                {ot ? straightQuotes(title) : title}
              </span>
            </>
          )}
        </h3>
      ),
    });
    for (const para of readingParagraphs(r)) {
      const pad = para.kind === "intro" ? base * 0.95
        : para.kind === "salutation" ? base * 0.75
        : para.kind === "closing" || para.kind === "note" ? base * 0.95
        : base * 0.4;
      blocks.push({
        keep: para.kind === "salutation",
        node: (
          <p
            key={k++}
            lang="en"
            style={{
              fontFamily: READING_FONT,
              fontSize: base,
              lineHeight: 1.42,
              paddingTop: pad,
              textAlign: para.kind === "body" || para.kind === "intro"
                ? "justify" : "left",
              hyphens: "auto",
            }}
          >
            <ReadingRuns runs={joinLines(para.lines, ot)} base={base} />
          </p>
        ),
      });
    }
  });
  return blocks;
}


// The same readings in Arabic alone — the old Jesuit
// translation (Beirut, 1876–1881; Rodet and Ibrahim
// al-Yaziji), public domain, complete canon. Same passages,
// same order, same Epistle/Gospel split as the English
// lectionary; one language at a time, never together. The
// day heading and citation stay as identifiers, as in the
// English screens; the passage itself is Arabic, right to
// left, with full tashkeel as in the printed edition (the
// vowel marks restored to the transcription — see
// DATA-PLAN.md, "Arabic readings"), in Amiri at a larger base
// size than the English (Arabic needs it, as in the
// Qurbono halves). No introduction or closing rubric is
// added: the Arabic lectionary's own rubrics are not in
// hand, and none is invented.
function readingBlocksAr(
  dayLabel: string, part: 0 | 1,
  readings: ReadingAr[] | null, fontScale: number,
): { node: ReactNode; keep: boolean }[] {
  const base = 18.5 * fontScale;
  const arBase = 21.5 * fontScale;
  const blocks: { node: ReactNode; keep: boolean }[] = [];
  let k = 0;
  const dayHeading = (first: boolean) => (
    <h2
      key={k++}
      className="text-center font-bold text-[var(--text)]"
      style={{
        fontFamily: READING_FONT,
        fontVariant: "small-caps",
        fontSize: base * 0.98,
        lineHeight: 1.3,
        paddingTop: first ? base * 0.4 : base * 1.6,
      }}
    >
      {fixApostrophes(dayLabel)}
    </h2>
  );
  if (readings === null) {
    blocks.push({ keep: true, node: dayHeading(true) });
    blocks.push({
      keep: false,
      node: (
        <p key={k++} className="py-16 text-center text-base text-[var(--dim)]">
          Loading readings…
        </p>
      ),
    });
    return blocks;
  }
  const shown = readings.filter((r) => (part === 0 ? r.type !== "G" : r.type === "G"));
  if (shown.length === 0) {
    blocks.push({ keep: true, node: dayHeading(true) });
    blocks.push({
      keep: false,
      node: (
        <p key={k++} className="py-16 text-center text-base text-[var(--dim)]">
          No {part === 0 ? "Epistle" : "Gospel"} reading for this day.
        </p>
      ),
    });
    return blocks;
  }
  shown.forEach((r, ri) => {
    blocks.push({ keep: true, node: dayHeading(ri === 0) });
    const { ref, title } = splitCitation(r.citation);
    const ot = r.type === "OT";
    blocks.push({
      keep: true,
      node: (
        <h3
          key={k++}
          className="text-center text-[var(--text)]"
          style={{
            fontFamily: READING_FONT,
            fontSize: base * 0.98,
            lineHeight: 1.35,
            paddingTop: base * 0.55,
          }}
        >
          {ot ? straightQuotes(ref) : ref}
          {title && (
            <>
              {"  "}
              <span className="text-[var(--accent)]">
                {ot ? straightQuotes(title) : title}
              </span>
            </>
          )}
        </h3>
      ),
    });
    blocks.push({
      keep: false,
      node: (
        <p
          key={k++}
          lang="ar"
          dir="rtl"
          style={{
            fontSize: arBase,
            lineHeight: 1.95,
            paddingTop: base * 0.8,
            textAlign: "justify",
          }}
        >
          {r.text}
        </p>
      ),
    });
  });
  return blocks;
}

// ------------------------------------------------------------------ drawers
function DrawerShell({ title, onClose, header, showTitle = true, children }: {
  title: string; onClose: () => void;
  // Contents shows no title bar (the reader's direction): no
  // "Contents" heading row and no close × — tapping outside the
  // drawer closes it. The title still names the dialog.
  showTitle?: boolean;
  // Controls that stay pinned with the title (Contents' switch,
  // search and printed-page row). They live inside the same sticky
  // bar, attached to the top, so the scrolling list passes under
  // one opaque block — a second sticky bar at a guessed offset
  // left a gap the list leaked through.
  header?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-40 flex touch-none select-none" role="dialog" aria-label={title}>
      <div className="drawer-scroll flex w-full max-w-md flex-col bg-white shadow-xl">
        <div className="pt-safe sticky top-0 z-10 shrink-0 bg-white">
          {showTitle && (
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2">
              <h2 className="text-base font-bold text-[var(--accent)]">{title}</h2>
              <button
                type="button"
                aria-label={`Close ${title}`}
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-[var(--accent)] active:bg-[var(--panel)]"
              >
                ×
              </button>
            </div>
          )}
          {header}
        </div>
        {children}
      </div>
      <button
        type="button"
        aria-label="Close panel"
        onClick={onClose}
        className="flex-1 bg-black/30"
      />
    </div>
  );
}

// Contents carries today's feast with its Open button at its
// top (no "Contents" heading, no current-title line, no close
// ×; A−/A+ text size is at the header's top right) — in
// every layout. The whole header
// block is set small, at the top header's scale. Below that,
// two categories switched by the "Qurbono" and "Readings"
// buttons pinned at the top of the drawer — the same segmented
// switch as the header's, full width here. One search bar
// below it: typing filters
// the list shown, and Search runs the same words through the
// English text and readings. No gray descriptive text:
// section and day names only (printed page numbers stay).
// Contents opens from the floating ☰ on the category being
// read, so the Anaphoras are one tap on "Qurbono" away from
// the readings, and every day's readings one tap on
// "Readings" away from the Qurbono.
function ContentsDrawer({ onClose, onJump, onJumpReadings, currentService, currentSub, onJumpSection, onSearch, currentSpread, currentDay, todayDay, today, onOpenToday, inReadings }: {
  onClose: () => void;
  onJump: (spread: number) => void;
  onJumpReadings: (dayIndex: number) => void;
  // The service being read (or whose readings are being read),
  // its sections listed at the top of the Qurbono category.
  currentService: ServiceSections | null;
  currentSub: number;
  onJumpSection: (svc: ServiceSections, sub: number) => void;
  onSearch: (query: string) => void;
  currentSpread: number;
  currentDay: number;
  todayDay: number;
  // Today's feast at the top of Contents (Open lands at the
  // beginning of today's Qurbono). No "Contents" heading and
  // no current-title line above it. A−/A+ is not here — it
  // sits at the header's top right.
  today: Date;
  onOpenToday: () => void;
  inReadings: boolean;
}) {
  const [category, setCategory] = useState<"qurbono" | "readings">(
    inReadings ? "readings" : "qurbono");
  const [pageInput, setPageInput] = useState("");
  const [pageError, setPageError] = useState("");
  const [query, setQuery] = useState("");
  const currentEntryRef = useRef<HTMLButtonElement>(null);
  const sectionNavRef = useRef<HTMLElement>(null);
  // The book entry being read: the entry with the greatest
  // spread at or before the current page (the printed contents
  // groups a few feasts out of page order, so list position
  // alone does not tell).
  let firstCurrent = -1;
  let firstCurrentSpread = -1;
  TOC.forEach((e, i) => {
    if (e.spread <= currentSpread && e.spread > firstCurrentSpread) {
      firstCurrent = i;
      firstCurrentSpread = e.spread;
    }
  });
  // Open each category at where the reader is: the chosen day in
  // Readings, the book entry being read in Qurbono — unless a
  // service's sections head the Qurbono list, which are where
  // the reader is and stay in view at the top.
  useEffect(() => {
    if (category === "qurbono" && currentService) {
      const scroller = sectionNavRef.current?.closest(".drawer-scroll");
      if (scroller) scroller.scrollTop = 0;
      return;
    }
    currentEntryRef.current?.scrollIntoView({ block: "center" });
  }, [category, currentService]);
  const switchCategory = (next: "qurbono" | "readings") => {
    setCategory(next);
    setQuery("");
  };
  const jumpToPrinted = () => {
    const value = pageInput.trim();
    const idx = SPREADS.findIndex((sp) => sp.printed === value);
    if (idx < 0) {
      setPageError(`No printed page ${value || "—"} in the book.`);
      return;
    }
    onJump(idx);
  };
  const q = query.trim().toLowerCase();
  // Memoised on the filter text: rebuilding both lists (419
  // days with their citations lowercased) on every render made
  // typing in the search bar stutter.
  const tocEntries = useMemo(() => TOC_DISPLAY_ORDER
    .flatMap((tocIndex) => {
      const entry = TOC[tocIndex];
      return entry ? [{ entry, tocIndex }] : [];
    })
    .filter(({ entry }) => !q || entry.title.toLowerCase().includes(q)),
  [q]);
  const dayEntries = useMemo(() => DAY_DISPLAY_ORDER
    .flatMap((dayIndex) => {
      const day = DAYS[dayIndex];
      return day ? [{ day, dayIndex }] : [];
    })
    .filter(({ day }) => !q
      || `${day.label} ${day.citations.join(" ")}`.toLowerCase().includes(q)),
  [q]);
  return (
    <DrawerShell
      title="Contents"
      showTitle={false}
      onClose={onClose}
      header={(
      <div className="border-b border-[var(--border)] bg-white px-3 py-2">
        {/* Today's feast — one tap opens at the beginning of
            today's Qurbono. No title bar and no close ×:
            tapping outside the drawer closes it. Both layouts,
            both categories. A−/A+ text size is at the header's
            top right, not here. Everything in this block is
            set small, like the top header. */}
        <div className="flex items-center gap-1.5">
          <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg bg-[var(--panel)] py-1 pl-2.5 pr-1">
            <p className="min-w-0 flex-1 text-[12px] leading-tight">
              <span className="font-bold text-[var(--accent)]">
                Today, {today.toLocaleDateString("en-CA", {
                  weekday: "short", month: "short", day: "numeric",
                })}
              </span>{" "}
              <span className="font-semibold">
                {fixApostrophes(DAYS[todayDay]?.label ?? "")}
              </span>
            </p>
            <button
              type="button"
              aria-label={`Open today's Qurbono: ${DAYS[todayDay]?.label ?? ""}`}
              onClick={onOpenToday}
              className="shrink-0 rounded-full bg-[var(--accent)] px-3 py-0.5 text-[12px] font-semibold text-white active:bg-[var(--accent-dark)]"
            >
              Open
            </button>
          </div>
        </div>
        <div className="mt-1.5">
          <QurbonoReadingsSwitch
            value={category}
            onChange={switchCategory}
            size="contents"
          />
        </div>
        {/* The one search bar: typing filters the list below;
            Search (or Return) searches the English text and
            readings for the same words. */}
        <form
          onSubmit={(e) => { e.preventDefault(); onSearch(query); }}
          className="mt-1.5 flex gap-1.5"
        >
          <input
            aria-label="Search contents, text and readings"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search contents, text & readings…"
            className="min-w-0 flex-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[13px]"
          />
          <button
            type="submit"
            aria-label="Search text and readings"
            disabled={query.trim().length < 3}
            className="shrink-0 rounded-full bg-[var(--accent)] px-3 py-1 text-[12px] font-semibold text-white disabled:opacity-40"
          >
            Search
          </button>
        </form>
        {category === "qurbono" && (
          <>
            <form
              onSubmit={(e) => { e.preventDefault(); jumpToPrinted(); }}
              className="mt-1.5 flex items-center gap-1.5"
            >
              <label htmlFor="printed-page" className="text-[12px] font-semibold">Printed page</label>
              <input
                id="printed-page"
                inputMode="numeric"
                value={pageInput}
                onChange={(e) => { setPageInput(e.target.value); setPageError(""); }}
                placeholder="e.g. 481"
                className="w-20 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[13px]"
              />
              <button
                type="submit"
                className="rounded-full bg-[var(--accent)] px-3 py-1 text-[12px] font-semibold text-white"
              >
                Go
              </button>
            </form>
            {pageError && <p className="mt-1.5 text-[12px] text-[var(--accent)]">{pageError}</p>}
          </>
        )}
      </div>
      )}
    >
      {category === "qurbono" ? (
        <>
        {currentService && !q && (
          <nav aria-label="Sections of this service" ref={sectionNavRef}>
            {/* No service-title heading above the sections
                (the reader's direction: no title in Contents). */}
            {SECTION_TITLES.map((title, i) => (
              <button
                key={title}
                type="button"
                onClick={() => onJumpSection(currentService, i)}
                aria-current={!inReadings && i === currentSub
                  ? "page" : undefined}
                className={`flex w-full items-baseline justify-between gap-3 border-b border-[var(--border)] px-4 py-2.5 text-left active:bg-[var(--panel)] ${
                  !inReadings && i === currentSub
                    ? "bg-[var(--panel)]" : ""}`}
              >
                <span className="text-[15px]">
                  {!inReadings && i === currentSub ? "✠ " : ""}{title}
                </span>
                <span aria-hidden className="text-[var(--dim)]">›</span>
              </button>
            ))}
          </nav>
        )}
        <nav aria-label="Qurbono contents">
          {tocEntries.map(({ entry: e, tocIndex }) => {
            const isCurrent = tocIndex === firstCurrent;
            return (
              <button
                key={`book-${tocIndex}`}
                ref={isCurrent ? currentEntryRef : undefined}
                type="button"
                onClick={() => onJump(e.spread)}
                aria-current={isCurrent ? "page" : undefined}
                className={`flex w-full items-baseline justify-between gap-3 border-b border-[var(--border)] px-4 py-2.5 text-left active:bg-[var(--panel)] ${
                  e.level === 0 ? "bg-[var(--panel)]" : ""} ${
                  isCurrent ? "bg-[var(--panel)]" : ""}`}
                style={{ paddingLeft: `${16 + e.level * 18}px` }}
              >
                <span className={e.level === 0
                  ? "text-base font-bold text-[var(--accent)]"
                  : "text-[15px]"}>
                  {isCurrent ? "✠ " : ""}{fixApostrophes(e.title)}
                </span>
                <span className="flex shrink-0 items-baseline gap-1">
                  {e.printed && <span className="text-sm text-[var(--dim)]">{e.printed}</span>}
                  <span aria-hidden className="text-[var(--dim)]">›</span>
                </span>
              </button>
            );
          })}
          {tocEntries.length === 0 && (
            <p className="px-4 py-8 text-center text-base text-[var(--dim)]">
              Nothing in the contents matches.
            </p>
          )}
        </nav>
        </>
      ) : (
        <nav aria-label="Readings by day">
          {dayEntries.map(({ day: d, dayIndex }) => {
            const chosen = dayIndex === currentDay;
            return (
              <button
                key={`readings-${dayIndex}`}
                ref={chosen ? currentEntryRef : undefined}
                type="button"
                onClick={() => onJumpReadings(dayIndex)}
                aria-current={chosen ? "true" : undefined}
                className={`block w-full border-b border-[var(--border)] px-4 py-2.5 text-left active:bg-[var(--panel)] ${
                  chosen ? "bg-[var(--panel)]" : ""}`}
              >
                <span className={`text-[15px] font-semibold ${chosen ? "text-[var(--accent)]" : ""}`}>
                  {chosen ? "✠ " : "✦ "}{fixApostrophes(d.label)}
                  {dayIndex === todayDay && (
                    <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 align-middle text-[11px] font-bold text-white">
                      Today
                    </span>
                  )}
                </span>
              </button>
            );
          })}
          {dayEntries.length === 0 && (
            <p className="px-4 py-8 text-center text-base text-[var(--dim)]">
              No day matches.
            </p>
          )}
        </nav>
      )}
    </DrawerShell>
  );
}

interface SearchHit {
  kind: "book" | "reading";
  spread: number;
  dayIndex: number;
  part: 0 | 1;
  line: number | null;
  heading: string;
  snippet: string;
}

function SearchDrawer({ initialQuery, onClose, onJumpSpread, onJumpReading }: {
  initialQuery: string;
  onClose: () => void;
  onJumpSpread: (spread: number, line: number | null) => void;
  onJumpReading: (dayIndex: number, part: 0 | 1) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [hits, setHits] = useState<SearchHit[] | null>(null);
  const [searching, setSearching] = useState(false);

  const runSearch = async (raw: string = query) => {
    const q = raw.trim().toLowerCase();
    if (q.length < 3) { setHits([]); return; }
    if (searching) return;
    setSearching(true);
    const found: SearchHit[] = [];
    // One chunk at a time, yielding to the UI between chunks:
    // loading and scanning the whole book and lectionary in one
    // synchronous run froze the drawer (and the page behind it)
    // for the duration.
    const breathe = () =>
      new Promise<void>((resolve) => setTimeout(resolve, 0));
    // Book English text.
    for (let c = 0; c < enTextUrls.length; c++) {
      const chunk = await loadEnTextChunk(c);
      if (found.length >= 80) break;
      for (const [key, lines] of Object.entries(chunk)) {
        const spreadIdx = Number(key);
        for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
          const ln = lines[lineIdx];
          if (!ln) continue;
          const text = lineText(ln);
          const at = text.toLowerCase().indexOf(q);
          if (at >= 0) {
            const s = SPREADS[spreadIdx];
            found.push({
              kind: "book", spread: spreadIdx, dayIndex: -1, part: 0,
              line: lineIdx,
              heading: `${s?.section ?? "Book of Offering"}${s?.printed ? ` · p. ${s.printed}` : ""}`,
              snippet: text,
            });
            if (found.length >= 80) break;
          }
        }
        if (found.length >= 80) break;
      }
      await breathe();
    }
    // All readings: Sundays, weekdays and dated feasts.
    if (found.length < 80) {
      for (let c = 0; c < readingUrls.length && found.length < 80; c++) {
        const data = await loadReadingChunk(c);
        for (const [key, dayReadings] of Object.entries(data)) {
          const dayIdx = Number(key);
          for (const r of dayReadings) {
            for (const ln of r.lines) {
              const text = lineText(ln);
              if (text.toLowerCase().includes(q)) {
                found.push({
                  kind: "reading", spread: -1, dayIndex: dayIdx,
                  part: r.type === "G" ? 1 : 0, line: null,
                  heading: `${DAYS[dayIdx]?.label ?? ""} · ${r.citation}`,
                  snippet: text,
                });
                if (found.length >= 80) break;
              }
            }
            if (found.length >= 80) break;
          }
          if (found.length >= 80) break;
        }
        await breathe();
      }
    }
    setHits(found);
    setSearching(false);
  };

  // Arriving from Contents' search bar: run those words at once, so
  // he does not type or tap twice.
  const startedRef = useRef(false);
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    if (initialQuery.trim().length >= 3) void runSearch(initialQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <DrawerShell title="Search" onClose={onClose}>
      <div className="border-b border-[var(--border)] px-4 py-3">
        <form onSubmit={(e) => { e.preventDefault(); void runSearch(); }} className="flex gap-2">
          <input
            aria-label="Search English text and readings"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search English text & readings…"
            className="min-w-0 flex-1 rounded-lg border border-[var(--border)] px-3 py-2.5 text-base"
          />
          <button
            type="submit"
            disabled={searching}
            className="shrink-0 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            Search
          </button>
        </form>
      </div>
      <div>
        {searching && <p className="px-4 py-8 text-center text-base text-[var(--dim)]">Searching…</p>}
        {!searching && hits !== null && hits.length === 0 && (
          <p className="px-4 py-8 text-center text-base text-[var(--dim)]">
            No matches. Try at least three letters.
          </p>
        )}
        {!searching && hits?.map((hit, i) => (
          <button
            key={i}
            type="button"
            onClick={() => hit.kind === "book"
              ? onJumpSpread(hit.spread, hit.line)
              : onJumpReading(hit.dayIndex, hit.part)}
            className="block w-full border-b border-[var(--border)] px-4 py-3 text-left active:bg-[var(--panel)]"
          >
            <span className="text-[13px] font-bold text-[var(--accent)]">{fixApostrophes(hit.heading)}</span>
            <span className="mt-0.5 block text-[15px] leading-snug">{fixApostrophes(hit.snippet)}</span>
          </button>
        ))}
      </div>
    </DrawerShell>
  );
}
