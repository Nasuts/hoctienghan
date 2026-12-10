import { useMemo, useState } from 'react';
import { BookMarked, ChevronDown, ChevronUp, ClipboardCheck, Volume2 } from 'lucide-react';
import { GRAMMAR_POINTS } from '../data/grammar';
import { GRAMMAR_QUESTIONS } from '../data/grammarQuiz';
import type { TopikLevel } from '../types/learning';
import { speakKorean } from '../utils/speech';
import { GrammarQuiz } from './GrammarQuiz';

export interface GrammarViewProps {
  targetTopik: TopikLevel;
}

export function GrammarView({ targetTopik }: GrammarViewProps) {
  const [grammarMode, setGrammarMode] = useState<'study' | 'quiz'>('study');
  const [levelFilter, setLevelFilter] = useState<'roadmap' | TopikLevel>('roadmap');
  const [expandedId, setExpandedId] = useState<string | null>(() => GRAMMAR_POINTS[0]?.id ?? null);

  const roadmapPoints = useMemo(
    () => GRAMMAR_POINTS.filter((item) => item.level <= targetTopik),
    [targetTopik]
  );

  const roadmapQuestionCount = useMemo(
    () => GRAMMAR_QUESTIONS.filter((q) => q.level <= targetTopik).length,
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
      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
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
              Học mẫu câu rồi làm bộ đề trắc nghiệm để nhớ chắc cách chia.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label="Chế độ học hoặc làm đề ngữ pháp">
          <button
            type="button"
            className={`btn btn-pill ${grammarMode === 'study' ? 'is-active' : ''}`}
            onClick={() => setGrammarMode('study')}
          >
            <BookMarked size={16} aria-hidden="true" />
            <span>Mẫu câu ({roadmapPoints.length})</span>
          </button>
          <button
            type="button"
            className={`btn btn-pill ${grammarMode === 'quiz' ? 'is-active' : ''}`}
            onClick={() => setGrammarMode('quiz')}
          >
            <ClipboardCheck size={16} aria-hidden="true" />
            <span>Bộ đề ôn ({roadmapQuestionCount} câu)</span>
          </button>
        </div>
      </div>

      {grammarMode === 'quiz' ? (
        <GrammarQuiz targetTopik={targetTopik} />
      ) : (
        <>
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

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {displayedPoints.map((item) => {
          const isOpen = expandedId === item.id;
          return (
            <article
              key={item.id}
              className="card"
              style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '12px 14px' }}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setExpandedId((prev) => (prev === item.id ? null : item.id))}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="badge badge-hint" style={{ fontSize: '0.72rem' }}>
                      TOPIK {item.level}
                    </span>
                    <span className="badge badge-primary kr-text" style={{ fontSize: '0.84rem' }}>
                      {item.pattern}
                    </span>
                  </div>
                  <strong style={{ fontSize: '0.96rem', color: 'var(--color-text)' }}>
                    {item.title} — <span style={{ fontWeight: 500, color: 'var(--color-text-muted)' }}>{item.meaning}</span>
                  </strong>
                </div>
                {isOpen ? (
                  <ChevronUp size={18} aria-hidden="true" style={{ flexShrink: 0, color: 'var(--color-text-muted)' }} />
                ) : (
                  <ChevronDown size={18} aria-hidden="true" style={{ flexShrink: 0, color: 'var(--color-text-muted)' }} />
                )}
              </button>

              {isOpen && (
                <>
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
                </>
              )}
            </article>
          );
        })}
      </div>
        </>
      )}
    </div>
  );
}

export default GrammarView;
