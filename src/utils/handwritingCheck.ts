import type { HandwritingResult } from '../types/learning';

export interface HandwritingCheckOptions {
  normalizeBounds?: boolean;
}

const NORM_MAX = 72;
const NORM_MIN = 24;
const PASS_SCORE_THRESHOLD = 74;
const MIN_COVERAGE_THRESHOLD = 0.68;
const MIN_PRECISION_THRESHOLD = 0.68;
const MIN_ZONE_SIMILARITY = 0.72;
const MIN_LOCAL_ZONE_MATCH = 0.35;

interface BoundingBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function countNonZero(mask: Uint8Array): number {
  let count = 0;
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] > 0) count++;
  }
  return count;
}

function getBoundingBox(mask: Uint8Array, width: number, height: number): BoundingBox | null {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      if (mask[rowOffset + x] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  return maxX >= minX ? { minX, minY, maxX, maxY } : null;
}

function resampleMaskToBox(
  mask: Uint8Array,
  srcWidth: number,
  box: BoundingBox,
  dstW: number,
  dstH: number
): Uint8Array {
  const out = new Uint8Array(dstW * dstH);
  const bw = box.maxX - box.minX + 1;
  const bh = box.maxY - box.minY + 1;

  if (bw <= dstW && bh <= dstH) {
    for (let ty = 0; ty < dstH; ty++) {
      const sy = Math.min(bh - 1, Math.floor((ty * bh) / dstH));
      const srcRow = (box.minY + sy) * srcWidth;
      const dstRow = ty * dstW;
      for (let tx = 0; tx < dstW; tx++) {
        const sx = Math.min(bw - 1, Math.floor((tx * bw) / dstW));
        if (mask[srcRow + box.minX + sx] > 0) {
          out[dstRow + tx] = 1;
        }
      }
    }
  } else {
    for (let sy = 0; sy < bh; sy++) {
      const srcRow = (box.minY + sy) * srcWidth;
      const ty = Math.min(dstH - 1, Math.floor((sy * dstH) / bh));
      const dstRow = ty * dstW;
      for (let sx = 0; sx < bw; sx++) {
        if (mask[srcRow + box.minX + sx] > 0) {
          const tx = Math.min(dstW - 1, Math.floor((sx * dstW) / bw));
          out[dstRow + tx] = 1;
        }
      }
    }
  }
  return out;
}

function computeZoneSimilarity(
  uMask: Uint8Array,
  rMask: Uint8Array,
  width: number,
  height: number
): number {
  const GRID = 5;
  const CELLS = GRID * GRID;
  const uZones = new Float64Array(CELLS);
  const rZones = new Float64Array(CELLS);
  let uSum = 0;
  let rSum = 0;

  for (let y = 0; y < height; y++) {
    const zy = Math.min(GRID - 1, Math.floor((y * GRID) / height));
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const zx = Math.min(GRID - 1, Math.floor((x * GRID) / width));
      const zIdx = zy * GRID + zx;
      if (uMask[row + x] > 0) {
        uZones[zIdx]++;
        uSum++;
      }
      if (rMask[row + x] > 0) {
        rZones[zIdx]++;
        rSum++;
      }
    }
  }

  if (uSum <= 0 || rSum <= 0) return 0;
  let l1Diff = 0;
  for (let i = 0; i < CELLS; i++) {
    l1Diff += Math.abs(uZones[i] / uSum - rZones[i] / rSum);
  }
  return Math.max(0, 1 - 0.5 * l1Diff);
}

function dilateMask(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  const out = new Uint8Array(width * height);
  const r2 = radius * radius;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      if (mask[rowOffset + x] === 0) continue;
      const yStart = Math.max(0, y - radius);
      const yEnd = Math.min(height - 1, y + radius);
      const xStart = Math.max(0, x - radius);
      const xEnd = Math.min(width - 1, x + radius);

      for (let ny = yStart; ny <= yEnd; ny++) {
        const dy = ny - y;
        const dy2 = dy * dy;
        const nRow = ny * width;
        for (let nx = xStart; nx <= xEnd; nx++) {
          const dx = nx - x;
          if (dx * dx + dy2 <= r2) {
            out[nRow + nx] = 1;
          }
        }
      }
    }
  }

  return out;
}

