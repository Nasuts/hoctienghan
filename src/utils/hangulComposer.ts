const HANGUL_SYLLABLE_BASE = 0xac00;
const MEDIAL_COUNT = 21;
const FINAL_COUNT = 28;
const INITIAL_COUNT = 19;

function isValidIndex(value: number, maxExclusive: number): boolean {
  return Number.isInteger(value) && value >= 0 && value < maxExclusive;
}

/**
 * Composes a Unicode Hangul syllable block from Choseong, Jungseong, and optional Jongseong indices.
 * Returns an empty string if any index is out of range or not an integer.
 */
export function composeHangul(
  initialIdx: number,
  medialIdx: number,
  finalIdx = 0,
): string {
  if (
    !isValidIndex(initialIdx, INITIAL_COUNT) ||
    !isValidIndex(medialIdx, MEDIAL_COUNT) ||
    !isValidIndex(finalIdx, FINAL_COUNT)
  ) {
    return '';
  }

  const codePoint =
    HANGUL_SYLLABLE_BASE +
    initialIdx * MEDIAL_COUNT * FINAL_COUNT +
    medialIdx * FINAL_COUNT +
    finalIdx;

  return String.fromCharCode(codePoint);
}

/** Combines initial, medial, and optional final romanization segments into one syllable reading. */
export function getSyllableReading(
  initialRom: string,
  medialRom: string,
  finalRom = '',
): string {
  return `${initialRom.trim()}${medialRom.trim()}${finalRom.trim()}`;
}

export interface DecomposedHangul {
  initialIdx: number;
  medialIdx: number;
  finalIdx: number;
}

/**
 * Decomposes a single Hangul syllable (U+AC00..U+D7A3) into Choseong, Jungseong, and Jongseong indices.
 * Returns null for non-syllable characters or multi-character strings.
 */
export function decomposeHangul(char: string): DecomposedHangul | null {
  if (char.length !== 1) return null;
  const code = char.charCodeAt(0);
  const offset = code - HANGUL_SYLLABLE_BASE;
  if (offset < 0 || offset >= INITIAL_COUNT * MEDIAL_COUNT * FINAL_COUNT) {
    return null;
  }
  const finalIdx = offset % FINAL_COUNT;
  const medialIdx = Math.floor(offset / FINAL_COUNT) % MEDIAL_COUNT;
  const initialIdx = Math.floor(offset / (MEDIAL_COUNT * FINAL_COUNT));
  return { initialIdx, medialIdx, finalIdx };
}

/**
 * Returns true when `text` consists solely of 1..maxLen Hangul syllables (no spaces/punctuation/standalone jamo).
 */
export function isPureHangulSyllables(text: string, minLen = 1, maxLen = 3): boolean {
  const trimmed = text.trim();
  if (trimmed.length < minLen || trimmed.length > maxLen) return false;
  for (const ch of trimmed) {
    if (!decomposeHangul(ch)) return false;
  }
  return true;
}
