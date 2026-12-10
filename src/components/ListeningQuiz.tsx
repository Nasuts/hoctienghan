import { useState } from 'react';
import { ArrowRight, CheckCircle2, Headphones, Volume2, XCircle } from 'lucide-react';
import { speakKorean } from '../utils/speech';

interface QuizOption {
  syllable: string;
  reading: string;
}

const QUIZ_GROUPS: { label: string; options: QuizOption[] }[] = [
  {
    label: 'Thường / Bật hơi / Căng (ㄱ-ㅋ-ㄲ)',
    options: [
      { syllable: '가', reading: 'ga (thường)' },
      { syllable: '카', reading: 'kha (bật hơi)' },
      { syllable: '까', reading: 'ca (căng)' },
    ],
  },
  {
    label: 'Thường / Bật hơi / Căng (ㄷ-ㅌ-ㄸ)',
    options: [
      { syllable: '다', reading: 'da/ta (thường)' },
      { syllable: '타', reading: 'tha (bật hơi)' },
      { syllable: '따', reading: 'ta (căng)' },
    ],
  },
  {
    label: 'Thường / Bật hơi / Căng (ㅂ-ㅍ-ㅃ)',
    options: [
      { syllable: '바', reading: 'ba/pa (thường)' },
      { syllable: '파', reading: 'pha (bật hơi)' },
      { syllable: '빠', reading: 'pa (căng)' },
    ],
  },
  {
    label: 'Thường / Bật hơi / Căng (ㅈ-ㅊ-ㅉ)',
    options: [
      { syllable: '자', reading: 'cha (thường)' },
      { syllable: '차', reading: 'cha (bật hơi)' },
      { syllable: '짜', reading: 'cha (căng)' },
    ],
  },
  {
    label: 'Âm xì (ㅅ-ㅆ)',
    options: [
      { syllable: '사', reading: 'sa (nhẹ)' },
      { syllable: '싸', reading: 'xa (căng)' },
      { syllable: '자', reading: 'cha (thường)' },
    ],
  },
  {
    label: 'Nguyên âm cơ bản (ㅏ-ㅓ-ㅗ-ㅜ)',
    options: [
      { syllable: '아', reading: 'a' },
      { syllable: '어', reading: 'ơ (mở rộng)' },
      { syllable: '오', reading: 'ô (tròn môi)' },
      { syllable: '우', reading: 'u (chu môi)' },
    ],
  },
  {
    label: 'Nguyên âm dễ nhầm (ㅡ-이-어)',
    options: [
      { syllable: '으', reading: 'ư' },
      { syllable: '이', reading: 'i' },
      { syllable: '어', reading: 'ơ' },
    ],
  },
  {
    label: 'Nguyên âm ghép (ㅐ-ㅔ-외-위)',
    options: [
      { syllable: '애', reading: 'e (mở)' },
      { syllable: '에', reading: 'ê' },
      { syllable: '외', reading: 'uê' },
      { syllable: '위', reading: 'uy' },
    ],
  },
];

interface QuizQuestion {
  groupLabel: string;
  target: QuizOption;
  options: QuizOption[];
}

function buildQuestion(): QuizQuestion {
  const group = QUIZ_GROUPS[Math.floor(Math.random() * QUIZ_GROUPS.length)];
  const shuffled = [...group.options].sort(() => Math.random() - 0.5);
  const target = shuffled[Math.floor(Math.random() * shuffled.length)];
  return {
    groupLabel: group.label,
    target,
    options: shuffled,
  };
}

export function ListeningQuiz() {
  const [question, setQuestion] = useState<QuizQuestion>(() => buildQuestion());
  const [picked, setPicked] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const isCorrect = picked === question.target.syllable;

  const handlePick = (syllable: string) => {
    if (picked !== null) return;
    setPicked(syllable);
    setTotalCount((prev) => prev + 1);
    if (syllable === question.target.syllable) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    const next = buildQuestion();
    setQuestion(next);
    setPicked(null);
    speakKorean(next.target.syllable);
  };

  return (
    <div
      className="card"
      style={{
        maxWidth: 560,
        width: '100%',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 16,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <span className="badge badge-primary" style={{ gap: 6 }}>
          <Headphones size={15} aria-hidden="true" />
          <span>{question.groupLabel}</span>
        </span>
        <span className="badge badge-success">
          Đúng {correctCount}/{totalCount}
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => speakKorean(question.target.syllable)}
          style={{ padding: '12px 24px', fontSize: '1rem' }}
        >
          <Volume2 size={20} aria-hidden="true" />
          <span>Nghe âm thanh & Chọn chữ đúng</span>
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => speakKorean(question.target.syllable, { rate: 0.6 })}
          title="Nghe chậm (0.6x)"
        >
          <span>Nghe chậm</span>
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${question.options.length}, minmax(0, 1fr))`,
          gap: 10,
          width: '100%',
        }}
      >
        {question.options.map((opt) => {
          const isTarget = opt.syllable === question.target.syllable;
          const isUserPick = picked === opt.syllable;
          let extraClass = '';
          if (picked !== null) {
            if (isTarget) extraClass = 'btn-success';
            else if (isUserPick) extraClass = 'btn-primary';
          }

          return (
            <button
              key={opt.syllable}
              type="button"
              className={`btn ${extraClass}`}
              onClick={() => handlePick(opt.syllable)}
              style={{
                flexDirection: 'column',
                gap: 4,
                minHeight: 88,
                padding: '12px 8px',
                borderColor:
                  picked !== null && isUserPick && !isTarget
                    ? 'var(--color-danger)'
                    : undefined,
                background:
                  picked !== null && isUserPick && !isTarget
                    ? 'var(--color-danger-soft)'
                    : undefined,
                color:
                  picked !== null && isUserPick && !isTarget
                    ? 'var(--color-danger-text)'
                    : undefined,
              }}
            >
              <span className="kr-text" style={{ fontSize: '2rem', fontWeight: 800 }}>
                {opt.syllable}
              </span>
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div
          role="status"
          aria-live="polite"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            width: '100%',
            paddingTop: 8,
            borderTop: '1px solid var(--color-border)',
          }}
        >
          <span className={`badge ${isCorrect ? 'badge-success' : 'badge-danger'}`} style={{ padding: '6px 12px' }}>
            {isCorrect ? (
              <CheckCircle2 size={16} aria-hidden="true" />
            ) : (
              <XCircle size={16} aria-hidden="true" />
            )}
            <span>
              {isCorrect
                ? `Chuẩn rồi! "${question.target.syllable}"`
                : `Chưa đúng — Đáp án là "${question.target.syllable}"`}
            </span>
          </span>

          <button type="button" className="btn btn-primary" onClick={handleNext}>
            <span>Câu tiếp theo</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export default ListeningQuiz;
