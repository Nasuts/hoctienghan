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
