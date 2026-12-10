import { describe, it, expect } from 'vitest';
import { evaluateMasks, extractInkMaskFromRgba, getCenterStripCropRect } from '../handwritingCheck';

function createMask(width: number, height: number): Uint8Array {
  return new Uint8Array(width * height);
}

function fillRect(
  mask: Uint8Array,
  width: number,
  x0: number,
  y0: number,
  w: number,
  h: number
): void {
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      mask[y * width + x] = 1;
    }
  }
}

function drawPlus(
  mask: Uint8Array,
  width: number,
  cx: number,
  cy: number,
  arm: number,
  thickness: number
): void {
  const half = Math.floor(thickness / 2);
  fillRect(mask, width, cx - arm, cy - half, arm * 2 + 1, thickness);
  fillRect(mask, width, cx - half, cy - arm, thickness, arm * 2 + 1);
}

describe('evaluateMasks', () => {
  const W = 64;
  const H = 64;

  it('returns score 0 and passed false when userMask is empty', () => {
    const userMask = createMask(W, H);
    const refMask = createMask(W, H);
    drawPlus(refMask, W, 32, 32, 12, 3);

    const result = evaluateMasks(userMask, refMask, W, H);
    expect(result.passed).toBe(false);
    expect(result.score).toBe(0);
    expect(result.coverage).toBe(0);
    expect(result.precision).toBe(0);
    expect(Number.isNaN(result.score)).toBe(false);
    expect(result.feedback.length).toBeGreaterThan(0);
  });

  it('returns passed true and score >= 90 for identical masks', () => {
    const userMask = createMask(W, H);
    const refMask = createMask(W, H);
    drawPlus(userMask, W, 32, 32, 14, 3);
    drawPlus(refMask, W, 32, 32, 14, 3);

    const result = evaluateMasks(userMask, refMask, W, H);
    expect(result.passed).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(90);
    expect(result.coverage).toBeGreaterThanOrEqual(0.95);
    expect(result.precision).toBeGreaterThanOrEqual(0.95);
  });

  it('rejects full-canvas scribble cheat due to low precision', () => {
    const userMask = new Uint8Array(W * H).fill(1);
    const refMask = createMask(W, H);
    drawPlus(refMask, W, 32, 32, 12, 2);

    const result = evaluateMasks(userMask, refMask, W, H);
    expect(result.passed).toBe(false);
    expect(result.precision).toBeLessThan(0.5);
  });

  it('passes shifted and smaller drawing when normalizeBounds is true', () => {
    const refMask = createMask(W, H);
    drawPlus(refMask, W, 32, 32, 16, 4);

    const userMask = createMask(W, H);
    drawPlus(userMask, W, 14, 14, 8, 2);

    const result = evaluateMasks(userMask, refMask, W, H, { normalizeBounds: true });
    expect(result.passed).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(60);
  });

  it('preserves aspect ratio for thin strokes when normalizeBounds is true', () => {
    // Vertical line ㅣ
    const refMask = createMask(W, H);
    fillRect(refMask, W, 31, 10, 3, 44);

    // Smaller shifted vertical line ㅣ -> should pass
    const goodUser = createMask(W, H);
    fillRect(goodUser, W, 10, 10, 2, 24);
    const goodResult = evaluateMasks(goodUser, refMask, W, H, { normalizeBounds: true });
    expect(goodResult.passed).toBe(true);

    // Horizontal line ㅡ -> should fail against vertical line ㅣ
    const wrongUser = createMask(W, H);
    fillRect(wrongUser, W, 10, 30, 30, 3);
    const wrongResult = evaluateMasks(wrongUser, refMask, W, H, { normalizeBounds: true });
    expect(wrongResult.passed).toBe(false);
  });

  it('fails completely off-position stroke when normalizeBounds is false', () => {
    const refMask = createMask(W, H);
    fillRect(refMask, W, 45, 45, 10, 10);

    const userMask = createMask(W, H);
    fillRect(userMask, W, 4, 4, 10, 10);

    const result = evaluateMasks(userMask, refMask, W, H, { normalizeBounds: false });
    expect(result.passed).toBe(false);
    expect(result.score).toBeLessThan(30);
  });
});

