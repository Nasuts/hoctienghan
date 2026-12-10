import { useEffect } from 'react';
import { CheckCircle2, Volume2, XCircle } from 'lucide-react';
import type { ReviewQuestion } from '../../utils/reviewSession';
import { speakKorean } from '../../utils/speech';

export interface ChoiceQuestionProps {
  question: ReviewQuestion;
  selectedValue: string | null;
  onSelectOption: (value: string) => void;
}

export function ChoiceQuestion({
  question,
  selectedValue,
  onSelectOption,
}: ChoiceQuestionProps) {
  const { card, kind, options = [], clozeSentence, clozeMeaning } = question;
  const isAnswered = selectedValue !== null;

  useEffect(() => {
    if (kind === 'listen-choice') {
      speakKorean(card.targetKorean);
    }
  }, [card.id, card.targetKorean, kind]);

  const renderClozeSentence = () => {
    if (!clozeSentence) return null;
    const parts = clozeSentence.split('____');
    return (
      <div className="kr-text" style={{ fontSize: '1.3rem', fontWeight: 700, lineHeight: 1.45 }}>
        {parts[0]}
        <span
          style={{
            display: 'inline-block',
            minWidth: 68,
            padding: '2px 10px',
            margin: '0 4px',
            borderRadius: 'var(--radius-sm)',
            borderBottom: '2px solid var(--color-primary)',
            background: isAnswered ? 'var(--color-success-soft)' : 'var(--color-surface)',
            color: isAnswered ? 'var(--color-success-dark)' : 'var(--color-primary-dark)',
          }}
        >
          {isAnswered ? card.targetKorean : '____'}
        </span>
        {parts.slice(1).join('____')}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div
        style={{
          padding: '16px 14px',
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-primary-soft)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
        }}
      >
        {kind === 'listen-choice' && (
          <>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-primary-dark)', textTransform: 'uppercase' }}>
              Nghe và chọn chữ tiếng Hàn đúng
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => speakKorean(card.targetKorean)}
              >
                <Volume2 size={18} aria-hidden="true" />
                <span>Nghe lại</span>
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => speakKorean(card.targetKorean, { rate: 0.6 })}
              >
                <span>Nghe chậm</span>
              </button>
            </div>
          </>
        )}

        {kind === 'meaning-choice' && (
          <>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-primary-dark)', textTransform: 'uppercase' }}>
              Chọn từ tiếng Hàn đúng nghĩa
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-text)' }}>
              {card.promptVi}
            </div>
          </>
        )}

        {kind === 'cloze' && (
          <>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-primary-dark)', textTransform: 'uppercase' }}>
              Điền từ thích hợp vào chỗ trống
            </div>
            {renderClozeSentence()}
            {clozeMeaning && (
              <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                {clozeMeaning}
              </div>
            )}
          </>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 10,
        }}
      >
        {options.map((opt) => {
          const isSelected = selectedValue === opt.value;
          const isCorrect = opt.value === card.targetKorean;
          let extraClass = '';
          if (isAnswered) {
            if (isCorrect) extraClass = 'btn-success';
            else if (isSelected) extraClass = 'is-wrong-choice';
          }

          return (
            <button
              key={opt.value}
              type="button"
              disabled={isAnswered}
              onClick={() => onSelectOption(opt.value)}
              className={`btn ${extraClass}`}
              style={{
                minHeight: 54,
                padding: '10px 12px',
                fontSize: '1.15rem',
                fontWeight: 700,
                background:
                  isAnswered && isSelected && !isCorrect
                    ? 'var(--color-danger-soft)'
                    : undefined,
                borderColor:
                  isAnswered && isSelected && !isCorrect
                    ? 'var(--color-danger-text)'
                    : undefined,
                color:
                  isAnswered && isSelected && !isCorrect
                    ? 'var(--color-danger-text)'
                    : undefined,
              }}
            >
              <span className="kr-text">{opt.label}</span>
              {isAnswered && isCorrect && <CheckCircle2 size={17} aria-hidden="true" />}
              {isAnswered && isSelected && !isCorrect && <XCircle size={17} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
