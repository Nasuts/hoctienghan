import { Eye, Lightbulb } from 'lucide-react';
import type { ReviewCard } from '../../types/learning';

export interface HintLadderProps {
  card: ReviewCard;
  hintLevel: number;
  disabled?: boolean;
  onRevealNextHint: () => void;
}

export function HintLadder({
  card,
  hintLevel,
  disabled = false,
  onRevealNextHint,
}: HintLadderProps) {
  const chars = [...card.targetKorean.trim()];
  const firstPreview =
    chars.length <= 1
      ? card.targetKorean
      : `${chars[0]}${' _'.repeat(Math.min(4, chars.length - 1))} (${chars.length} âm tiết)`;

  const readingText = card.viReading
    ? `${card.reading} (${card.viReading})`
    : card.reading;

  const buttonLabel =
    hintLevel === 0
      ? 'Gợi ý 1: Chữ đầu'
      : hintLevel === 1
        ? 'Gợi ý 2: Phiên âm'
        : hintLevel === 2
          ? 'Gợi ý 3: Lộ đáp án'
          : 'Đã mở hết gợi ý';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {!disabled && hintLevel < 3 && (
        <div>
          <button
            type="button"
            className="btn"
            onClick={onRevealNextHint}
            style={{ fontSize: '0.84rem', padding: '7px 12px' }}
          >
            {hintLevel === 2 ? (
              <Eye size={16} aria-hidden="true" />
            ) : (
              <Lightbulb size={16} aria-hidden="true" />
            )}
            <span>{buttonLabel}</span>
          </button>
        </div>
      )}

      {hintLevel >= 1 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--color-hint-soft)',
            color: 'var(--color-hint-text)',
            fontSize: '0.88rem',
          }}
        >
          <div>
            <strong>Chữ đầu:</strong>{' '}
            <span className="kr-text" style={{ fontWeight: 700 }}>
              {firstPreview}
            </span>
          </div>

          {hintLevel >= 2 && (
            <div>
              <strong>Phiên âm:</strong> {readingText || card.hint || '—'}
              {card.topic && ` · ${card.topic}`}
            </div>
          )}

          {hintLevel >= 3 && (
            <div>
              <strong>Đáp án:</strong>{' '}
              <span className="kr-text" style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                {card.targetKorean}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
