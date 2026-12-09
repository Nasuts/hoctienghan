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

  it('rejects 조 when target is 초 (missing aspirated top stroke)', () => {
    const W = 72;
    const H = 72;

    // 초 (ㅊ + ㅗ): top tick + bar below + legs + ㅗ
    const refCho = createMask(W, H);
    fillRect(refCho, W, 32, 8, 8, 5); // top tick of ㅊ
    fillRect(refCho, W, 16, 17, 40, 4); // horizontal bar of ㅊ
    fillRect(refCho, W, 20, 21, 4, 16); // left leg
    fillRect(refCho, W, 48, 21, 4, 16); // right leg
    fillRect(refCho, W, 34, 42, 4, 12); // vertical of ㅗ
    fillRect(refCho, W, 12, 54, 48, 4); // horizontal of ㅗ

    // 조 (ㅈ + ㅗ): missing top tick, bar sits at top
    const userJo = createMask(W, H);
    fillRect(userJo, W, 16, 17, 40, 4); // horizontal bar of ㅈ
    fillRect(userJo, W, 20, 21, 4, 16); // left leg
    fillRect(userJo, W, 48, 21, 4, 16); // right leg
    fillRect(userJo, W, 34, 42, 4, 12); // vertical of ㅗ
    fillRect(userJo, W, 12, 54, 48, 4); // horizontal of ㅗ

    const res = evaluateMasks(userJo, refCho, W, H, { normalizeBounds: true });
    expect(res.passed).toBe(false);

    // Writing 초 properly (slightly shifted) should still pass
    const userCho = createMask(W, H);
    fillRect(userCho, W, 30, 6, 8, 5);
    fillRect(userCho, W, 14, 15, 40, 4);
    fillRect(userCho, W, 18, 19, 4, 16);
    fillRect(userCho, W, 46, 19, 4, 16);
    fillRect(userCho, W, 32, 40, 4, 12);
    fillRect(userCho, W, 10, 52, 48, 4);

    const goodRes = evaluateMasks(userCho, refCho, W, H, { normalizeBounds: true });
    expect(goodRes.passed).toBe(true);
  });
});
