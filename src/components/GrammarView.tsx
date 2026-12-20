import { useMemo, useState } from 'react';
import {
  BookMarked,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Search,
  Volume2,
} from 'lucide-react';
import { GRAMMAR_POINTS } from '../data/grammar';
import { GRAMMAR_IRREGULARS } from '../data/grammarDetails';
import { GRAMMAR_QUESTIONS } from '../data/grammarQuiz';
import type { TopikLevel } from '../types/learning';
import { speakKorean } from '../utils/speech';
import { GrammarQuiz } from './GrammarQuiz';

const MASTERED_STORAGE_KEY = 'hangul-studio-grammar-mastered';

function loadMasteredIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(MASTERED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x): x is string => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export interface GrammarViewProps {
  targetTopik: TopikLevel;
}

export function GrammarView({ targetTopik }: GrammarViewProps) {
  const [grammarMode, setGrammarMode] = useState<'study' | 'quiz'>('study');
  const [levelFilter, setLevelFilter] = useState<'roadmap' | TopikLevel>('roadmap');
  const [query, setQuery] = useState('');
  const [showRomanization, setShowRomanization] = useState(true);
  const [showIrregulars, setShowIrregulars] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(() => GRAMMAR_POINTS[0]?.id ?? null);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(() => loadMasteredIds());

  const roadmapPoints = useMemo(
    () => GRAMMAR_POINTS.filter((item) => item.level <= targetTopik),
    [targetTopik]
  );

  const roadmapQuestionCount = useMemo(
    () => GRAMMAR_QUESTIONS.filter((q) => q.level <= targetTopik).length,
    [targetTopik]
  );

  const masteredInRoadmap = useMemo(
    () => roadmapPoints.filter((item) => masteredIds.has(item.id)).length,
    [roadmapPoints, masteredIds]
  );

  const displayedPoints = useMemo(() => {
    const byLevel =
      levelFilter === 'roadmap' || levelFilter > targetTopik
        ? roadmapPoints
        : roadmapPoints.filter((item) => item.level === levelFilter);
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return byLevel;
    return byLevel.filter((item) =>
      [
        item.pattern,
        item.title,
        item.meaning,
        item.usage,
        item.note ?? '',
        item.compare ?? '',
        ...item.examples.flatMap((ex) => [ex.korean, ex.meaning]),
      ]
        .join(' ')
        .toLowerCase()
        .includes(trimmed)
    );
  }, [roadmapPoints, levelFilter, targetTopik, query]);

  const levelOptions = useMemo(
    () => Array.from({ length: targetTopik }, (_, i) => (i + 1) as TopikLevel),
    [targetTopik]
  );

  const toggleMastered = (id: string) => {
    setMasteredIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        window.localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // Ignore storage quota/privacy errors.
      }
      return next;
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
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
              Đã thuộc {masteredInRoadmap}/{roadmapPoints.length} mẫu · Học cách chia, phân biệt lỗi sai rồi làm đề.
            </p>
          </div>
        </div>

        <div
          style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
          role="group"
          aria-label="Chế độ học hoặc làm đề ngữ pháp"
        >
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
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 0 }}>
              <Search
                size={16}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm mẫu câu, nghĩa, tiếng Hàn..."
                aria-label="Tìm ngữ pháp"
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-surface)',
                  color: 'var(--color-text)',
                  fontSize: '0.9rem',
                }}
              />
            </div>
            <button
              type="button"
              className={`btn btn-pill ${showRomanization ? 'is-active' : ''}`}
              aria-pressed={showRomanization}
              onClick={() => setShowRomanization((prev) => !prev)}
            >
              Phiên âm
            </button>
            <button
              type="button"
              className={`btn btn-pill ${showIrregulars ? 'is-active' : ''}`}
              aria-expanded={showIrregulars}
              onClick={() => setShowIrregulars((prev) => !prev)}
            >
              7 bất quy tắc
            </button>
          </div>

          {showIrregulars && (
            <section
              className="card"
              aria-label="Bảng 7 bất quy tắc tiếng Hàn"
              style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 14px' }}
            >
              <strong style={{ fontSize: '0.94rem' }}>Bảng 7 bất quy tắc chia đuôi tiếng Hàn</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {GRAMMAR_IRREGULARS.map((irr) => (
                  <div
                    key={irr.jamo}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '34px 1fr',
                      gap: 10,
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--color-surface-subtle)',
                      border: '1px solid var(--color-border)',
                      fontSize: '0.84rem',
                    }}
                  >
                    <span
                      className="badge badge-primary kr-text"
                      style={{ justifyContent: 'center', alignSelf: 'start', fontSize: '0.92rem' }}
                    >
                      {irr.jamo}
                    </span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span>{irr.rule}</span>
                      <span className="kr-text" style={{ color: 'var(--color-text)', fontWeight: 600 }}>
                        {irr.example}
                      </span>
                      {irr.exceptions && (
                        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.79rem' }}>
                          Ngoại lệ giữ nguyên: <span className="kr-text">{irr.exceptions}</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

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
            {displayedPoints.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                Không tìm thấy mẫu ngữ pháp nào khớp &ldquo;{query}&rdquo;.
              </div>
            ) : (
              displayedPoints.map((item) => {
                const isOpen = expandedId === item.id;
                const isMastered = masteredIds.has(item.id);
                return (
                  <article
                    key={item.id}
                    className="card"
                    style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '12px 14px' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setExpandedId((prev) => (prev === item.id ? null : item.id))}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                          flex: 1,
                          minWidth: 0,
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
                            {isMastered && (
                              <span className="badge" style={{ fontSize: '0.72rem' }}>
                                Đã thuộc
                              </span>
                            )}
                          </div>
                          <strong style={{ fontSize: '0.96rem', color: 'var(--color-text)' }}>
                            {item.title} —{' '}
                            <span style={{ fontWeight: 500, color: 'var(--color-text-muted)' }}>
                              {item.meaning}
                            </span>
                          </strong>
                        </div>
                        {isOpen ? (
                          <ChevronUp
                            size={18}
                            aria-hidden="true"
                            style={{ flexShrink: 0, color: 'var(--color-text-muted)' }}
                          />
                        ) : (
                          <ChevronDown
                            size={18}
                            aria-hidden="true"
                            style={{ flexShrink: 0, color: 'var(--color-text-muted)' }}
                          />
                        )}
                      </button>

                      <button
                        type="button"
                        className={`btn btn-pill ${isMastered ? 'is-active' : ''}`}
                        aria-pressed={isMastered}
                        aria-label={isMastered ? `Bỏ đánh dấu đã thuộc ${item.pattern}` : `Đánh dấu đã thuộc ${item.pattern}`}
                        onClick={() => toggleMastered(item.id)}
                        style={{ flexShrink: 0, padding: '6px 10px', minWidth: 36 }}
                      >
                        <Check size={15} aria-hidden="true" />
                      </button>
                    </div>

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

                        {item.note && (
                          <div
                            style={{
                              padding: '8px 10px',
                              borderRadius: 'var(--radius-sm)',
                              background: 'var(--color-surface-subtle)',
                              border: '1px solid var(--color-border)',
                              fontSize: '0.84rem',
                            }}
                          >
                            <strong>Lưu ý &amp; cách chia:</strong> {item.note}
                          </div>
                        )}

                        {item.compare && (
                          <div
                            style={{
                              padding: '8px 10px',
                              borderRadius: 'var(--radius-sm)',
                              background: 'var(--color-primary-soft)',
                              color: 'var(--color-text)',
                              fontSize: '0.84rem',
                            }}
                          >
                            <strong>Phân biệt:</strong> {item.compare}
                          </div>
                        )}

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
                                {showRomanization && ex.romanization && (
                                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                                    {ex.romanization}
                                  </div>
                                )}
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
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default GrammarView;