function computeMinZoneMatch(
  uMask: Uint8Array,
  rMask: Uint8Array,
  dilatedUser: Uint8Array,
  dilatedRef: Uint8Array,
  width: number,
  height: number,
  userTotal: number,
  refTotal: number
): { minZoneCoverage: number; minZonePrecision: number } {
  const gridY = 3;
  const gridX = width > height * 1.6 ? Math.min(8, Math.round((width / height) * 3)) : 3;
  const cells = gridX * gridY;
  const rCount = new Int32Array(cells);
  const rHit = new Int32Array(cells);
  const uCount = new Int32Array(cells);
  const uHit = new Int32Array(cells);

  for (let y = 0; y < height; y++) {
    const zy = Math.min(gridY - 1, Math.floor((y * gridY) / height));
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const zx = Math.min(gridX - 1, Math.floor((x * gridX) / width));
      const idx = row + x;
      const zIdx = zy * gridX + zx;
      if (rMask[idx] > 0) {
        rCount[zIdx]++;
        if (dilatedUser[idx] > 0) rHit[zIdx]++;
      }
      if (uMask[idx] > 0) {
        uCount[zIdx]++;
        if (dilatedRef[idx] > 0) uHit[zIdx]++;
      }
    }
  }

  let minZoneCoverage = 1;
  let minZonePrecision = 1;
  const minRefCell = refTotal * (0.36 / cells);
  const minUserCell = userTotal * (0.36 / cells);

  for (let i = 0; i < cells; i++) {
    if (rCount[i] >= minRefCell) {
      minZoneCoverage = Math.min(minZoneCoverage, rHit[i] / rCount[i]);
    }
    if (uCount[i] >= minUserCell) {
      minZonePrecision = Math.min(minZonePrecision, uHit[i] / uCount[i]);
    }
  }

  return { minZoneCoverage, minZonePrecision };
}

function buildFeedback(
  passed: boolean,
  score: number,
  coverage: number,
  precision: number,
  minZoneCoverage: number,
  minZonePrecision: number
): string {
  if (passed) {
    return score >= 85
      ? 'Xuất sắc! Nét chữ rất chuẩn và cân đối.'
      : 'Tốt! Bạn đã viết đúng hình dạng chữ.';
  }
  if (precision < MIN_PRECISION_THRESHOLD || minZonePrecision < MIN_LOCAL_ZONE_MATCH) {
    return 'Có nét thừa hoặc sai vị trí so với mẫu. Hãy viết gọn và đúng nét hơn!';
  }
  if (coverage < MIN_COVERAGE_THRESHOLD || minZoneCoverage < MIN_LOCAL_ZONE_MATCH) {
    return 'Còn thiếu nét so với chữ mẫu. Hãy viết đủ nét hơn nhé!';
  }
  return 'Gần đúng rồi! Hãy chỉnh lại tỉ lệ và vị trí nét chữ.';
}

