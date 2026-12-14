import { useEffect, useState } from 'react';
import { Check, ExternalLink, Layers, StickyNote, Volume2 } from 'lucide-react';
import { getWordParts } from '../../data/wordParts';
import type { ReviewCard } from '../../types/learning';
import { getNaverDictUrl } from '../../utils/naverDict';
import { speakKorean } from '../../utils/speech';
import { HighlightedExample } from '../HighlightedExample';

export interface CardAnchorsProps {
  card: ReviewCard;
  note: string;
  onSaveNote: (id: string, note: string) => void;
  autoSpeak?: boolean;
}

export function CardAnchors({
  card,
  note,
  onSaveNote,
  autoSpeak = true,
}: CardAnchorsProps) {
  const [draftNote, setDraftNote] = useState(note);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setDraftNote(note);
    setSavedToast(false);
  }, [card.id, note]);

  useEffect(() => {
    if (autoSpeak) {
      speakKorean(card.targetKorean, { example: card.example });
    }
  }, [card.id, card.targetKorean, card.example, autoSpeak]);

  const wordParts = getWordParts(card.id);

  const handleCommitNote = () => {
    if (draftNote.trim() !== note.trim()) {
      onSaveNote(card.id, draftNote);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 1500);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        padding: '12px 14px',
        borderRadius: 'var(--radius-md)',
        background: 'var(--color-surface-subtle)',
        border: '1px solid var(--color-border)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <span className="kr-text" style={{ fontSize: '1.55rem', fontWeight: 800 }}>
              {card.targetKorean}
            </span>
            <span style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
              {card.promptVi}
            </span>
          </div>
          {(card.viReading || card.reading) && (
            <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
              {card.viReading ? `${card.viReading} (${card.reading})` : card.reading}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn"
            onClick={() => speakKorean(card.targetKorean, { example: card.example })}
          >
            <Volume2 size={16} aria-hidden="true" />
            <span>Nghe</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => speakKorean(card.targetKorean, { rate: 0.6, example: card.example })}
            title="Nghe chậm (0.6x)"
          >
            <span>Chậm</span>
          </button>
          <a
            href={getNaverDictUrl(card.targetKorean)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
            title="Tra trên Naver Dictionary"
          >
            <ExternalLink size={14} aria-hidden="true" />
            <span>Naver</span>
          </a>
        </div>
      </div>

      {card.example && (
        <div
          style={{
            paddingTop: 8,
            borderTop: '1px solid var(--color-border)',
          }}
        >
          <HighlightedExample
            sentence={card.example}
            focusWord={card.targetKorean}
            meaning={card.exampleMeaning}
            sentenceFontSize="0.98rem"
            meaningFontSize="0.85rem"
          />
        </div>
      )}

      {wordParts && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            paddingTop: 8,
            borderTop: '1px solid var(--color-border)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.8rem',
              fontWeight: 700,
              color: 'var(--color-primary-dark)',
            }}
          >
            <Layers size={14} aria-hidden="true" />
            <span>Tách cấu trúc / Gốc Hán–Hàn</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {wordParts.map((part, idx) => (
              <span
                key={`${part.text}-${idx}`}
                className="badge badge-primary"
                style={{ fontSize: '0.82rem', padding: '5px 10px' }}
              >
                <span className="kr-text" style={{ fontWeight: 800 }}>
                  {part.text}
                </span>
                <span>
                  {part.hanja ? `(${part.hanja}: ${part.gloss})` : `(${part.gloss})`}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          paddingTop: 8,
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <StickyNote size={16} aria-hidden="true" style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
        <input
          type="text"
          value={draftNote}
          onChange={(e) => setDraftNote(e.target.value)}
          onBlur={handleCommitNote}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.currentTarget.blur();
            }
          }}
          placeholder="Mẹo nhớ của bạn (vd: phát âm giống...)"
          aria-label="Ghi chú mẹo nhớ cá nhân"
          style={{
            flex: 1,
            minWidth: 0,
            padding: '8px 10px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border-strong)',
            background: 'var(--color-surface)',
            fontSize: '0.88rem',
            minHeight: 40,
          }}
        />
        {savedToast && (
          <span className="badge badge-success" style={{ flexShrink: 0 }}>
            <Check size={13} aria-hidden="true" />
            <span>Đã lưu</span>
          </span>
        )}
      </div>
    </div>
  );
}
