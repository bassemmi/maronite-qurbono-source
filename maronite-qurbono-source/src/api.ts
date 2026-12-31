// Settings storage for the standalone (public) build.
//
// In the original hosted app these two calls went to a small server
// that kept the reader's place in a database. Here the same shape is
// kept in the browser's localStorage instead: the saved place and
// display preferences live on this device only, and the app needs
// no server at all. App.tsx calls api.getSettings / api.saveSettings
// exactly as before.

export interface Settings {
  spread: number;
  dayIndex: number;
  split: number;
  zoom: number;
  qorbonoFontScale: number;
  readingsFontScale: number;
  englishOnly: boolean;
  englishFontScale: number;
  arabicOnly: boolean;
  arabicFontScale: number;
  readingsArabic: boolean;
  readingsArabicFontScale: number;
  section: number;
  textMode: boolean;
}

const KEY = "maronite-qurbono-settings";

const defaults: Settings = {
  spread: 12,
  dayIndex: 0,
  split: 0.5,
  zoom: 1,
  qorbonoFontScale: 1,
  readingsFontScale: 1,
  englishOnly: false,
  englishFontScale: 1,
  arabicOnly: false,
  arabicFontScale: 1,
  readingsArabic: false,
  readingsArabicFontScale: 1,
  section: 0,
  textMode: false,
};

function clamp(n: unknown, lo: number, hi: number, fallback: number): number {
  return typeof n === "number" && Number.isFinite(n)
    ? Math.min(hi, Math.max(lo, n))
    : fallback;
}

function sanitize(raw: Partial<Settings>): Settings {
  return {
    spread: Math.round(clamp(raw.spread, 0, 2000, defaults.spread)),
    dayIndex: Math.round(clamp(raw.dayIndex, 0, 1000, defaults.dayIndex)),
    split: clamp(raw.split, 0.2, 0.8, defaults.split),
    zoom: clamp(raw.zoom, 0.6, 2.5, defaults.zoom),
    qorbonoFontScale: clamp(raw.qorbonoFontScale, 0.7, 2.4, 1),
    readingsFontScale: clamp(raw.readingsFontScale, 0.7, 2.4, 1),
    // The two single-language layouts are mutually exclusive;
    // both off is the bilingual layout.
    englishOnly: raw.englishOnly === true && raw.arabicOnly !== true,
    englishFontScale: clamp(raw.englishFontScale, 0.7, 2.4, 1),
    arabicOnly: raw.arabicOnly === true,
    arabicFontScale: clamp(raw.arabicFontScale, 0.7, 2.4, 1),
    readingsArabic: raw.readingsArabic === true,
    readingsArabicFontScale: clamp(raw.readingsArabicFontScale, 0.7, 2.4, 1),
    section: Math.round(clamp(raw.section, 0, 6, 0)),
    textMode: raw.textMode === true,
  };
}

export const api = {
  async getSettings(_args: Record<string, never>): Promise<{ settings: Settings }> {
    try {
      const stored = localStorage.getItem(KEY);
      if (!stored) return { settings: defaults };
      return { settings: sanitize(JSON.parse(stored) as Partial<Settings>) };
    } catch {
      return { settings: defaults };
    }
  },

  async saveSettings(settings: Settings): Promise<{ ok: boolean }> {
    try {
      localStorage.setItem(KEY, JSON.stringify(sanitize(settings)));
      return { ok: true };
    } catch {
      return { ok: false };
    }
  },
};
