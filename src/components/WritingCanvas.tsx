import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Camera, Check, CheckCircle2, RotateCcw, Undo2, Upload, X } from 'lucide-react';
import type { HandwritingResult } from '../types/learning';
import {
  evaluateHandwriting,
  evaluatePaperPhoto,
  evaluatePaperSource,
  getCenterStripCropRect,
} from '../utils/handwritingCheck';

export interface WritingCanvasProps {
  targetText: string;
  showGuide?: boolean;
  normalizeBounds?: boolean;
  onPass?: () => void;
  width?: number;
  height?: number;
}

const STROKE_COLOR = '#4F46E5';
const STROKE_WIDTH = 10;

function getGuideFontSize(text: string, width: number, height: number): number {
  const baseFontSize = Math.round(Math.min(width, height) * 0.68);
  if (text.length <= 1) return baseFontSize;
  const lengthScale = text.length > 2 ? text.length * 0.72 : text.length * 0.78;
  return Math.max(20, Math.round(baseFontSize / Math.max(1, lengthScale)));
}

function getCanvasPoint(
  canvas: HTMLCanvasElement,
  e: React.PointerEvent<HTMLCanvasElement>
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const contentW = canvas.clientWidth || rect.width;
  const contentH = canvas.clientHeight || rect.height;
  const scaleX = contentW > 0 ? canvas.width / contentW : 1;
  const scaleY = contentH > 0 ? canvas.height / contentH : 1;
  return {
    x: (e.clientX - rect.left - canvas.clientLeft) * scaleX,
    y: (e.clientY - rect.top - canvas.clientTop) * scaleY,
  };
}