export function evaluateMasks(
  userMask: Uint8Array,
  refMask: Uint8Array,
  width: number,
  height: number,
  options?: HandwritingCheckOptions
): HandwritingResult {
  if (width <= 0 || height <= 0 || countNonZero(userMask) === 0) {
    return {
      score: 0,
      passed: false,
      coverage: 0,
      precision: 0,
      feedback: 'Bạn chưa viết nét nào. Hãy thử viết lên khung nhé!',
    };
  }

  if (countNonZero(refMask) === 0) {
    return {
      score: 0,
      passed: false,
      coverage: 0,
      precision: 0,
      feedback: 'Không có mẫu tham chiếu để chấm điểm.',
    };
  }

  const normalize = Boolean(options?.normalizeBounds);
  let evalW = width;
  let evalH = height;
  let uMask = userMask;
  let rMask = refMask;
  let aspectPenalty = 1;

  if (normalize) {
    const userBox = getBoundingBox(userMask, width, height);
    const refBox = getBoundingBox(refMask, width, height);
    if (!userBox || !refBox) {
      return {
        score: 0,
        passed: false,
        coverage: 0,
        precision: 0,
        feedback: 'Bạn chưa viết nét nào. Hãy thử viết lên khung nhé!',
      };
    }

    const uBw = userBox.maxX - userBox.minX + 1;
    const uBh = userBox.maxY - userBox.minY + 1;
    const rBw = refBox.maxX - refBox.minX + 1;
    const rBh = refBox.maxY - refBox.minY + 1;

    const uAspect = uBw / uBh;
    const rAspect = rBw / rBh;
    const aspectRatio = Math.min(uAspect, rAspect) / Math.max(uAspect, rAspect);
    aspectPenalty = aspectRatio < 0.62 ? aspectRatio / 0.62 : 1;

    if (rAspect > 1.5) {
      evalH = 48;
      evalW = Math.min(240, Math.round(evalH * rAspect));
    } else if (rAspect >= 1) {
      evalW = NORM_MAX;
      evalH = Math.max(NORM_MIN, Math.round(NORM_MAX / rAspect));
    } else {
      evalH = NORM_MAX;
      evalW = Math.max(NORM_MIN, Math.round(NORM_MAX * rAspect));
    }

    uMask = resampleMaskToBox(userMask, width, userBox, evalW, evalH);
    rMask = resampleMaskToBox(refMask, width, refBox, evalW, evalH);
  }

  const radius = Math.max(1, Math.round(Math.min(evalW, evalH) * 0.03));
  const dilatedUser = dilateMask(uMask, evalW, evalH, radius);
  const dilatedRef = dilateMask(rMask, evalW, evalH, radius);

  let refTotal = 0;
  let refCovered = 0;
  let userTotal = 0;
  let userMatched = 0;

  const totalPixels = evalW * evalH;
  for (let i = 0; i < totalPixels; i++) {
    if (rMask[i] > 0) {
      refTotal++;
      if (dilatedUser[i] > 0) refCovered++;
    }
    if (uMask[i] > 0) {
      userTotal++;
      if (dilatedRef[i] > 0) userMatched++;
    }
  }

  const coverage = refTotal > 0 ? refCovered / refTotal : 0;
  const precision = userTotal > 0 ? userMatched / userTotal : 0;
  const f1 = coverage + precision > 0 ? (2 * coverage * precision) / (coverage + precision) : 0;
  const zoneSim = computeZoneSimilarity(uMask, rMask, evalW, evalH);
  const { minZoneCoverage, minZonePrecision } = computeMinZoneMatch(
    uMask,
    rMask,
    dilatedUser,
    dilatedRef,
    evalW,
    evalH,
    userTotal,
    refTotal
  );
  const minLocal = Math.min(minZoneCoverage, minZonePrecision);
  const localPenalty = minLocal < MIN_LOCAL_ZONE_MATCH ? 0.65 + 0.35 * (minLocal / MIN_LOCAL_ZONE_MATCH) : 1;
  const combined = (f1 * 0.6 + zoneSim * 0.4) * aspectPenalty * localPenalty;
  const score = Math.round(combined * 100);

  const passed =
    score >= PASS_SCORE_THRESHOLD &&
    coverage >= MIN_COVERAGE_THRESHOLD &&
    precision >= MIN_PRECISION_THRESHOLD &&
    zoneSim >= MIN_ZONE_SIMILARITY &&
    minZoneCoverage >= MIN_LOCAL_ZONE_MATCH &&
    minZonePrecision >= MIN_LOCAL_ZONE_MATCH;

  return {
    score,
    passed,
    coverage,
    precision,
    feedback: buildFeedback(passed, score, coverage, precision, minZoneCoverage, minZonePrecision),
  };
}

function extractAlphaMask(ctx: CanvasRenderingContext2D, width: number, height: number): Uint8Array {
  const { data } = ctx.getImageData(0, 0, width, height);
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < mask.length; i++) {
    if (data[i * 4 + 3] > 20) {
      mask[i] = 1;
    }
  }
  return mask;
}

