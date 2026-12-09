import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { ReviewCard } from '../types/learning';
import { listenKorean, matchesKoreanSpeech, speakKorean } from '../utils/speech';
import { WritingCanvas } from './WritingCanvas';

export interface ReviewDeckViewProps {
  reviewDeck: ReviewCard[];
  masteredReviewIds: string[];
  onMarkMastered: (id: string, mastered: boolean) => void;
  onAddStarterPack: () => void;
  onGoToLearn: () => void;
}

export function ReviewDeckView({
  reviewDeck,
  masteredReviewIds,
  onMarkMastered,
  onAddStarterPack,
  onGoToLearn,
}: ReviewDeckViewProps) {
  const [selectedCardId, setSelectedCardId] = useState<string>(() => reviewDeck[0]?.id ?? '');
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [writePassed, setWritePassed] = useState(false);
  const [speakPassed, setSpeakPassed] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const stopListeningRef = useRef<(() => void) | null>(null);
  const challengeRef = useRef<HTMLDivElement | null>(null);

  const stopListening = useCallback(() => {
    if (stopListeningRef.current) {
      stopListeningRef.current();
      stopListeningRef.current = null;
    }
    setIsListening(false);
  }, []);

  const selectedCard = useMemo(() => {
    if (reviewDeck.length === 0) return null;
    return reviewDeck.find((card) => card.id === selectedCardId) ?? reviewDeck[0];
  }, [reviewDeck, selectedCardId]);

  const activeCardId = selectedCard?.id ?? '';
  const isMastered = activeCardId ? masteredReviewIds.includes(activeCardId) : false;

  const resetChallengeState = useCallback(() => {
    stopListening();
    setShowHint(false);
    setShowAnswer(false);
    setWritePassed(false);
    setSpeakPassed(false);
    setSpokenTranscript(null);
    setSpeechError(null);
  }, [stopListening]);

  // Clean up speech recognition on card change or unmount.
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [activeCardId, stopListening]);

  // Automatically mark card mastered once both write and speak steps pass.
  useEffect(() => {
    if (activeCardId && writePassed && speakPassed && !isMastered) {
      onMarkMastered(activeCardId, true);
    }
  }, [activeCardId, writePassed, speakPassed, isMastered, onMarkMastered]);

  const handleSelectCard = (cardId: string) => {
    setSelectedCardId(cardId);
    resetChallengeState();
    requestAnimationFrame(() => {
      challengeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleToggleMic = () => {
    if (!selectedCard) return;
    if (isListening) {
      stopListening();
      return;
    }

    setSpeechError(null);
    setSpokenTranscript(null);
    setIsListening(true);

    const target = selectedCard.targetKorean;
    const stop = listenKorean(
      (transcript) => {
        stopListeningRef.current = null;
        setIsListening(false);
        setSpokenTranscript(transcript);
        if (matchesKoreanSpeech(transcript, target)) {
          setSpeakPassed(true);
          setSpeechError(null);
        } else {
          setSpeechError(`Nghe được "${transcript}" — chưa khớp với đáp án, hãy thử lại.`);
        }
      },
      (msg) => {
        stopListeningRef.current = null;
        setIsListening(false);
        setSpeechError(msg);
      }
    );

    stopListeningRef.current = stop;
  };

  const handleResetMastered = () => {
    if (!selectedCard) return;
    onMarkMastered(selectedCard.id, false);
    resetChallengeState();
  };

  if (reviewDeck.length === 0) {
    return (
      <section aria-label="Ôn tập chủ động">
        <div
          className="card"
          style={{
            maxWidth: 560,
            margin: '0 auto',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            padding: '36px 24px',
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <BookOpen size={28} aria-hidden="true" />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Kho ôn tập đang trống</h2>
          <p style={{ margin: 0, color: 'var(--color-text-muted)', maxWidth: 420 }}>
            Hãy đánh dấu &ldquo;Thêm vào kho ôn&rdquo; ở mục Bảng chữ cái hoặc Từ vựng, hoặc thêm nhanh 5 từ cơ bản để trải nghiệm ngay.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 4 }}>
            <button type="button" className="btn btn-primary" onClick={onAddStarterPack}>
              <Sparkles size={18} aria-hidden="true" />
              <span>Thêm nhanh 5 từ cơ bản để thử</span>
            </button>
            <button type="button" className="btn" onClick={onGoToLearn}>
              <BookOpen size={18} aria-hidden="true" />
              <span>Đi đến Bảng chữ cái</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  const masteredCount = reviewDeck.filter((c) => masteredReviewIds.includes(c.id)).length;
  const revealKorean = showAnswer || isMastered || (writePassed && speakPassed);

  return (
    <section aria-label="Ôn tập chủ động" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Chọn thẻ tiếng Việt để nhớ lại tiếng Hàn</h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
              Nhìn nghĩa tiếng Việt, tự viết lại chữ Hangul và đọc to để xác nhận thuộc bài.
            </p>
          </div>
          <span className="badge badge-success">
            Đã thuộc {masteredCount}/{reviewDeck.length}
          </span>
        </div>

        <div className="grid-cards">
          {reviewDeck.map((card) => {
            const selected = selectedCard?.id === card.id;
            const mastered = masteredReviewIds.includes(card.id);
            const tagLabel = card.kind === 'hangul' ? 'Chữ cái' : card.hint || 'Từ vựng';

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleSelectCard(card.id)}
                aria-pressed={selected}
                style={{
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderRadius: 'var(--radius-md)',
                  border: selected
                    ? '2px solid var(--color-primary)'
                    : '1px solid var(--color-border-strong)',
                  background: selected ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                  boxShadow: selected
                    ? '0 3px 0 var(--color-primary-dark)'
                    : '0 2px 0 var(--color-border)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                  minHeight: 96,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
                    {tagLabel}
                  </span>
                  {mastered && (
                    <span className="badge badge-success" style={{ fontSize: '0.75rem' }}>
                      <CheckCircle2 size={13} aria-hidden="true" />
                      <span>Đã thuộc</span>
                    </span>
                  )}
                </div>

                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-text)' }}>
                  {card.promptVi}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selectedCard && (
        <div
          ref={challengeRef}
          className="card"
          style={{ display: 'flex', flexDirection: 'column', gap: 16, scrollMarginTop: 12 }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              paddingBottom: 14,
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                Thử thách nhớ chủ động
              </div>
              <h3 style={{ margin: '2px 0 0', fontSize: '1.35rem', fontWeight: 800 }}>
                {selectedCard.promptVi}
              </h3>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="btn"
                onClick={() => setShowHint((prev) => !prev)}
                aria-pressed={showHint}
              >
                {showHint ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                <span>{showHint ? 'Ẩn gợi ý mờ' : 'Hiện gợi ý mờ'}</span>
              </button>

              <button
                type="button"
                className="btn"
                onClick={() => setShowAnswer((prev) => !prev)}
                aria-pressed={showAnswer}
              >
                {showAnswer ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                <span>{showAnswer ? 'Ẩn đáp án' : 'Hiện đáp án'}</span>
              </button>
            </div>
          </div>

          {revealKorean && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                background: isMastered ? 'var(--color-success-soft)' : 'var(--color-primary-soft)',
                border: '1px solid var(--color-border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                <span className="kr-text" style={{ fontSize: '2rem', fontWeight: 700 }}>
                  {selectedCard.targetKorean}
                </span>
                <span style={{ fontWeight: 700, color: 'var(--color-text)' }}>
                  {selectedCard.reading}
                </span>
                {selectedCard.hint && (
                  <span style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                    ({selectedCard.hint})
                  </span>
                )}
              </div>

              {isMastered && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-success">
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>Hoàn thành thẻ</span>
                  </span>
                  <button type="button" className="btn" onClick={handleResetMastered}>
                    <RotateCcw size={16} aria-hidden="true" />
                    <span>Cần ôn thêm</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="split-layout">
            {/* Step 1: Write */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                padding: 16,
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface-subtle)',
                border: '1px solid var(--color-border)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: '0.98rem' }}>Bước 1 — Viết lại bằng tiếng Hàn</strong>
                {writePassed && (
                  <span className="badge badge-success">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>Đạt</span>
                  </span>
                )}
              </div>

              <WritingCanvas
                targetText={selectedCard.targetKorean}
                showGuide={showHint}
                normalizeBounds={true}
                onPass={() => setWritePassed(true)}
              />
            </div>

            {/* Step 2: Speak */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                padding: 16,
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface-subtle)',
                border: '1px solid var(--color-border)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: '0.98rem' }}>Bước 2 — Đọc lại bằng tiếng Hàn</strong>
                {speakPassed && (
                  <span className="badge badge-success">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>Đạt</span>
                  </span>
                )}
              </div>

              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                Bấm micro để đọc to từ/chữ tiếng Hàn. Nếu thiết bị không có micro, bạn có thể nghe mẫu và tự xác nhận.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className={`btn ${isListening ? 'btn-primary' : ''}`}
                  onClick={handleToggleMic}
                  aria-pressed={isListening}
                >
                  {isListening ? <MicOff size={18} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
                  <span>{isListening ? 'Đang nghe... (Bấm để dừng)' : 'Nói vào micro'}</span>
                </button>

                <button
                  type="button"
                  className="btn"
                  onClick={() => speakKorean(selectedCard.targetKorean)}
                >
                  <Volume2 size={18} aria-hidden="true" />
                  <span>Nghe mẫu</span>
                </button>

                <button
                  type="button"
                  className={`btn ${speakPassed ? 'btn-success' : ''}`}
                  onClick={() => setSpeakPassed(true)}
                  disabled={speakPassed}
                >
                  <Check size={18} aria-hidden="true" />
                  <span>{speakPassed ? 'Đã xác nhận đọc' : 'Tự xác nhận đã đọc'}</span>
                </button>
              </div>

              {spokenTranscript && !speechError && (
                <div role="status" aria-live="polite" className="badge badge-success" style={{ padding: '8px 12px' }}>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>Bạn đọc: &ldquo;{spokenTranscript}&rdquo; — Chính xác!</span>
                </div>
              )}

              {speechError && (
                <div role="status" aria-live="polite" className="badge badge-hint" style={{ padding: '8px 12px' }}>
                  <AlertCircle size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
                  <span>{speechError}</span>
                </div>
              )}

              {writePassed && speakPassed && !isMastered && (
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={() => onMarkMastered(selectedCard.id, true)}
                >
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>Hoàn thành thẻ này</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ReviewDeckView;