describe('extractInkMaskFromRgba', () => {
  it('returns empty mask for uniform white paper and extracts dark ink strokes', () => {
    const w = 10;
    const h = 10;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      rgba[i * 4] = 245;
      rgba[i * 4 + 1] = 245;
      rgba[i * 4 + 2] = 240;
      rgba[i * 4 + 3] = 255;
    }

    const blankMask = extractInkMaskFromRgba(rgba, w, h);
    expect(blankMask.reduce((sum, v) => sum + v, 0)).toBe(0);

    // Draw dark ink pixels at (2, 2) and (3, 2)
    for (const x of [2, 3]) {
      const idx = (2 * w + x) * 4;
      rgba[idx] = 25;
      rgba[idx + 1] = 25;
      rgba[idx + 2] = 30;
    }

    const inkMask = extractInkMaskFromRgba(rgba, w, h);
    expect(inkMask[2 * w + 2]).toBe(1);
    expect(inkMask[2 * w + 3]).toBe(1);
    expect(inkMask[0]).toBe(0);
  });

  it('ignores uneven shadow on paper while still extracting dark ink strokes', () => {
    const w = 24;
    const h = 16;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const bg = x < 12 ? 235 : 130; // right half is under a shadow
        const idx = (y * w + x) * 4;
        rgba[idx] = bg;
        rgba[idx + 1] = bg;
        rgba[idx + 2] = bg;
        rgba[idx + 3] = 255;
      }
    }

    // Ink stroke inside the shadowed right half (luminance 60 vs local 130)
    for (const x of [17, 18]) {
      const idx = (8 * w + x) * 4;
      rgba[idx] = 60;
      rgba[idx + 1] = 60;
      rgba[idx + 2] = 60;
    }

    const mask = extractInkMaskFromRgba(rgba, w, h);
    expect(mask[8 * w + 17]).toBe(1);
    expect(mask[8 * w + 18]).toBe(1);
    expect(mask[2 * w + 20]).toBe(0); // shadowed paper must not be treated as ink
  });
});

