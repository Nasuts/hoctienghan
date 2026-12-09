import type { HandwritingResult } from '../types/learning';

export interface HandwritingCheckOptions {
  normalizeBounds?: boolean;
}

const NORM_SIZE = 64;
const PASS_SCORE_THRESHOLD = 60;
const MIN_COVERAGE_THRESHOLD = 0.45;
const MIN_PRECISION_THRESHOLD = 0.45;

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

/**
 * Crops a mask to its non-zero bounding box, centers it in a square to preserve
 * aspect ratio (preventing thin strokes like ㅣ or ㅡ from distorting), and
 * resamples it into a NORM_SIZE x NORM_SIZE grid.
 */
function normalizeMaskToGrid(mask: Uint8Array, width: number, height: number): Uint8Array {
  const box = getBoundingBox(mask, width, height);
  const out = new Uint8Array(NORM_SIZE * NORM_SIZE);
  if (!box) return out;

  const bw = box.maxX - box.minX + 1;
  const bh = box.maxY - box.minY + 1;
  const squareSize = Math.max(bw, bh);
  const offsetX = Math.floor((squareSize - bw) / 2);
  const offsetY = Math.floor((squareSize - bh) / 2);

  if (squareSize <= NORM_SIZE) {
    for (let ty = 0; ty < NORM_SIZE; ty++) {
      const sy = Math.floor((ty * squareSize) / NORM_SIZE) - offsetY;
      if (sy < 0 || sy >= bh) continue;
      const srcRow = (box.minY + sy) * width;
      const dstRow = ty * NORM_SIZE;
      for (let tx = 0; tx < NORM_SIZE; tx++) {
        const sx = Math.floor((tx * squareSize) / NORM_SIZE) - offsetX;
        if (sx >= 0 && sx < bw && mask[srcRow + box.minX + sx] > 0) {
          out[dstRow + tx] = 1;
        }
      }
    }
  } else {
    for (let sy = 0; sy < bh; sy++) {
      const srcRow = (box.minY + sy) * width;
      const ty = Math.min(NORM_SIZE - 1, Math.floor(((sy + offsetY) * NORM_SIZE) / squareSize));
      const dstRow = ty * NORM_SIZE;
      for (let sx = 0; sx < bw; sx++) {
        if (mask[srcRow + box.minX + sx] > 0) {
          const tx = Math.min(NORM_SIZE - 1, Math.floor(((sx + offsetX) * NORM_SIZE) / squareSize));
          out[dstRow + tx] = 1;
        }
      }
    }
  }

  return out;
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

function buildFeedback(passed: boolean, score: number, coverage: number, precision: number): string {
  if (passed) {
    return score >= 85
      ? 'Xuất sắc! Nét chữ rất chuẩn và cân đối.'
      : 'Tốt! Bạn đã viết đúng hình dạng chữ.';
  }
  if (precision < MIN_PRECISION_THRESHOLD && coverage >= MIN_COVERAGE_THRESHOLD) {
    return 'Có quá nhiều nét thừa ngoài mẫu. Hãy viết gọn hơn nhé!';
  }
  if (coverage < MIN_COVERAGE_THRESHOLD) {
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
  const evalW = normalize ? NORM_SIZE : width;
  const evalH = normalize ? NORM_SIZE : height;
  const uMask = normalize ? normalizeMaskToGrid(userMask, width, height) : userMask;
  const rMask = normalize ? normalizeMaskToGrid(refMask, width, height) : refMask;

  const radius = Math.max(2, Math.round(Math.min(evalW, evalH) * 0.05));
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
  const score = Math.round(f1 * 100);

  const passed =
    score >= PASS_SCORE_THRESHOLD &&
    coverage >= MIN_COVERAGE_THRESHOLD &&
    precision >= MIN_PRECISION_THRESHOLD;

  return {
    score,
    passed,
    coverage,
    precision,
    feedback: buildFeedback(passed, score, coverage, precision),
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
      feedback: 'Bạn chưa viết nét nào. Hãy thử viết lên khung nhé!',
    };
  }

  const userMask = extractAlphaMask(userCtx, width, height);
  if (countNonZero(userMask) === 0) {
    return {
      score: 0,
      passed: false,
      coverage: 0,
      precision: 0,
      feedback: 'Bạn chưa viết nét nào. Hãy thử viết lên khung nhé!',
    };
  }

  const refCanvas = document.createElement('canvas');
  refCanvas.width = width;
  refCanvas.height = height;
  const refCtx = refCanvas.getContext('2d', { willReadFrequently: true });
  if (!refCtx) {
    return {
      score: 0,
      passed: false,
      coverage: 0,
      precision: 0,
      feedback: 'Không thể tạo mẫu tham chiếu trên trình duyệt này.',
    };
  }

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

  const refMask = extractAlphaMask(refCtx, width, height);
  return evaluateMasks(userMask, refMask, width, height, options);
}
