import { useEffect, useMemo, useState } from 'react';
import { Check, Delete, RotateCcw } from 'lucide-react';
import { composeHangul } from '../../utils/hangulComposer';
import type { JamoTile, ReviewQuestion } from '../../utils/reviewSession';

export interface JamoBuildQuestionProps {
  question: ReviewQuestion;
  isAnswered: boolean;
  onSubmitAnswer: (builtWord: string) => void;
}

interface SyllableDraft {
  initial?: JamoTile;
  medial?: JamoTile;
  final?: JamoTile;
}

function renderDraftSyllable(draft: SyllableDraft): string {
  if (draft.initial && draft.medial) {
    return composeHangul(draft.initial.index, draft.medial.index, draft.final?.index ?? 0);
  }
  return draft.initial?.jamo ?? draft.medial?.jamo ?? '';
}

export function JamoBuildQuestion({
  question,
  isAnswered,
  onSubmitAnswer,
}: JamoBuildQuestionProps) {
  const { card, jamoTiles = [] } = question;
  const [pickedIds, setPickedIds] = useState<string[]>([]);

  useEffect(() => {
    setPickedIds([]);
  }, [card.id]);

  const tileById = useMemo(
    () => new Map(jamoTiles.map((t) => [t.id, t])),
    [jamoTiles]
  );

  // Assemble picked Jamo tiles into Hangul syllables left-to-right
  const { builtWord, usedSet } = useMemo(() => {
    const syllables: SyllableDraft[] = [];
    let current: SyllableDraft = {};

    const flush = () => {
      const s = renderDraftSyllable(current);
      if (s) syllables.push({ ...current });
      current = {};
    };

    for (const id of pickedIds) {
      const tile = tileById.get(id);
      if (!tile) continue;

      if (tile.role === 'initial') {
        if (current.initial || current.medial) {
          flush();
        }
        current.initial = tile;
      } else if (tile.role === 'medial') {
        if (current.medial) {
          flush();
        }
        current.medial = tile;
      } else if (tile.role === 'final') {
        if (current.initial && current.medial && !current.final) {
          current.final = tile;
          flush();
        } else {
          flush();
        }
      }
    }
    const tail = renderDraftSyllable(current);
    if (tail) syllables.push(current);

    return {
      builtWord: syllables.map(renderDraftSyllable).join(''),
      usedSet: new Set(pickedIds),
    };
  }, [pickedIds, tileById]);

  const handlePickTile = (tile: JamoTile) => {
    if (isAnswered || usedSet.has(tile.id)) return;
    setPickedIds((prev) => [...prev, tile.id]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div
        style={{
          padding: '14px',
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-primary-soft)',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-primary-dark)', textTransform: 'uppercase' }}>
          Bấm ghép các chữ cái (Jamo) thành từ đúng
        </div>
        <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-text)', marginTop: 4 }}>
          {card.promptVi}
        </div>
      </div>

      <div
        style={{
          minHeight: 62,
          padding: '10px 14px',
          borderRadius: 'var(--radius-md)',
          border: '2px dashed var(--color-border-strong)',
          background: 'var(--color-surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {builtWord ? (
          <span className="kr-text" style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: 2 }}>
            {builtWord}
          </span>
        ) : (
          <span style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
            Chạm vào từng Jamo bên dưới theo thứ tự âm tiết...
          </span>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {jamoTiles.map((tile) => {
          const used = usedSet.has(tile.id);
          return (
            <button
              key={tile.id}
              type="button"
              disabled={isAnswered || used}
              onClick={() => handlePickTile(tile)}
              className="btn"
              style={{
                minWidth: 48,
                minHeight: 48,
                padding: '8px 12px',
                opacity: used ? 0.35 : 1,
                fontSize: '1.25rem',
                fontWeight: 700,
              }}
            >
              <span className="kr-text">{tile.jamo}</span>
            </button>
          );
        })}
      </div>

      {!isAnswered && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn"
            disabled={pickedIds.length === 0}
            onClick={() => setPickedIds((prev) => prev.slice(0, -1))}
          >
            <Delete size={16} aria-hidden="true" />
            <span>Xóa 1</span>
          </button>
          <button
            type="button"
            className="btn"
            disabled={pickedIds.length === 0}
            onClick={() => setPickedIds([])}
          >
            <RotateCcw size={16} aria-hidden="true" />
            <span>Làm lại</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!builtWord}
            onClick={() => onSubmitAnswer(builtWord)}
          >
            <Check size={16} aria-hidden="true" />
            <span>Kiểm tra</span>
          </button>
        </div>
      )}
    </div>
  );
}