describe('getCenterStripCropRect', () => {
  it('crops the centered 80% x 36% horizontal line strip', () => {
    expect(getCenterStripCropRect(1000, 500)).toEqual({
      x: 100,
      y: 160,
      width: 800,
      height: 180,
    });
    expect(getCenterStripCropRect(0, 100)).toEqual({
      x: 0,
      y: 0,
      width: 0,
      height: 0,
    });
  });

  it('distinguishes opposite corner strokes like ㄱ vs ㄴ', () => {
    const W = 64;
    const H = 64;
    // ㄱ shape: top horizontal + right vertical
    const refG = createMask(W, H);
    fillRect(refG, W, 12, 12, 40, 4);
    fillRect(refG, W, 48, 12, 4, 40);

    // ㄴ shape: left vertical + bottom horizontal
    const userN = createMask(W, H);
    fillRect(userN, W, 12, 12, 4, 40);
    fillRect(userN, W, 12, 48, 40, 4);

    const wrongResult = evaluateMasks(userN, refG, W, H, { normalizeBounds: true });
    expect(wrongResult.passed).toBe(false);
  });

  it('passes human-like shifted or slightly wobbly handwriting of 초', () => {
    const W = 72;
    const H = 72;

    const refCho = createMask(W, H);
    fillRect(refCho, W, 32, 8, 8, 5);
    fillRect(refCho, W, 16, 17, 40, 4);
    fillRect(refCho, W, 20, 21, 4, 16);
    fillRect(refCho, W, 48, 21, 4, 16);
    fillRect(refCho, W, 34, 42, 4, 12);
    fillRect(refCho, W, 12, 54, 48, 4);

    // Slightly shifted and thinner finger-drawn strokes should pass comfortably
    const userCho = createMask(W, H);
    fillRect(userCho, W, 29, 5, 7, 4);
    fillRect(userCho, W, 13, 15, 38, 3);
    fillRect(userCho, W, 17, 19, 3, 15);
    fillRect(userCho, W, 45, 19, 3, 15);
    fillRect(userCho, W, 31, 39, 3, 12);
    fillRect(userCho, W, 10, 51, 46, 3);

    const goodRes = evaluateMasks(userCho, refCho, W, H, { normalizeBounds: true });
    expect(goodRes.passed).toBe(true);
  });

  it('rejects subset/superset Hangul pairs like ㄱ vs ㅋ, ㅏ vs ㅑ, ㅇ vs ㅎ, ㅇ vs ㅁ', () => {
    const W = 72;
    const H = 72;

    // ㄱ vs ㅋ (missing/extra middle horizontal bar)
    const maskGiyeok = createMask(W, H);
    fillRect(maskGiyeok, W, 14, 14, 44, 5);
    fillRect(maskGiyeok, W, 53, 14, 5, 44);

    const maskKieuk = createMask(W, H);
    fillRect(maskKieuk, W, 14, 14, 44, 5);
    fillRect(maskKieuk, W, 16, 34, 38, 5);
    fillRect(maskKieuk, W, 53, 14, 5, 44);

    expect(evaluateMasks(maskGiyeok, maskKieuk, W, H, { normalizeBounds: true }).passed).toBe(false);
    expect(evaluateMasks(maskKieuk, maskGiyeok, W, H, { normalizeBounds: true }).passed).toBe(false);

    // ㅏ vs ㅑ (1 tick vs 2 ticks)
    const maskA = createMask(W, H);
    fillRect(maskA, W, 24, 10, 5, 52);
    fillRect(maskA, W, 29, 34, 18, 5);

    const maskYa = createMask(W, H);
    fillRect(maskYa, W, 24, 10, 5, 52);
    fillRect(maskYa, W, 29, 22, 18, 5);
    fillRect(maskYa, W, 29, 44, 18, 5);

    expect(evaluateMasks(maskA, maskYa, W, H, { normalizeBounds: true }).passed).toBe(false);
    expect(evaluateMasks(maskYa, maskA, W, H, { normalizeBounds: true }).passed).toBe(false);

    // ㅇ vs ㅎ (circle vs circle + top hat)
    const maskIeung = createMask(W, H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = x - 36;
        const dy = y - 42;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d >= 16 && d <= 21) maskIeung[y * W + x] = 1;
      }
    }

    const maskHieut = new Uint8Array(maskIeung);
    fillRect(maskHieut, W, 33, 8, 6, 7);
    fillRect(maskHieut, W, 16, 17, 40, 5);

    expect(evaluateMasks(maskIeung, maskHieut, W, H, { normalizeBounds: true }).passed).toBe(false);
    expect(evaluateMasks(maskHieut, maskIeung, W, H, { normalizeBounds: true }).passed).toBe(false);

    // ㅇ vs ㅁ (circle vs square of same outer bounds)
    const maskCircle = createMask(W, H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = x - 36;
        const dy = y - 36;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d >= 21 && d <= 26) maskCircle[y * W + x] = 1;
      }
    }

    const maskMiem = createMask(W, H);
    fillRect(maskMiem, W, 12, 12, 48, 5);
    fillRect(maskMiem, W, 12, 55, 48, 5);
    fillRect(maskMiem, W, 12, 12, 5, 48);
    fillRect(maskMiem, W, 55, 12, 5, 48);

    expect(evaluateMasks(maskCircle, maskMiem, W, H, { normalizeBounds: true }).passed).toBe(false);
    expect(evaluateMasks(maskMiem, maskCircle, W, H, { normalizeBounds: true }).passed).toBe(false);
  });
});