function renderReferenceMask(targetText: string, width: number, height: number): Uint8Array | null {
  const refCanvas = document.createElement('canvas');
  refCanvas.width = width;
  refCanvas.height = height;
  const refCtx = refCanvas.getContext('2d', { willReadFrequently: true });
  if (!refCtx) return null;

  const cleanText = targetText.trim();
  const baseFontSize = Math.round(Math.min(width, height) * 0.68);
  let fontSize =
    cleanText.length > 1
      ? Math.max(20, Math.round(baseFontSize / Math.max(1, cleanText.length * 0.72)))
      : baseFontSize;

  refCtx.font = `700 ${fontSize}px "Noto Sans KR", "Malgun Gothic", sans-serif`;
  const maxAllowedWidth = width * 0.84;
  const measured = refCtx.measureText(cleanText).width;
  if (measured > maxAllowedWidth && measured > 0) {
    fontSize = Math.max(16, Math.floor((fontSize * maxAllowedWidth) / measured));
    refCtx.font = `700 ${fontSize}px "Noto Sans KR", "Malgun Gothic", sans-serif`;
  }

  refCtx.fillStyle = '#000000';
  refCtx.textAlign = 'center';
  refCtx.textBaseline = 'middle';
  refCtx.fillText(cleanText, width / 2, height / 2);

  return extractAlphaMask(refCtx, width, height);
}

/**
 * Extracts a binary ink mask (1 = dark pen/pencil stroke, 0 = bright paper)
 * from an RGBA buffer using local adaptive luminance thresholding (integral image).
 */
export function extractInkMaskFromRgba(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): Uint8Array {
  const total = width * height;
  const mask = new Uint8Array(total);
  if (total <= 0 || rgba.length < total * 4) return mask;

  const lums = new Float32Array(total);
  const stride = width + 1;
  const intLum = new Float64Array(stride * (height + 1));
  const intCnt = new Int32Array(stride * (height + 1));

  for (let y = 0; y < height; y++) {
    let rowLum = 0;
    let rowCnt = 0;
    const rowOff = y * width;
    const iRow = (y + 1) * stride;
    const pRow = y * stride;
    for (let x = 0; x < width; x++) {
      const idx = rowOff + x;
      if (rgba[idx * 4 + 3] > 20) {
        const lum = 0.299 * rgba[idx * 4] + 0.587 * rgba[idx * 4 + 1] + 0.114 * rgba[idx * 4 + 2];
        lums[idx] = lum;
        rowLum += lum;
        rowCnt++;
      }
      intLum[iRow + x + 1] = intLum[pRow + x + 1] + rowLum;
      intCnt[iRow + x + 1] = intCnt[pRow + x + 1] + rowCnt;
    }
  }

  const win = Math.max(4, Math.round(Math.min(width, height) * 0.08));
  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - win);
    const y1 = Math.min(height - 1, y + win) + 1;
    const rowOff = y * width;
    for (let x = 0; x < width; x++) {
      const idx = rowOff + x;
      if (rgba[idx * 4 + 3] <= 20) continue;
      const x0 = Math.max(0, x - win);
      const x1 = Math.min(width - 1, x + win) + 1;
      const cnt = intCnt[y1 * stride + x1] - intCnt[y0 * stride + x1] - intCnt[y1 * stride + x0] + intCnt[y0 * stride + x0];
      if (cnt <= 0) continue;
      const localLum =
        (intLum[y1 * stride + x1] - intLum[y0 * stride + x1] - intLum[y1 * stride + x0] + intLum[y0 * stride + x0]) /
        cnt;
      if (localLum >= 45 && lums[idx] < localLum - 22 && lums[idx] < 195) {
        mask[idx] = 1;
      }
    }
  }
  return mask;
}

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Returns a centered horizontal strip (80% width x 36% height) for capturing 1 line of handwriting.
 */
