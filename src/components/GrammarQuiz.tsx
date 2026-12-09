import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Shuffle,
  Volume2,
  XCircle,
} from 'lucide-react';
import { GRAMMAR_QUESTIONS, type GrammarQuestion } from '../data/grammarQuiz';
import type { TopikLevel } from '../types/learning';
import { speakKorean } from '../utils/speech';

export interface GrammarQuizProps {
  targetTopik: TopikLevel;
}

function shuffleQuestions(list: GrammarQuestion[]): GrammarQuestion[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function fillBlank(question: string, answer: string): string {
  return question.replace('___', answer);
}

export function GrammarQuiz({ targetTopik }: GrammarQuizProps) {
  const [levelFilter, setLevelFilter] = useState<'roadmap' | TopikLevel>('roadmap');
  const [deck, setDeck] = useState<GrammarQuestion[]>(() =>
    shuffleQuestions(GRAMMAR_QUESTIONS.filter((q) => q.level <= targetTopik)).slice(0, 10)
  );
  const [index, setIndex] = useState(0);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const availablePool = useMemo(() => {
    const roadmap = GRAMMAR_QUESTIONS.filter((q) => q.level <= targetTopik);
    if (levelFilter === 'roadmap' || levelFilter > targetTopik) return roadmap;
    return roadmap.filter((q) => q.level === levelFilter);
  }, [targetTopik, levelFilter]);

  const startNewQuiz = (
    nextPool: GrammarQuestion[] = availablePool,
    limit = 10
  ) => {
    const shuffled = shuffleQuestions(nextPool);
    setDeck(limit > 0 ? shuffled.slice(0, limit) : shuffled);
    setIndex(0);
    setPickedIndex(null);
    setCorrectCount(0);
    setFinished(false);
  };

  const handleFilterChange = (nextFilter: 'roadmap' | TopikLevel) => {
    setLevelFilter(nextFilter);
    const roadmap = GRAMMAR_QUESTIONS.filter((q) => q.level <= targetTopik);
    const nextPool =
      nextFilter === 'roadmap' || nextFilter > targetTopik
        ? roadmap
        : roadmap.filter((q) => q.level === nextFilter);
    startNewQuiz(nextPool, 10);
  };

  const levelOptions = useMemo(
    () => Array.from({ length: targetTopik }, (_, i) => (i + 1) as TopikLevel),
    [targetTopik]
  );

  // Guard if targetTopik lowered below current deck's level
  const activeDeck = useMemo(() => {
    const valid = deck.filter((q) => q.level <= targetTopik);
    return valid.length > 0 ? valid : availablePool.slice(0, 10);
  }, [deck, targetTopik, availablePool]);

  const current = activeDeck[index] ?? activeDeck[0];

  const handlePick = (optIdx: number) => {
    if (pickedIndex !== null || !current) return;
    setPickedIndex(optIdx);
    if (optIdx === current.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= activeDeck.length) {
      setFinished(true);
    } else {
      setIndex((prev) => prev + 1);
      setPickedIndex(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="chip-strip" role="group" aria-label="Chọn cấp độ đề ngữ pháp">
        <button
          type="button"
          className={`btn btn-pill ${levelFilter === 'roadmap' ? 'is-active' : ''}`}
          onClick={() => handleFilterChange('roadmap')}
        >
          Tổng hợp 1→{targetTopik}
        </button>
        {levelOptions.map((lvl) => (
          <button
            key={lvl}
            type="button"
            className={`btn btn-pill ${levelFilter === lvl ? 'is-active' : ''}`}
            onClick={() => handleFilterChange(lvl)}
          >
            TOPIK {lvl}
          </button>
        ))}
      </div>

      {finished ? (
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
          <h2 style={{ margin: 0, fontSize: '1.3rem' }}>
            Kết quả đề ngữ pháp: {correctCount}/{activeDeck.length} câu đúng
          </h2>
          <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>
            {correctCount >= Math.ceil(activeDeck.length * 0.8)
              ? 'Rất tốt! Bạn đã nắm chắc các mẫu ngữ pháp trong lộ trình này.'
              : 'Hãy xem lại phần giải thích và làm thêm lượt mới để nhớ chắc hơn nhé.'}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => startNewQuiz(availablePool, 10)}
            >
              <Shuffle size={18} aria-hidden="true" />
              <span>Làm đề mới (10 câu)</span>
            </button>
            {availablePool.length > 10 && (
              <button
                type="button"
                className="btn"
                onClick={() => startNewQuiz(availablePool, 0)}
              >
                <span>Làm tất cả ({availablePool.length} câu)</span>
              </button>
            )}
          </div>
        </div>
      ) : (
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
                <span className="badge badge-hint">TOPIK {current.level}</span>
                <span className="badge badge-primary kr-text">{current.pattern}</span>
              </div>
              <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                Câu {index + 1} / {activeDeck.length} · Đúng {correctCount}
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
                    key={opt}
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
                    <span>{index + 1 >= activeDeck.length ? 'Xem kết quả' : 'Câu tiếp theo'}</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}

export default GrammarQuiz;
