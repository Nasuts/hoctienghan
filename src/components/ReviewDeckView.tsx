import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FolderCog,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Zap,
} from 'lucide-react';
import type { ReviewCard, ReviewItemPatch, ReviewOutcome, SrsEntry } from '../types/learning';
import {
  assignSessionQuestions,
  buildReviewQuestion,
  selectSessionCards,
  type ReviewQuestion,
} from '../utils/reviewSession';
import { CardAnchors } from './review/CardAnchors';
import { ChoiceQuestion } from './review/ChoiceQuestion';
import { HintLadder } from './review/HintLadder';
import { JamoBuildQuestion } from './review/JamoBuildQuestion';
import { PaperPracticeStep } from './review/PaperPracticeStep';

export interface ReviewDeckViewProps {
  reviewDeck: ReviewCard[];
  masteredReviewIds: string[];
  srsSchedule?: Record<string, SrsEntry>;
  notes?: Record<string, string>;
  onMarkMastered?: (id: string, mastered: boolean) => void;
  onRecordOutcome?: (id: string, outcome: ReviewOutcome) => void;
  onSetCardNote?: (id: string, note: string) => void;
  onAddStarterPack: () => void;
  onAddCustomWord: (input: ReviewItemPatch) => void;
  onUpdateDeckItem: (id: string, patch: ReviewItemPatch) => void;
  onRemoveFromDeck: (id: string) => void;
  onRemoveBatchFromDeck?: (ids: string[]) => void;
  onExportBackup: () => string;
  onImportBackup: (rawJson: string) => { ok: boolean; message: string };
  onGoToLearn: () => void;
}

type ReviewMode = 'overview' | 'manage' | 'session' | 'paper' | 'summary';
type SessionType = 'standard' | 'quick';

