import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Play,
  Shuffle,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  GRAMMAR_EXAM_SETS,
  GRAMMAR_QUESTIONS,
  type GrammarExamSet,
  type GrammarQuestion,
} from '../data/grammarQuiz';
import type { TopikLevel } from '../types/learning';
import { speakKorean } from '../utils/speech';

export interface GrammarQuizProps {
  targetTopik: TopikLevel;
}

const GRAMMAR_SCORES_KEY = 'hangul_studio_grammar_scores_v1';

interface ShuffledQuestion extends Omit<GrammarQuestion, 'options' | 'correctIndex'> {
  options: string[];
  correctIndex: number;
}

function loadBestScores(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(GRAMMAR_SCORES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && Number.isFinite(v)) clean[k] = v;
    }
    return clean;
  } catch {
    return {};
  }
}

function saveBestScore(setId: string, score: number): Record<string, number> {
  const current = loadBestScores();
  const best = Math.max(current[setId] ?? 0, score);
  const next = { ...current, [setId]: best };
  try {
    window.localStorage.setItem(GRAMMAR_SCORES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

function shuffleArray<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuestion(q: GrammarQuestion): ShuffledQuestion {
  const correctText = q.options[q.correctIndex];
  const shuffledOptions = shuffleArray([...q.options]);
  return {
    ...q,
    options: shuffledOptions,
    correctIndex: shuffledOptions.indexOf(correctText),
  };
}

function fillBlank(question: string, answer: string): string {
  return question.replace('___', answer);
}

export function GrammarQuiz({ targetTopik }: GrammarQuizProps) {
  const [bestScores, setBestScores] = useState<Record<string, number>>(() => loadBestScores());
  const [activeSet, setActiveSet] = useState<GrammarExamSet | null>(null);
  const [isMixedMode, setIsMixedMode] = useState(false);
  const [deck, setDeck] = useState<ShuffledQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const availableSets = useMemo(
    () => GRAMMAR_EXAM_SETS.filter((s) => s.level <= targetTopik),
    [targetTopik]
  );

  const roadmapQuestions = useMemo(
    () => GRAMMAR_QUESTIONS.filter((q) => q.level <= targetTopik),
    [targetTopik]
  );

  const startSet = (setItem: GrammarExamSet) => {
    const questions = GRAMMAR_QUESTIONS.filter((q) => q.setId === setItem.id).map(prepareQuestion);
    setActiveSet(setItem);
    setIsMixedMode(false);
    setDeck(questions);
    setIndex(0);
    setPickedIndex(null);
    setCorrectCount(0);
    setFinished(false);
  };

  const startMixedQuiz = () => {
    const questions = shuffleArray(roadmapQuestions)
      .slice(0, 15)
      .map(prepareQuestion);
    setActiveSet(null);
    setIsMixedMode(true);
    setDeck(questions);
    setIndex(0);
    setPickedIndex(null);
    setCorrectCount(0);
    setFinished(false);
  };

  const handleExitToList = () => {
    setActiveSet(null);
    setIsMixedMode(false);
    setDeck([]);
    setFinished(false);
  };

  const current = deck[index];

  const handlePick = (optIdx: number) => {
    if (pickedIndex !== null || !current) return;
    setPickedIndex(optIdx);
    if (optIdx === current.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= deck.length) {
      if (activeSet) {
        setBestScores(saveBestScore(activeSet.id, correctCount));
      }
      setFinished(true);
    } else {
      setIndex((prev) => prev + 1);
      setPickedIndex(null);
    }
  };

  // LIST VIEW: EXAM SETS COLLECTION
  if (!activeSet && !isMixedMode) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div
          className="card"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            background: 'var(--color-primary-soft)',
            borderColor: 'var(--color-border-strong)',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--color-primary-dark)' }}>
              Tuyển tập bộ đề ngữ pháp (1 → TOPIK {targetTopik})
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
              Gồm {availableSets.length} bộ đề chuyên đề ({roadmapQuestions.length} câu hỏi có giải thích chi tiết).
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={startMixedQuiz}>
            <Shuffle size={17} aria-hidden="true" />
            <span>Đề tổng hợp ngẫu nhiên ({Math.min(15, roadmapQuestions.length)} câu)</span>
          </button>
        </div>

        <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
          {availableSets.map((setItem) => {
            const count = GRAMMAR_QUESTIONS.filter((q) => q.setId === setItem.id).length;
            const best = bestScores[setItem.id];
            return (
              <div
                key={setItem.id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="badge badge-hint">TOPIK {setItem.level}</span>
                    {best !== undefined ? (
                      <span className="badge badge-success">
                        <Award size={14} aria-hidden="true" />
                        <span>Cao nhất: {best}/{count}</span>
                      </span>
                    ) : (
                      <span className="badge badge-primary">{count} câu</span>
                    )}
                  </div>
                  <strong style={{ fontSize: '1.02rem' }}>{setItem.title}</strong>
                  <span className="kr-text" style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                    {setItem.subtitle}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => startSet(setItem)}
                  style={{ width: '100%' }}
                >
                  <Play size={16} aria-hidden="true" />
                  <span>Làm {setItem.title.split(':')[0]}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // FINISHED VIEW
  if (finished) {
    return (
      <div
        className="card"
        style={{
          maxWidth: 620,
          width: '100%',
          margin: '0 auto',
          textAlign: 'center',
          padding: '28px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-success-soft)',
            color: 'var(--color-success-dark)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ClipboardCheck size={30} aria-hidden="true" />
        </div>
        <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
          {activeSet ? activeSet.title : 'Đề tổng hợp'}: {correctCount}/{deck.length} câu đúng
        </h2>
        <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>
          {correctCount >= Math.ceil(deck.length * 0.8)
            ? 'Xuất sắc! Bạn đã nắm chắc các mẫu ngữ pháp trong bộ đề này.'
            : 'Hãy ôn lại các câu vừa sai rồi làm lại lượt nữa để đạt điểm tối đa nhé.'}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => (activeSet ? startSet(activeSet) : startMixedQuiz())}
          >
            <Shuffle size={18} aria-hidden="true" />
            <span>Làm lại đề này</span>
          </button>
          <button type="button" className="btn" onClick={handleExitToList}>
            <ArrowLeft size={17} aria-hidden="true" />
            <span>Chọn bộ đề khác</span>
          </button>
        </div>
      </div>
    );
  }

  // ACTIVE QUESTION VIEW
  return (
    current && (
      <div
        className="card"
        style={{
          maxWidth: 660,
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="btn" onClick={handleExitToList} style={{ padding: '6px 10px' }}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Bộ đề</span>
            </button>
            <span className="badge badge-hint">TOPIK {current.level}</span>
            <span className="badge badge-primary kr-text">{current.pattern}</span>
          </div>
          <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
            Câu {index + 1} / {deck.length} · Đúng {correctCount}
          </span>
        </div>

        <div
          style={{
            padding: '20px 16px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-surface-subtle)',
            border: '1px solid var(--color-border)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div className="kr-text" style={{ fontSize: '1.45rem', fontWeight: 700 }}>
            {pickedIndex !== null
              ? fillBlank(current.question, current.options[current.correctIndex])
              : current.question}
          </div>
          <div style={{ fontSize: '0.96rem', color: 'var(--color-text-muted)' }}>
            {current.translation}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 10,
          }}
        >
          {current.options.map((opt, idx) => {
            const isCorrectOpt = idx === current.correctIndex;
            const isUserPick = idx === pickedIndex;
            let extraClass = '';
            if (pickedIndex !== null) {
              if (isCorrectOpt) extraClass = 'btn-success';
              else if (isUserPick) extraClass = 'btn-primary';
            }

            return (
              <button
                key={`${opt}-${idx}`}
                type="button"
                className={`btn kr-text ${extraClass}`}
                onClick={() => handlePick(idx)}
                style={{
                  minHeight: 52,
                  fontSize: '1.05rem',
                  borderColor:
                    pickedIndex !== null && isUserPick && !isCorrectOpt
                      ? 'var(--color-danger)'
                      : undefined,
                  background:
                    pickedIndex !== null && isUserPick && !isCorrectOpt
                      ? 'var(--color-danger-soft)'
                      : undefined,
                  color:
                    pickedIndex !== null && isUserPick && !isCorrectOpt
                      ? 'var(--color-danger-text)'
                      : undefined,
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {pickedIndex !== null && (
          <div
            role="status"
            aria-live="polite"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 'var(--radius-sm)',
              background:
                pickedIndex === current.correctIndex
                  ? 'var(--color-success-soft)'
                  : 'var(--color-hint-soft)',
              color:
                pickedIndex === current.correctIndex
                  ? 'var(--color-success-dark)'
                  : 'var(--color-hint-text)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
              {pickedIndex === current.correctIndex ? (
                <CheckCircle2 size={18} aria-hidden="true" />
              ) : (
                <XCircle size={18} aria-hidden="true" />
              )}
              <span>
                {pickedIndex === current.correctIndex
                  ? 'Chính xác!'
                  : `Chưa đúng — Đáp án đúng là "${current.options[current.correctIndex]}"`}
              </span>
            </div>
            <div style={{ fontSize: '0.9rem' }}>{current.explanation}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="btn"
                onClick={() =>
                  speakKorean(fillBlank(current.question, current.options[current.correctIndex]))
                }
              >
                <Volume2 size={17} aria-hidden="true" />
                <span>Nghe câu đúng</span>
              </button>
              <button type="button" className="btn btn-primary" onClick={handleNext}>
                <span>{index + 1 >= deck.length ? 'Xem kết quả' : 'Câu tiếp theo'}</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    )
  );
}

export default GrammarQuiz;
