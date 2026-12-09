import { useMemo, useState } from 'react';
import { BookMarked, Volume2 } from 'lucide-react';
import { GRAMMAR_POINTS } from '../data/grammar';
import type { TopikLevel } from '../types/learning';
import { speakKorean } from '../utils/speech';

export interface GrammarViewProps {
  targetTopik: TopikLevel;
}

export function GrammarView({ targetTopik }: GrammarViewProps) {
  const [levelFilter, setLevelFilter] = useState<'roadmap' | TopikLevel>('roadmap');

  const roadmapPoints = useMemo(
    () => GRAMMAR_POINTS.filter((item) => item.level <= targetTopik),
    [targetTopik]
  );

  const displayedPoints = useMemo(() => {
    if (levelFilter === 'roadmap' || levelFilter > targetTopik) return roadmapPoints;
    return roadmapPoints.filter((item) => item.level === levelFilter);
  }, [roadmapPoints, levelFilter, targetTopik]);

  const levelOptions = useMemo(
    () => Array.from({ length: targetTopik }, (_, i) => (i + 1) as TopikLevel),
    [targetTopik]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 'var(--radius-sm)',
            background: 'var(--color-primary-soft)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <BookMarked size={22} aria-hidden="true" />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
            Ngữ pháp lộ trình 1 → TOPIK {targetTopik} ({roadmapPoints.length} mẫu)
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
            Học lần lượt từ TOPIK 1 đến mục tiêu TOPIK {targetTopik} của bạn.
          </p>
        </div>
      </div>

      <div className="chip-strip" role="group" aria-label="Lọc ngữ pháp theo cấp TOPIK">
        <button
          type="button"
          className={`btn btn-pill ${levelFilter === 'roadmap' ? 'is-active' : ''}`}
          onClick={() => setLevelFilter('roadmap')}
        >
          Lộ trình 1→{targetTopik} ({roadmapPoints.length})
        </button>
        {levelOptions.map((lvl) => (
          <button
            key={lvl}
            type="button"
            className={`btn btn-pill ${levelFilter === lvl ? 'is-active' : ''}`}
            onClick={() => setLevelFilter(lvl)}
          >
            TOPIK {lvl}
          </button>
        ))}
      </div>

      <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))' }}>
        {displayedPoints.map((item) => (
          <article
            key={item.id}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="badge badge-hint" style={{ fontSize: '0.75rem' }}>
                  TOPIK {item.level}
                </span>
                <span className="badge badge-primary kr-text" style={{ fontSize: '0.85rem' }}>
                  {item.pattern}
                </span>
              </div>
              <strong style={{ fontSize: '0.95rem', color: 'var(--color-text)' }}>
                {item.title}
              </strong>
            </div>

            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text)', lineHeight: 1.5 }}>
              {item.meaning}
            </p>

            <div
              style={{
                padding: '8px 10px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--color-hint-soft)',
                color: 'var(--color-hint-text)',
                fontSize: '0.84rem',
              }}
            >
              <strong>Quy tắc:</strong> {item.usage}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 2 }}>
              {item.examples.map((ex, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--color-surface-subtle)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="kr-text" style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                      {ex.korean}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-primary-dark)' }}>
                      {ex.romanization}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                      {ex.meaning}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => speakKorean(ex.korean)}
                    aria-label={`Nghe câu ví dụ ${ex.korean}`}
                    style={{ flexShrink: 0, padding: '8px 10px' }}
                  >
                    <Volume2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default GrammarView;