const QUICK_MODE_SECONDS = 180;

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ReviewDeckView({
  reviewDeck,
  masteredReviewIds,
  srsSchedule = {},
  notes = {},
  onMarkMastered,
  onRecordOutcome,
  onSetCardNote,
  onAddStarterPack,
  onAddCustomWord,
  onUpdateDeckItem,
  onRemoveFromDeck,
  onRemoveBatchFromDeck,
  onExportBackup,
  onImportBackup,
  onGoToLearn,
}: ReviewDeckViewProps) {
  const [mode, setMode] = useState<ReviewMode>('overview');
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [sessionLimit, setSessionLimit] = useState<number>(12);
  const [sessionType, setSessionType] = useState<SessionType>('standard');

  // Active session state
  const [questions, setQuestions] = useState<ReviewQuestion[]>([]);
  const [sessionCards, setSessionCards] = useState<ReviewCard[]>([]);
  const [selectedToRemove, setSelectedToRemove] = useState<Set<string>>(() => new Set());
  const [sessionIndex, setSessionIndex] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [answeredCorrect, setAnsweredCorrect] = useState<boolean | null>(null);
  const [requeuedIds, setRequeuedIds] = useState<Set<string>>(() => new Set());
  const [outcomesById, setOutcomesById] = useState<Record<string, ReviewOutcome>>({});
  const [secondsLeft, setSecondsLeft] = useState(QUICK_MODE_SECONDS);

  // Manage mode state
  const [newKorean, setNewKorean] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editKorean, setEditKorean] = useState('');
  const [editMeaning, setEditMeaning] = useState('');
  const [backupNotice, setBackupNotice] = useState<{ ok: boolean; message: string } | null>(null);

  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const topics = useMemo(() => {
    const set = new Set<string>();
    for (const card of reviewDeck) {
      set.add(card.topic || card.hint || 'Khác');
    }
    return Array.from(set);
  }, [reviewDeck]);

  const activeTopic = selectedTopic === 'all' || topics.includes(selectedTopic) ? selectedTopic : 'all';

  const filteredDeckCount = useMemo(() => {
    if (activeTopic === 'all') return reviewDeck.length;
    return reviewDeck.filter((c) => (c.topic || c.hint || 'Khác') === activeTopic).length;
  }, [reviewDeck, activeTopic]);

  const { dueCount, newCount, masteredCount } = useMemo(() => {
    const now = Date.now();
    let due = 0;
    let fresh = 0;
    for (const c of reviewDeck) {
      const entry = srsSchedule[c.id];
      if (!entry) fresh++;
      else if (entry.nextReviewAt <= now) due++;
    }
    return {
      dueCount: due,
      newCount: fresh,
      masteredCount: reviewDeck.filter((c) => masteredReviewIds.includes(c.id)).length,
    };
  }, [reviewDeck, srsSchedule, masteredReviewIds]);

  const commitOutcome = useCallback(
    (id: string, outcome: ReviewOutcome) => {
      if (onRecordOutcome) {
        onRecordOutcome(id, outcome);
      } else if (onMarkMastered) {
        onMarkMastered(id, outcome === 'clean');
      }
    },
    [onRecordOutcome, onMarkMastered]
  );

  // Quick mode 3-minute countdown
  useEffect(() => {
    if (mode !== 'session' || sessionType !== 'quick') return;
    if (secondsLeft <= 0) {
      setMode('summary');
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, sessionType, secondsLeft]);

  const startSession = (type: SessionType) => {
    if (reviewDeck.length === 0) return;
    const effectiveLimit = sessionLimit === 0 ? filteredDeckCount : sessionLimit;
    const chosenCards = selectSessionCards(reviewDeck, srsSchedule, {
      mode: type,
      topic: activeTopic,
      limit: effectiveLimit,
    });
    if (chosenCards.length === 0) return;

    const builtQuestions = assignSessionQuestions(chosenCards, reviewDeck, type);
    setSessionType(type);
    setSessionCards(chosenCards);
    setSelectedToRemove(new Set(chosenCards.map((c) => c.id)));
    setQuestions(builtQuestions);
    setSessionIndex(0);
    setHintLevel(0);
    setSelectedChoice(null);
    setAnsweredCorrect(null);
    setRequeuedIds(new Set());
    setOutcomesById({});
    setSecondsLeft(QUICK_MODE_SECONDS);
    setMode('session');
  };

  const currentQuestion = questions[sessionIndex] ?? null;

  const finalizeCardAttempt = (card: ReviewCard, isCorrect: boolean, usedHint: boolean) => {
    setAnsweredCorrect(isCorrect);

    const prevOutcome = outcomesById[card.id];
    const nextOutcome: ReviewOutcome = !isCorrect
      ? 'wrong'
      : prevOutcome === 'wrong'
        ? 'wrong'
        : usedHint
          ? 'assisted'
          : 'clean';

    setOutcomesById((prev) => ({ ...prev, [card.id]: nextOutcome }));
    commitOutcome(card.id, nextOutcome);

    // Re-queue once at the end of the session if answered wrong on first try
    if (!isCorrect && !requeuedIds.has(card.id)) {
      setRequeuedIds((prev) => new Set(prev).add(card.id));
      const retryKind = card.kind === 'hangul' ? 'listen-choice' : 'meaning-choice';
      setQuestions((prev) => [...prev, buildReviewQuestion(card, reviewDeck, retryKind)]);
    }
  };

  const handleSelectChoice = (value: string) => {
    if (!currentQuestion || answeredCorrect !== null) return;
    setSelectedChoice(value);
    const isCorrect = value === currentQuestion.card.targetKorean;
    finalizeCardAttempt(currentQuestion.card, isCorrect, hintLevel > 0);
  };

  const handleSubmitJamo = (builtWord: string) => {
    if (!currentQuestion || answeredCorrect !== null) return;
    const isCorrect = builtWord.trim() === currentQuestion.card.targetKorean.trim();
    finalizeCardAttempt(currentQuestion.card, isCorrect, hintLevel > 0);
  };

  const handleRevealNextHint = () => {
    if (!currentQuestion || answeredCorrect !== null) return;
    const nextLevel = Math.min(3, hintLevel + 1);
    setHintLevel(nextLevel);
    if (nextLevel >= 3) {
      finalizeCardAttempt(currentQuestion.card, false, true);
    }
  };

  const handleNextQuestion = () => {
    if (sessionIndex + 1 >= questions.length) {
      if (sessionType === 'standard' && sessionCards.length > 0) {
        setMode('paper');
      } else {
        setMode('summary');
      }
      return;
    }
    setSessionIndex((prev) => prev + 1);
    setHintLevel(0);
    setSelectedChoice(null);
    setAnsweredCorrect(null);
  };

  const handleFinishPaper = (wrongIds: string[]) => {
    for (const id of wrongIds) {
      commitOutcome(id, 'wrong');
      setOutcomesById((prev) => ({ ...prev, [id]: 'wrong' }));
    }
    setMode('summary');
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

  const handleAddWordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKorean.trim() || !newMeaning.trim()) return;
    onAddCustomWord({
      targetKorean: newKorean,
      promptVi: newMeaning,
      reading: '',
    });
    setNewKorean('');
    setNewMeaning('');
  };

  const handleStartEdit = (card: ReviewCard) => {
    setEditingId(card.id);
    setEditKorean(card.targetKorean);
    setEditMeaning(card.promptVi);
  };

  const handleSaveEdit = (id: string) => {
    if (!editKorean.trim() || !editMeaning.trim()) return;
    onUpdateDeckItem(id, {
      targetKorean: editKorean,
      promptVi: editMeaning,
      reading: '',
    });
    setEditingId(null);
  };

  // MODE: MANAGE DECK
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
              <button type="button" className="btn btn-primary" onClick={() => startSession('standard')}>
                <Zap size={17} aria-hidden="true" />
                <span>Ôn ngay</span>
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleAddWordSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: '1rem' }}>Thêm từ mới vào kho</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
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
                    gap: 8,
                  }}
                >
                  {isEditing ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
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
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button type="button" className="btn btn-success" onClick={() => handleSaveEdit(card.id)}>
                          <Check size={16} aria-hidden="true" />
                          <span>Lưu</span>
                        </button>
                        <button type="button" className="btn" onClick={() => setEditingId(null)}>
                          Hủy
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '1rem' }}>{card.promptVi}</strong>
                          <span className="badge badge-primary" style={{ fontSize: '0.72rem' }}>
                            {card.isCustom ? 'Tự thêm' : card.topic || card.hint || 'Từ vựng'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
                          <span className="kr-text" style={{ fontWeight: 700, color: 'var(--color-primary-dark)' }}>
                            {card.targetKorean}
                          </span>
                          {notes[card.id] && (
                            <span style={{ marginLeft: 8, fontSize: '0.82rem' }}>· {notes[card.id]}</span>
                          )}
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

  // MODE: END-OF-SESSION PAPER PRACTICE
  if (mode === 'paper') {
    return <PaperPracticeStep cards={sessionCards} onFinish={handleFinishPaper} />;
  }

  // MODE: SUMMARY
  if (mode === 'summary') {
    const entries = Object.values(outcomesById);
    const cleanCount = entries.filter((o) => o === 'clean').length;
    const needsWorkCount = entries.filter((o) => o !== 'clean').length;
    const removeIds = sessionCards.filter((c) => selectedToRemove.has(c.id)).map((c) => c.id);

    const toggleRemoveId = (id: string) => {
      setSelectedToRemove((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    };

    const handleRemoveSelected = () => {
      if (removeIds.length === 0) return;
      if (onRemoveBatchFromDeck) {
        onRemoveBatchFromDeck(removeIds);
      } else {
        for (const id of removeIds) {
          onRemoveFromDeck(id);
        }
      }
      setMode('overview');
    };

    return (
      <section aria-label="Hoàn thành phiên ôn tập">
        <div className="card" style={{ textAlign: 'center', padding: '26px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-success-soft)',
              color: 'var(--color-success-dark)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle2 size={30} aria-hidden="true" />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
            {sessionType === 'quick' ? 'Xong lượt ôn nhanh 3 phút!' : 'Hoàn thành phiên ôn tập!'}
          </h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <span className="badge badge-success">Nhớ chắc: {cleanCount} từ</span>
            {needsWorkCount > 0 && (
              <span className="badge badge-hint">Sẽ ôn lại sớm: {needsWorkCount} từ</span>
            )}
          </div>

          {sessionCards.length > 0 && (
            <div
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface-subtle)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <strong style={{ fontSize: '0.92rem' }}>
                  Chọn từ muốn xóa khỏi kho ôn ({removeIds.length}/{sessionCards.length}):
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn"
                    style={{ minHeight: 32, padding: '4px 10px', fontSize: '0.78rem' }}
                    onClick={() => setSelectedToRemove(new Set(sessionCards.map((c) => c.id)))}
                  >
                    Chọn tất cả
                  </button>
                  <button
                    type="button"
                    className="btn"
                    style={{ minHeight: 32, padding: '4px 10px', fontSize: '0.78rem' }}
                    onClick={() => setSelectedToRemove(new Set())}
                  >
                    Bỏ chọn
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {sessionCards.map((card) => {
                  const checked = selectedToRemove.has(card.id);
                  return (
                    <label
                      key={card.id}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '6px 10px',
                        borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${checked ? 'var(--color-danger-text)' : 'var(--color-border-strong)'}`,
                        background: checked ? 'var(--color-danger-soft)' : 'var(--color-surface)',
                        cursor: 'pointer',
                        fontSize: '0.86rem',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRemoveId(card.id)}
                      />
                      <span className="kr-text" style={{ fontWeight: 700 }}>{card.targetKorean}</span>
                      <span style={{ color: 'var(--color-text-muted)' }}>({card.promptVi})</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {removeIds.length > 0 && (
              <button
                type="button"
                className="btn"
                style={{ color: 'var(--color-danger-text)', borderColor: 'var(--color-danger-text)' }}
                onClick={handleRemoveSelected}
              >
                <Trash2 size={17} aria-hidden="true" />
                <span>Xóa {removeIds.length} từ khỏi kho ôn</span>
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={() => startSession(sessionType)}>
              <Zap size={18} aria-hidden="true" />
              <span>Giữ lại &amp; ôn lượt mới</span>
            </button>
            <button type="button" className="btn" onClick={() => setMode('overview')}>
              <span>Giữ lại &amp; về kho</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // MODE: ACTIVE INTERACTIVE SESSION
  if (mode === 'session' && currentQuestion) {
    const isAnswered = answeredCorrect !== null;
    const isLast = sessionIndex + 1 >= questions.length;

    return (
      <section aria-label="Phiên ôn tập" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" className="btn" onClick={() => setMode('overview')} style={{ minHeight: 40, padding: '6px 12px' }}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Thoát</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {sessionType === 'quick' && (
                <span className="badge badge-hint">
                  <Clock size={14} aria-hidden="true" />
                  <span>{formatTimer(secondsLeft)}</span>
                </span>
              )}
              <span className="badge badge-primary">
                {sessionIndex + 1} / {questions.length}
              </span>
            </div>
          </div>

          {currentQuestion.kind === 'jamo-build' ? (
            <JamoBuildQuestion
              question={currentQuestion}
              isAnswered={isAnswered}
              onSubmitAnswer={handleSubmitJamo}
            />
          ) : (
            <ChoiceQuestion
              question={currentQuestion}
              selectedValue={selectedChoice}
              onSelectOption={handleSelectChoice}
            />
          )}

          {sessionType === 'standard' && (
            <HintLadder
              card={currentQuestion.card}
              hintLevel={hintLevel}
              disabled={isAnswered}
              onRevealNextHint={handleRevealNextHint}
            />
          )}

          {isAnswered && (
            <>
              <div
                className={`badge ${answeredCorrect ? 'badge-success' : 'badge-danger'}`}
                style={{ padding: '8px 12px', fontSize: '0.88rem' }}
              >
                <span>
                  {answeredCorrect
                    ? hintLevel > 0
                      ? 'Đúng rồi! (Có dùng gợi ý nên từ này sẽ giữ ở mốc ôn gần)'
                      : 'Chính xác! Từ này đã được giãn lịch ôn.'
                    : 'Chưa đúng — từ này sẽ xuất hiện lại ở cuối lượt và được ưu tiên ôn sớm.'}
                </span>
              </div>

              <CardAnchors
                card={currentQuestion.card}
                note={notes[currentQuestion.card.id] ?? ''}
                onSaveNote={(id, text) => onSetCardNote?.(id, text)}
                autoSpeak={currentQuestion.kind !== 'listen-choice'}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-primary" onClick={handleNextQuestion}>
                  <span>
                    {isLast
                      ? sessionType === 'standard'
                        ? 'Sang bước Chép ra giấy'
                        : 'Xem kết quả'
                      : 'Câu tiếp theo'}
                  </span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    );
  }

  // MODE: OVERVIEW
  const standardBatchSize =
    sessionLimit === 0 ? filteredDeckCount : Math.min(sessionLimit, filteredDeckCount);

  return (
    <section aria-label="Ôn tập chủ động" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div
        className="card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
            {reviewDeck.length > 0 ? `Kho ôn tập (${reviewDeck.length} từ)` : 'Kho ôn tập đang trống'}
          </h2>
          {reviewDeck.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-hint">Cần ôn: {dueCount}</span>
              <span className="badge badge-primary">Mới: {newCount}</span>
              <span className="badge badge-success">Thuộc: {masteredCount}</span>
            </div>
          )}
        </div>

        <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
          {reviewDeck.length > 0
            ? 'Mỗi phiên trộn ~65% từ hay quên/đến hạn và ~35% từ mới qua các câu hỏi nghe, ghép Jamo, điền từ và bước chép ra giấy.'
            : 'Hãy đánh dấu "Thêm vào kho ôn" ở Bảng chữ cái / Từ vựng, tự thêm từ mới hoặc dùng nhanh 5 từ cơ bản để bắt đầu.'}
        </p>

        {reviewDeck.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {topics.length > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <label htmlFor="review-topic-select" style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                  Chủ đề:
                </label>
                <select
                  id="review-topic-select"
                  value={activeTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-border-strong)',
                    background: 'var(--color-surface)',
                    fontWeight: 600,
                    minHeight: 42,
                  }}
                >
                  <option value="all">Tất cả chủ đề ({reviewDeck.length})</option>
                  {topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <label htmlFor="review-limit-select" style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                Số từ mỗi lượt:
              </label>
              <select
                id="review-limit-select"
                value={sessionLimit}
                onChange={(e) => setSessionLimit(Number(e.target.value))}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border-strong)',
                  background: 'var(--color-surface)',
                  fontWeight: 600,
                  minHeight: 42,
                }}
              >
                {[5, 10, 12, 20, 30].map((n) => (
                  <option key={n} value={n}>
                    {n} từ
                  </option>
                ))}
                <option value={0}>Tất cả ({filteredDeckCount} từ)</option>
              </select>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {reviewDeck.length > 0 ? (
            <>
              <button
                type="button"
                className="btn btn-primary"
                disabled={standardBatchSize === 0}
                onClick={() => startSession('standard')}
              >
                <Zap size={18} aria-hidden="true" />
                <span>Ôn tập ({standardBatchSize} từ)</span>
              </button>
              <button
                type="button"
                className="btn"
                disabled={filteredDeckCount === 0}
                onClick={() => startSession('quick')}
              >
                <Clock size={18} aria-hidden="true" />
                <span>Ôn nhanh 3 phút</span>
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
            alignItems: 'center',
            paddingTop: 12,
            borderTop: '1px solid var(--color-border)',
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
