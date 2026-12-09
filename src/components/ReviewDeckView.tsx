import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FolderCog,
  Lock,
  Mic,
  MicOff,
  Pencil,
  Plus,
  Shuffle,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  Zap,
} from 'lucide-react';
import type { ReviewCard, ReviewItemPatch } from '../types/learning';
import { listenKorean, matchesKoreanSpeech, speakKorean } from '../utils/speech';
import { WritingCanvas } from './WritingCanvas';

export interface ReviewDeckViewProps {
  reviewDeck: ReviewCard[];
  masteredReviewIds: string[];
  onMarkMastered: (id: string, mastered: boolean) => void;
  onAddStarterPack: () => void;
  onAddCustomWord: (input: ReviewItemPatch) => void;
  onUpdateDeckItem: (id: string, patch: ReviewItemPatch) => void;
  onRemoveFromDeck: (id: string) => void;
  onExportBackup: () => string;
  onImportBackup: (rawJson: string) => { ok: boolean; message: string };
  onGoToLearn: () => void;
}

type ReviewMode = 'overview' | 'manage' | 'session';

function shuffleCards(cards: ReviewCard[]): ReviewCard[] {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ReviewDeckView({
  reviewDeck,
  masteredReviewIds,
  onMarkMastered,
  onAddStarterPack,
  onAddCustomWord,
  onUpdateDeckItem,
  onRemoveFromDeck,
  onExportBackup,
  onImportBackup,
  onGoToLearn,
}: ReviewDeckViewProps) {
  const [mode, setMode] = useState<ReviewMode>('overview');

  // Random review session state
  const [sessionCards, setSessionCards] = useState<ReviewCard[]>([]);
  const [sessionIndex, setSessionIndex] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);

  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [writePassed, setWritePassed] = useState(false);
  const [speakPassed, setSpeakPassed] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  // Add / Edit form state in Manage mode
  const [newKorean, setNewKorean] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [newReading, setNewReading] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editKorean, setEditKorean] = useState('');
  const [editMeaning, setEditMeaning] = useState('');
  const [editReading, setEditReading] = useState('');
  const [backupNotice, setBackupNotice] = useState<{ ok: boolean; message: string } | null>(null);

  const stopListeningRef = useRef<(() => void) | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const stopListening = useCallback(() => {
    if (stopListeningRef.current) {
      stopListeningRef.current();
      stopListeningRef.current = null;
    }
    setIsListening(false);
  }, []);

  const resetChallengeState = useCallback(() => {
    stopListening();
    setShowHint(false);
    setShowAnswer(false);
    setWritePassed(false);
    setSpeakPassed(false);
    setSpokenTranscript(null);
    setSpeechError(null);
  }, [stopListening]);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  const currentCard = sessionCards[sessionIndex] ?? null;
  const masteredCount = useMemo(
    () => reviewDeck.filter((c) => masteredReviewIds.includes(c.id)).length,
    [reviewDeck, masteredReviewIds]
  );

  // Auto-mark mastered once both write and speak pass for the current session card
  useEffect(() => {
    if (
      mode === 'session' &&
      currentCard &&
      writePassed &&
      speakPassed &&
      !masteredReviewIds.includes(currentCard.id)
    ) {
      onMarkMastered(currentCard.id, true);
    }
  }, [mode, currentCard, writePassed, speakPassed, masteredReviewIds, onMarkMastered]);

  const startRandomSession = () => {
    if (reviewDeck.length === 0) return;
    setSessionCards(shuffleCards(reviewDeck));
    setSessionIndex(0);
    setSessionDone(false);
    resetChallengeState();
    setMode('session');
  };

  const startQuick10Session = () => {
    if (reviewDeck.length === 0) return;
    const unmastered = reviewDeck.filter((c) => !masteredReviewIds.includes(c.id));
    const mastered = reviewDeck.filter((c) => masteredReviewIds.includes(c.id));
    const prioritized = [...shuffleCards(unmastered), ...shuffleCards(mastered)].slice(0, 10);
    setSessionCards(prioritized);
    setSessionIndex(0);
    setSessionDone(false);
    resetChallengeState();
    setMode('session');
  };

  const handleExportBackup = () => {
    const json = onExportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hangul-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice({ ok: true, message: 'Đã tải xuống file sao lưu tiến độ.' });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setBackupNotice(onImportBackup(content));
    };
    reader.onerror = () => {
      setBackupNotice({ ok: false, message: 'Không đọc được file sao lưu này.' });
    };
    reader.readAsText(file);
  };

  const handleNextCard = () => {
    if (!writePassed || !speakPassed) return;
    resetChallengeState();
    if (sessionIndex + 1 >= sessionCards.length) {
      setSessionDone(true);
    } else {
      setSessionIndex((prev) => prev + 1);
    }
  };

  const handleExitSession = () => {
    resetChallengeState();
    setMode('overview');
  };

  const handleToggleMic = () => {
    if (!currentCard) return;
    if (isListening) {
      stopListening();
      return;
    }

    setSpeechError(null);
    setSpokenTranscript(null);
    setIsListening(true);

    const target = currentCard.targetKorean;
    const stop = listenKorean(
      (transcript) => {
        stopListeningRef.current = null;
        setIsListening(false);
        setSpokenTranscript(transcript);
        if (matchesKoreanSpeech(transcript, target)) {
          setSpeakPassed(true);
          setSpeechError(null);
        } else {
          setSpeechError(`Nghe được "${transcript}" — chưa khớp đáp án, hãy đọc lại nhé.`);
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

  const handleAddWordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKorean.trim() || !newMeaning.trim()) return;
    onAddCustomWord({
      targetKorean: newKorean,
      promptVi: newMeaning,
      reading: newReading,
    });
    setNewKorean('');
    setNewMeaning('');
    setNewReading('');
  };

  const handleStartEdit = (card: ReviewCard) => {
    setEditingId(card.id);
    setEditKorean(card.targetKorean);
    setEditMeaning(card.promptVi);
    setEditReading(card.reading);
  };

  const handleSaveEdit = (id: string) => {
    if (!editKorean.trim() || !editMeaning.trim()) return;
    onUpdateDeckItem(id, {
      targetKorean: editKorean,
      promptVi: editMeaning,
      reading: editReading,
    });
    setEditingId(null);
  };

  // MODE 2: MANAGE REVIEW BANK (VIEW / ADD / EDIT / DELETE)
  if (mode === 'manage') {
    return (
      <section aria-label="Quản lý kho từ ôn tập" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Kho từ ôn tập ({reviewDeck.length} từ)</h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
              Thêm từ mới của riêng bạn, sửa nội dung hoặc xóa bớt từ khỏi kho ôn.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn" onClick={() => setMode('overview')}>
              <ArrowLeft size={17} aria-hidden="true" />
              <span>Quay lại</span>
            </button>
            {reviewDeck.length > 0 && (
              <button type="button" className="btn btn-primary" onClick={startRandomSession}>
                <Shuffle size={17} aria-hidden="true" />
                <span>Bắt đầu ôn</span>
              </button>
            )}
          </div>
        </div>

        <form
          onSubmit={handleAddWordSubmit}
          className="card"
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <h3 style={{ margin: 0, fontSize: '1rem' }}>Thêm từ mới vào kho</h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 10,
            }}
          >
            <input
              type="text"
              value={newKorean}
              onChange={(e) => setNewKorean(e.target.value)}
              placeholder="Tiếng Hàn (vd: 사랑해)"
              aria-label="Tiếng Hàn"
              required
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border-strong)',
                minHeight: 44,
              }}
            />
            <input
              type="text"
              value={newMeaning}
              onChange={(e) => setNewMeaning(e.target.value)}
              placeholder="Nghĩa tiếng Việt (vd: Yêu)"
              aria-label="Nghĩa tiếng Việt"
              required
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border-strong)',
                minHeight: 44,
              }}
            />
            <input
              type="text"
              value={newReading}
              onChange={(e) => setNewReading(e.target.value)}
              placeholder="Cách đọc (không bắt buộc)"
              aria-label="Cách đọc"
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border-strong)',
                minHeight: 44,
              }}
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary">
              <Plus size={18} aria-hidden="true" />
              <span>Thêm vào kho</span>
            </button>
          </div>
        </form>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {reviewDeck.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--color-text-muted)', textAlign: 'center', padding: 16 }}>
              Kho đang trống. Hãy thêm từ mới ở trên hoặc bấm thêm nhanh 5 từ cơ bản.
            </p>
          ) : (
            reviewDeck.map((card) => {
              const isEditing = editingId === card.id;
              return (
                <div
                  key={card.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-surface-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  {isEditing ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                          gap: 8,
                        }}
                      >
                        <input
                          type="text"
                          value={editKorean}
                          onChange={(e) => setEditKorean(e.target.value)}
                          aria-label="Sửa tiếng Hàn"
                          style={{
                            padding: '8px 10px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--color-border-strong)',
                            minHeight: 42,
                          }}
                        />
                        <input
                          type="text"
                          value={editMeaning}
                          onChange={(e) => setEditMeaning(e.target.value)}
                          aria-label="Sửa nghĩa tiếng Việt"
                          style={{
                            padding: '8px 10px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--color-border-strong)',
                            minHeight: 42,
                          }}
                        />
                        <input
                          type="text"
                          value={editReading}
                          onChange={(e) => setEditReading(e.target.value)}
                          aria-label="Sửa cách đọc"
                          placeholder="Cách đọc"
                          style={{
                            padding: '8px 10px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--color-border-strong)',
                            minHeight: 42,
                          }}
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-success"
                          onClick={() => handleSaveEdit(card.id)}
                        >
                          <Check size={16} aria-hidden="true" />
                          <span>Lưu</span>
                        </button>
                        <button
                          type="button"
                          className="btn"
                          onClick={() => setEditingId(null)}
                        >
                          Hủy
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '1rem' }}>{card.promptVi}</strong>
                          <span className="badge badge-primary" style={{ fontSize: '0.72rem' }}>
                            {card.isCustom ? 'Tự thêm' : card.kind === 'hangul' ? 'Chữ cái' : card.hint || 'Từ vựng'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
                          <span className="kr-text" style={{ fontWeight: 700, color: 'var(--color-primary-dark)' }}>
                            {card.targetKorean}
                          </span>
                          {card.reading && <span> · {card.reading}</span>}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="btn"
                          onClick={() => handleStartEdit(card)}
                          aria-label={`Sửa ${card.promptVi}`}
                        >
                          <Pencil size={16} aria-hidden="true" />
                          <span>Sửa</span>
                        </button>
                        <button
                          type="button"
                          className="btn"
                          onClick={() => onRemoveFromDeck(card.id)}
                          aria-label={`Xóa ${card.promptVi}`}
                          style={{ color: 'var(--color-danger-text)' }}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                          <span>Xóa</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    );
  }

  // MODE 3: RANDOM ACTIVE RECALL SESSION
  if (mode === 'session') {
    if (sessionDone || !currentCard) {
      return (
        <section aria-label="Hoàn thành phiên ôn tập">
          <div className="card" style={{ textAlign: 'center', padding: '32px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-success-soft)',
                color: 'var(--color-success-dark)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle2 size={32} aria-hidden="true" />
            </div>
            <h2 style={{ margin: 0, fontSize: '1.3rem' }}>
              Hoàn thành vòng ôn tập ({sessionCards.length}/{sessionCards.length} từ)!
            </h2>
            <p style={{ margin: 0, color: 'var(--color-text-muted)', maxWidth: 420 }}>
              Bạn đã viết đúng và đọc đúng toàn bộ các từ trong lượt này. Hãy trộn ngẫu nhiên vòng mới để nhớ sâu hơn!
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
              <button type="button" className="btn btn-primary" onClick={startRandomSession}>
                <Shuffle size={18} aria-hidden="true" />
                <span>Ôn lại vòng mới (trộn ngẫu nhiên)</span>
              </button>
              <button type="button" className="btn" onClick={handleExitSession}>
                <span>Về kho ôn tập</span>
              </button>
            </div>
          </div>
        </section>
      );
    }

    const canAdvance = writePassed && speakPassed;
    const isLastCard = sessionIndex + 1 >= sessionCards.length;
    const revealKorean = showAnswer || canAdvance;

    return (
      <section aria-label="Phiên ôn tập ngẫu nhiên" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn" onClick={handleExitSession}>
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Thoát</span>
              </button>
              <span className="badge badge-primary">
                Thẻ ngẫu nhiên {sessionIndex + 1} / {sessionCards.length}
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="btn"
                onClick={() => setShowHint((prev) => !prev)}
                aria-pressed={showHint}
              >
                {showHint ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                <span>{showHint ? 'Ẩn gợi ý mờ' : 'Hiện gợi ý mờ'}</span>
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setShowAnswer((prev) => !prev)}
                aria-pressed={showAnswer}
              >
                <span>{showAnswer ? 'Ẩn đáp án' : 'Xem đáp án'}</span>
              </button>
            </div>
          </div>

          <div
            style={{
              padding: '16px 18px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-primary-soft)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-primary-dark)', textTransform: 'uppercase' }}>
              Nghĩa tiếng Việt
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text)', marginTop: 4 }}>
              {currentCard.promptVi}
            </div>
            {currentCard.hint && (
              <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
                Gợi ý: {currentCard.hint}
              </div>
            )}
          </div>

          <div className="split-layout">
            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                background: 'var(--color-surface-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: '0.96rem' }}>Bước 1 — Viết lại bằng tiếng Hàn</strong>
                {writePassed && (
                  <span className="badge badge-success">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>Đạt</span>
                  </span>
                )}
              </div>

              <WritingCanvas
                targetText={currentCard.targetKorean}
                showGuide={showHint}
                normalizeBounds={true}
                onPass={() => setWritePassed(true)}
              />
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                background: 'var(--color-surface-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: '0.96rem' }}>Bước 2 — Đọc lại bằng tiếng Hàn</strong>
                {speakPassed && (
                  <span className="badge badge-success">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>Đạt</span>
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className={`btn ${isListening ? 'btn-success' : 'btn-primary'}`}
                  onClick={handleToggleMic}
                >
                  {isListening ? <MicOff size={18} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
                  <span>{isListening ? 'Đang nghe... (Bấm dừng)' : 'Bấm để đọc (ko-KR)'}</span>
                </button>

                <button
                  type="button"
                  className="btn"
                  onClick={() => speakKorean(currentCard.targetKorean)}
                >
                  <Volume2 size={18} aria-hidden="true" />
                  <span>Nghe mẫu</span>
                </button>

                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    stopListening();
                    setSpeechError(null);
                    setSpeakPassed(true);
                  }}
                  disabled={speakPassed}
                >
                  <Check size={18} aria-hidden="true" />
                  <span>{speakPassed ? 'Đã xác nhận đọc' : 'Tự xác nhận đã đọc'}</span>
                </button>
              </div>

              {(spokenTranscript || speechError || speakPassed) && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`badge ${speakPassed ? 'badge-success' : 'badge-hint'}`}
                  style={{ padding: '8px 12px', fontSize: '0.88rem' }}
                >
                  {speakPassed ? (
                    <CheckCircle2 size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
                  ) : (
                    <AlertCircle size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
                  )}
                  <span>
                    {speakPassed
                      ? spokenTranscript
                        ? `Chuẩn rồi! Hệ thống nghe được "${spokenTranscript}".`
                        : 'Đã hoàn thành phần đọc tiếng Hàn.'
                      : speechError}
                  </span>
                </div>
              )}

              {revealKorean && (
                <div
                  style={{
                    marginTop: 4,
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--color-success-soft)',
                    border: '1px solid var(--color-success)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-success-dark)' }}>
                      ĐÁP ÁN TIẾNG HÀN
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                      <span className="kr-text" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>
                        {currentCard.targetKorean}
                      </span>
                      {currentCard.reading && (
                        <span style={{ fontSize: '0.92rem', color: 'var(--color-success-dark)', fontWeight: 600 }}>
                          {currentCard.reading}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              paddingTop: 12,
              borderTop: '1px solid var(--color-border)',
            }}
          >
            <div style={{ fontSize: '0.88rem', color: canAdvance ? 'var(--color-success-dark)' : 'var(--color-text-muted)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              {!canAdvance && <Lock size={15} aria-hidden="true" />}
              <span>
                {canAdvance
                  ? 'Tuyệt vời! Bạn đã viết đúng và đọc đúng từ này.'
                  : 'Cần viết đúng và đọc đúng để mở khóa từ tiếp theo.'}
              </span>
            </div>

            <button
              type="button"
              className={`btn ${canAdvance ? 'btn-success' : ''}`}
              disabled={!canAdvance}
              onClick={handleNextCard}
            >
              <span>{isLastCard ? 'Hoàn thành vòng ôn' : 'Từ tiếp theo'}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  // MODE 1: OVERVIEW / ENTRY SCREEN
  return (
    <section aria-label="Ôn tập chủ động" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        className="card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 14,
          padding: '28px 20px',
        }}
      >
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-primary-soft)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {reviewDeck.length > 0 ? (
            <Shuffle size={28} aria-hidden="true" />
          ) : (
            <BookOpen size={28} aria-hidden="true" />
          )}
        </div>

        <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
          {reviewDeck.length > 0
            ? `Kho ôn tập của bạn (${reviewDeck.length} từ)`
            : 'Kho ôn tập đang trống'}
        </h2>

        <p style={{ margin: 0, color: 'var(--color-text-muted)', maxWidth: 460 }}>
          {reviewDeck.length > 0
            ? `Đã thuộc ${masteredCount}/${reviewDeck.length} từ. Bấm Bắt đầu để hệ thống trộn ngẫu nhiên các từ — bạn cần viết đúng và đọc đúng từng từ mới được qua từ tiếp theo.`
            : 'Hãy đánh dấu "Thêm vào kho ôn" ở Bảng chữ cái / Từ vựng, tự thêm từ mới hoặc dùng nhanh 5 từ cơ bản để bắt đầu.'}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 4 }}>
          {reviewDeck.length > 0 ? (
            <>
              <button type="button" className="btn btn-primary" onClick={startQuick10Session}>
                <Zap size={18} aria-hidden="true" />
                <span>Ôn nhanh {Math.min(10, reviewDeck.length)} từ</span>
              </button>
              <button type="button" className="btn" onClick={startRandomSession}>
                <Shuffle size={18} aria-hidden="true" />
                <span>Ôn tất cả ({reviewDeck.length})</span>
              </button>
              <button type="button" className="btn" onClick={() => setMode('manage')}>
                <FolderCog size={18} aria-hidden="true" />
                <span>Quản lý kho ({reviewDeck.length})</span>
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-primary" onClick={onAddStarterPack}>
                <Sparkles size={18} aria-hidden="true" />
                <span>Thêm nhanh 5 từ cơ bản</span>
              </button>
              <button type="button" className="btn" onClick={() => setMode('manage')}>
                <Plus size={18} aria-hidden="true" />
                <span>Tự thêm từ mới</span>
              </button>
              <button type="button" className="btn" onClick={onGoToLearn}>
                <BookOpen size={18} aria-hidden="true" />
                <span>Đi đến Bảng chữ cái</span>
              </button>
            </>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: 8,
            paddingTop: 14,
            borderTop: '1px solid var(--color-border)',
            width: '100%',
          }}
        >
          <button type="button" className="btn" onClick={handleExportBackup}>
            <Download size={16} aria-hidden="true" />
            <span>Xuất sao lưu</span>
          </button>
          <button type="button" className="btn" onClick={() => backupInputRef.current?.click()}>
            <Upload size={16} aria-hidden="true" />
            <span>Khôi phục từ file</span>
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={handleImportFile}
          />
          {backupNotice && (
            <span className={`badge ${backupNotice.ok ? 'badge-success' : 'badge-danger'}`}>
              {backupNotice.message}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

export default ReviewDeckView;