export function getCenterStripCropRect(sourceWidth: number, sourceHeight: number): CropRect {
  if (sourceWidth <= 0 || sourceHeight <= 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }
  const width = Math.max(1, Math.round(sourceWidth * 0.8));
  const height = Math.max(1, Math.round(sourceHeight * 0.36));
  const x = Math.round((sourceWidth - width) / 2);
  const y = Math.round((sourceHeight - height) / 2);
  return { x, y, width, height };
}

export function evaluatePaperSource(
  source: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
  sourceW: number,
  sourceH: number,
  targetText: string,
  cropCenterStrip = true
): HandwritingResult {
  const width = 320;
  const height = 240;
  if (!targetText.trim()) {
    return {
      score: 0,
      passed: false,
      coverage: 0,
      precision: 0,
      feedback: 'Không có mẫu chữ mục tiêu để kiểm tra.',
    };
  }

  const photoCanvas = document.createElement('canvas');
  photoCanvas.width = width;
  photoCanvas.height = height;
  const photoCtx = photoCanvas.getContext('2d', { willReadFrequently: true });
  if (!photoCtx) {
    return {
      score: 0,
      passed: false,
      coverage: 0,
      precision: 0,
      feedback: 'Không thể xử lý ảnh trên trình duyệt này.',
    };
  }

  photoCtx.fillStyle = '#FFFFFF';
  photoCtx.fillRect(0, 0, width, height);

  if (sourceW <= 0 || sourceH <= 0) {
    return {
      score: 0,
      passed: false,
      coverage: 0,
      precision: 0,
      feedback: 'Ảnh không hợp lệ. Hãy thử chụp lại rõ hơn.',
    };
  }

  const crop = cropCenterStrip
    ? getCenterStripCropRect(sourceW, sourceH)
    : { x: 0, y: 0, width: sourceW, height: sourceH };

  const scale = Math.min(width / crop.width, height / crop.height);
  const drawW = crop.width * scale;
  const drawH = crop.height * scale;
  photoCtx.drawImage(
    source,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    (width - drawW) / 2,
    (height - drawH) / 2,
    drawW,
    drawH
  );

  const { data } = photoCtx.getImageData(0, 0, width, height);
  const userMask = extractInkMaskFromRgba(data, width, height);
  const refMask = renderReferenceMask(targetText, width, height);
  if (!refMask) {
    return {
      score: 0,
      passed: false,
      coverage: 0,
      precision: 0,
      feedback: 'Không thể tạo mẫu tham chiếu trên trình duyệt này.',
    };
  }

  return evaluateMasks(userMask, refMask, width, height, { normalizeBounds: true });
}

export function evaluatePaperPhoto(
  image: HTMLImageElement,
  targetText: string
): HandwritingResult {
  const imgW = image.naturalWidth || image.width;
  const imgH = image.naturalHeight || image.height;
  return evaluatePaperSource(image, imgW, imgH, targetText, true);
}

export function evaluateHandwriting(
  userCanvas: HTMLCanvasElement,
  targetText: string,
  options?: HandwritingCheckOptions
): HandwritingResult {
  const { width, height } = userCanvas;
  const userCtx = userCanvas.getContext('2d', { willReadFrequently: true });
  if (!userCtx || width <= 0 || height <= 0) {
    return {
      score: 0,
      passed: false,
      coverage: 0,
      precision: 0,
      feedback: 'Không thể đọc dữ liệu từ khung vẽ.',
    };
  }

  const userMask = extractAlphaMask(userCtx, width, height);
  if (!targetText.trim()) {
    return {
      score: 0,
      passed: false,
      coverage: 0,
      precision: 0,
      feedback: 'Không có mẫu chữ mục tiêu để kiểm tra.',
    };
  }

  const refMask = renderReferenceMask(targetText, width, height);
  if (!refMask) {
    return {
      score: 0,
      passed: false,
      coverage: 0,
      precision: 0,
      feedback: 'Không thể tạo mẫu tham chiếu trên trình duyệt này.',
    };
  }

  return evaluateMasks(userMask, refMask, width, height, options);
}
