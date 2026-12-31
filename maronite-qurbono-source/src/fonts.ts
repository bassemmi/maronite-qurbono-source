// Amiri (the Arabic face) and Noto Sans Syriac Western (the Serto
// face for the Qadishat chant, entrance dialogue and
// institution narrative), loaded as
// separate font files instead of through the stylesheet.
//
// Importing the Fontsource CSS inlined the fonts into the CSS as
// data URIs, so the whole stylesheet — fonts included — had to
// arrive before first paint, which is what made opening slow on
// LTE. As files, the shell paints at once, the fonts download
// alongside it in woff2 (smaller than the woff the CSS carried),
// and the Arabic/Syriac swap in when they land; App re-measures
// its aligned units on fontsReady. Same faces, same weights.

import amiri400 from "@fontsource/amiri/files/amiri-arabic-400-normal.woff2";
import amiri700 from "@fontsource/amiri/files/amiri-arabic-700-normal.woff2";
// Regular weight, as the Serto is printed in the original PDF.
// Weight 600 was tried 2026-12-31 so the qoph's descender tail
// would read against the waw's plain circle; the reader found
// it too bold against the book and asked for the printed weight
// back the same day — the qoph tail still distinguishes it.
import syriac400 from "@fontsource/noto-sans-syriac-western/files/noto-sans-syriac-western-syriac-400-normal.woff2";

const faces = [
  new FontFace("Amiri", `url(${amiri400}) format("woff2")`, {
    weight: "400",
    display: "swap",
  }),
  new FontFace("Amiri", `url(${amiri700}) format("woff2")`, {
    weight: "700",
    display: "swap",
  }),
  new FontFace(
    "Noto Sans Syriac Western",
    `url(${syriac400}) format("woff2")`,
    { weight: "400", display: "swap" },
  ),
];
// FontFaceSet.add is missing from this TypeScript DOM lib.
const fontSet = document.fonts as FontFaceSet & {
  add(face: FontFace): void;
};
for (const face of faces) fontSet.add(face);

// Resolves once every face has loaded (or failed, so callers
// re-measure with whatever glyphs are in use either way).
export const fontsReady: Promise<void> = Promise.all(
  faces.map((face) => face.load().catch(() => undefined)),
).then(() => undefined);
