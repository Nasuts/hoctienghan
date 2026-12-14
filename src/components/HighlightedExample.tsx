import { Fragment } from 'react';

export interface HighlightedExampleProps {
  sentence: string;
  focusWord: string;
  meaning?: string;
  sentenceFontSize?: string;
  meaningFontSize?: string;
}

/**
 * Renders a Korean example sentence with occurrences of `focusWord` highlighted
 * so learners can immediately spot the target word in context.
 */
export function HighlightedExample({
  sentence,
  focusWord,
  meaning,
  sentenceFontSize = '1.05rem',
  meaningFontSize = '0.9rem',
}: HighlightedExampleProps) {
  const target = focusWord.trim();
  const parts = target && sentence.includes(target) ? sentence.split(target) : [sentence];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span className="kr-text" style={{ fontSize: sentenceFontSize, fontWeight: 600, lineHeight: 1.45 }}>
        {parts.map((part, idx) => (
          <Fragment key={idx}>
            {idx > 0 && (
              <mark
                style={{
                  background: 'var(--color-hint-soft)',
                  color: 'var(--color-hint-text)',
                  fontWeight: 800,
                  padding: '1px 5px',
                  borderRadius: 6,
                }}
              >
                {target}
              </mark>
            )}
            {part}
          </Fragment>
        ))}
      </span>
      {meaning && (
        <span style={{ fontSize: meaningFontSize, color: 'var(--color-text-muted)' }}>
          {meaning}
        </span>
      )}
    </div>
  );
}