export function WritingCanvas({
  targetText,
  showGuide = true,
  normalizeBounds = false,
  onPass,
  width = 320,
  height = 240,
}: WritingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isDrawingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const metricsRef = useRef<{
    left: number;
    top: number;
    scaleX: number;
    scaleY: number;
  } | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [result, setResult] = useState<HandwritingResult | null>(null);
  const [paperPreviewUrl, setPaperPreviewUrl] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
  }, []);

  const clearCanvas = useCallback(() => {
    stopCamera();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    isDrawingRef.current = false;
    activePointerIdRef.current = null;
    lastPointRef.current = null;
    metricsRef.current = null;
    historyRef.current = [];
    setCanUndo(false);
    setResult(null);
    setPaperPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [stopCamera]);

  useEffect(() => {
    clearCanvas();
  }, [targetText, width, height, clearCanvas]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {
        // Ignore autoplay promise rejection
      });
    }
  }, [cameraOpen]);

  useEffect(() => {
    if (!cameraOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stopCamera();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cameraOpen, stopCamera]);

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const previous = historyRef.current.pop();
    if (!canvas || !ctx || !previous) {
      setCanUndo(false);
      return;
    }
    ctx.putImageData(previous, 0, 0);
    setCanUndo(historyRef.current.length > 0);
    setResult(null);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    try {
      const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
      historyRef.current.push(snapshot);
      if (historyRef.current.length > 25) {
        historyRef.current.shift();
      }
      setCanUndo(true);
    } catch {
      // Ignore snapshot errors on zero-sized canvas
    }

    e.preventDefault();
    try {
      canvas.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic pointer events without active capture target
    }

    const rect = canvas.getBoundingClientRect();
    const contentW = canvas.clientWidth || rect.width;
    const contentH = canvas.clientHeight || rect.height;
    metricsRef.current = {
      left: rect.left + canvas.clientLeft,
      top: rect.top + canvas.clientTop,
      scaleX: contentW > 0 ? canvas.width / contentW : 1,
      scaleY: contentH > 0 ? canvas.height / contentH : 1,
    };
    const point = getCanvasPoint(canvas, e);
    isDrawingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    lastPointRef.current = point;

    ctx.save();
    ctx.fillStyle = STROKE_COLOR;
    ctx.beginPath();
    ctx.arc(point.x, point.y, STROKE_WIDTH / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || activePointerIdRef.current !== e.pointerId) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const last = lastPointRef.current;
    if (!canvas || !ctx || !last) return;

    const m = metricsRef.current;
    const point = m
      ? {
          x: (e.clientX - m.left) * m.scaleX,
          y: (e.clientY - m.top) * m.scaleY,
        }
      : getCanvasPoint(canvas, e);
    ctx.strokeStyle = STROKE_COLOR;
    ctx.lineWidth = STROKE_WIDTH;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();

    lastPointRef.current = point;
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    isDrawingRef.current = false;
    activePointerIdRef.current = null;
    lastPointRef.current = null;
    metricsRef.current = null;

    const canvas = canvasRef.current;
    try {
      if (canvas?.hasPointerCapture?.(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore in environments without pointer capture support
    }
  };

  const handleCheck = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const checkResult = evaluateHandwriting(canvas, targetText, { normalizeBounds });
    setResult(checkResult);
    if (checkResult.passed) {
      onPass?.();
    }
  };

  const handleOpenCamera = async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      fileInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      // Fallback to file picker if camera permission denied or unsupported
      fileInputRef.current?.click();
    }
  };

  const handleCaptureFromCamera = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth <= 0 || video.videoHeight <= 0) return;

    const crop = getCenterStripCropRect(video.videoWidth, video.videoHeight);
    const thumbCanvas = document.createElement('canvas');
    thumbCanvas.width = crop.width;
    thumbCanvas.height = crop.height;
    const thumbCtx = thumbCanvas.getContext('2d');
    if (thumbCtx) {
      thumbCtx.drawImage(
        video,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        crop.width,
        crop.height
      );
      const dataUrl = thumbCanvas.toDataURL('image/jpeg', 0.85);
      setPaperPreviewUrl((prev) => {
        if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
        return dataUrl;
      });
    }

    const checkResult = evaluatePaperSource(
      video,
      video.videoWidth,
      video.videoHeight,
      targetText,
      true
    );
    stopCamera();
    setResult(checkResult);
    if (checkResult.passed) {
      onPass?.();
    }
  };

  const handlePaperFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setPaperPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });

    const img = new Image();
    img.onload = () => {
      const checkResult = evaluatePaperPhoto(img, targetText);
      setResult(checkResult);
      if (checkResult.passed) {
        onPass?.();
      }
    };
    img.onerror = () => {
      setResult({
        score: 0,
        passed: false,
        coverage: 0,
        precision: 0,
        feedback: 'Không đọc được file ảnh này. Hãy thử ảnh khác nhé!',
      });
    };
    img.src = objectUrl;
  };

  const cleanText = targetText.trim();
  const guideFontSize = getGuideFontSize(cleanText, width, height);
  const badgeVariant = result
    ? result.passed
      ? 'badge-success'
      : result.score > 0
        ? 'badge-hint'
        : 'badge-danger'
    : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, width: '100%' }}>
      <div
        className="writing-canvas-box"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: width,
          aspectRatio: `${width} / ${height}`,
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: 0,
              right: 0,
              borderTop: '1px dashed var(--color-border-strong)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 0,
              bottom: 0,
              borderLeft: '1px dashed var(--color-border-strong)',
            }}
          />
        </div>

        {showGuide && cleanText.length > 0 && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          >
            <span
              className="kr-text"
              style={{
                fontSize: guideFontSize,
                fontWeight: 700,
                lineHeight: 1,
                color: 'var(--color-text)',
                opacity: 0.14,
                whiteSpace: 'nowrap',
              }}
            >
              {cleanText}
            </span>
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="writing-canvas"
          aria-label={`Khung tập viết chữ ${cleanText || 'tiếng Hàn'}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          style={{
            position: 'relative',
            zIndex: 1,
            width: '100%',
            height: '100%',
            background: 'transparent',
          }}
        />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        <button type="button" className="btn" onClick={handleUndo} disabled={!canUndo}>
          <Undo2 size={18} aria-hidden="true" />
          <span>Hoàn tác</span>
        </button>
        <button type="button" className="btn" onClick={clearCanvas}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Xóa viết lại</span>
        </button>
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <Check size={18} aria-hidden="true" />
          <span>Kiểm tra chữ</span>
        </button>
        <button
          type="button"
          className="btn"
          onClick={cameraOpen ? stopCamera : handleOpenCamera}
          title="Mở camera đặt 1 dòng chữ vào khung giữa để chấm"
        >
          {cameraOpen ? <X size={18} aria-hidden="true" /> : <Camera size={18} aria-hidden="true" />}
          <span>{cameraOpen ? 'Đóng camera' : 'Chụp ảnh giấy'}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={handlePaperFileChange}
        />
      </div>

      {cameraOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Chụp ảnh chữ viết trên giấy"
          onClick={stopCamera}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(15, 23, 42, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 480,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              padding: 16,
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-surface)',
              boxShadow: '0 20px 50px rgba(15, 23, 42, 0.35)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <strong style={{ fontSize: '0.98rem' }}>
                Chụp ảnh giấy{cleanText ? ` — ${cleanText}` : ''}
              </strong>
              <button
                type="button"
                className="btn"
                onClick={stopCamera}
                aria-label="Đóng camera"
                style={{ padding: '6px 10px' }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '4 / 3',
                overflow: 'hidden',
                borderRadius: 'var(--radius-sm)',
                background: '#0F172A',
              }}
            >
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
              {/* Center 1-line strip overlay (80% width x 36% height) */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '10%',
                  top: '32%',
                  width: '80%',
                  height: '36%',
                  border: '2px solid #FFFFFF',
                  borderRadius: 8,
                  boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.55)',
                  pointerEvents: 'none',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  paddingBottom: 4,
                }}
              >
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    background: 'rgba(79, 70, 229, 0.85)',
                    padding: '2px 8px',
                    borderRadius: 999,
                  }}
                >
                  Đưa 1 dòng chữ vào khung giữa
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button type="button" className="btn btn-success" onClick={handleCaptureFromCamera}>
                <Camera size={17} aria-hidden="true" />
                <span>Chụp & Chấm ngay</span>
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  stopCamera();
                  fileInputRef.current?.click();
                }}
              >
                <Upload size={17} aria-hidden="true" />
                <span>Chọn ảnh</span>
              </button>
              <button type="button" className="btn" onClick={stopCamera}>
                <X size={17} aria-hidden="true" />
                <span>Đóng</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {paperPreviewUrl && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '6px 10px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface-subtle)',
            fontSize: '0.8rem',
            color: 'var(--color-text-muted)',
          }}
        >
          <img
            src={paperPreviewUrl}
            alt="Ảnh chữ viết trên giấy"
            style={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 6 }}
          />
          <span>Đang chấm từ ảnh giấy (chụp rõ 1 chữ/từ trên nền trắng sáng)</span>
        </div>
      )}

      {result && (
        <div
          role="status"
          aria-live="polite"
          className={`badge ${badgeVariant}`}
          style={{ padding: '8px 14px', fontSize: '0.9rem', textAlign: 'center' }}
        >
          {result.passed ? (
            <CheckCircle2 size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
          ) : (
            <AlertCircle size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
          )}
          <span>
            <strong>{result.score}%</strong> — {result.feedback}
          </span>
        </div>
      )}
    </div>
  );
}

export default WritingCanvas;
