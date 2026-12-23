import { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  ExternalLink,
  Loader2,
  PenLine,
  PlusCircle,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import type { CustomReviewItem } from '../types/learning';
import {
  getKrdictUrl,
  getMirinaeUrl,
  getNaverDictUrl,
  searchDictionary,
  type DictEntry,
  type DictSearchResult,
} from '../utils/naverDict';
import { speakKorean } from '../utils/speech';

const RECENT_SEARCHES_KEY = 'hangul_studio_dict_recent_v1';
const QUICK_SUGGESTIONS = ['밥', '사랑', '공부하다', '행복', 'cảm ơn', '날씨'];

export interface DictionaryViewProps {
  initialQuery?: string;
  onAddCustomWord: (item: Omit<CustomReviewItem, 'id'>) => void;
  onGoToWrite: (text: string) => void;
}

function loadRecentSearches(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string').slice(0, 8) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(term: string): string[] {
  const clean = term.trim();
  if (!clean) return loadRecentSearches();
  const next = [clean, ...loadRecentSearches().filter((x) => x !== clean)].slice(0, 8);
  try {
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function DictionaryView({
  initialQuery,
  onAddCustomWord,
  onGoToWrite,
}: DictionaryViewProps) {
  const [query, setQuery] = useState(initialQuery ?? '');
  const [recent, setRecent] = useState<string[]>(() => loadRecentSearches());
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DictSearchResult | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const runSearch = async (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    setLoading(true);
    setRecent(saveRecentSearch(trimmed));
    try {
      const data = await searchDictionary(trimmed);
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery?.trim()) {
      void runSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSaveEntry = (entry: DictEntry) => {
    const meaningSummary = entry.meanings
      .slice(0, 2)
      .map((m) => m.meaning)
      .join('; ');
    onAddCustomWord({
      targetKorean: entry.word,
      promptVi: meaningSummary,
      reading: entry.pronunciation ?? '',
      hint: entry.partOfSpeech,
    });
    setSavedIds((prev) => ({ ...prev, [entry.id]: true }));
  };

  const quickChips = recent.length > 0 ? recent : QUICK_SUGGESTIONS;

  return (
    <section aria-label="Từ điển Hàn - Việt" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runSearch(query);
        }}
        style={{ display: 'flex', gap: 8, alignItems: 'center' }}
      >
        <div
          style={{
            position: 'relative',
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-soft)',
            borderRadius: 'var(--radius-md)',
            padding: '0 12px',
            minHeight: 46,
          }}
        >
          <Search size={18} aria-hidden="true" style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tra từ tiếng Hàn hoặc tiếng Việt..."
            aria-label="Tra từ điển Hàn Việt"
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              background: 'transparent',
              padding: '8px 8px',
              fontSize: '0.96rem',
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa"
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--color-text-muted)',
                cursor: 'pointer',
                padding: 4,
                display: 'inline-flex',
              }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || !query.trim()}
          style={{ minHeight: 46, padding: '0 16px' }}
        >
          {loading ? <Loader2 size={18} className="spin" aria-hidden="true" /> : <span>Tra</span>}
        </button>
      </form>

      <div className="chip-strip" aria-label={recent.length > 0 ? 'Tra gần đây' : 'Gợi ý tra cứu'}>
        {quickChips.map((chip) => (
          <button
            key={chip}
            type="button"
            className={`btn btn-pill ${result?.query === chip ? 'is-active' : ''}`}
            onClick={() => void runSearch(chip)}
          >
            {chip}
          </button>
        ))}
      </div>

      {loading && (
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--color-text-muted)' }}>
          <Loader2 size={18} aria-hidden="true" />
          <span>Đang tra từ điển Naver Hàn–Việt...</span>
        </div>
      )}

      {!loading && !result && (
        <div className="card" style={{ textAlign: 'center', padding: '28px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <BookOpen size={32} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>Từ điển Hàn–Việt tích hợp</div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-text-muted)', maxWidth: 380 }}>
            Tra trực tiếp từ Naver Dictionary ngay trong ứng dụng, hoặc mở Krdict (Viện Quốc ngữ Hàn Quốc) để xem nghĩa chuẩn TOPIK dễ hiểu hơn.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <a
              href={getKrdictUrl(query)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-pill"
              style={{ textDecoration: 'none' }}
            >
              <span>Krdict Hàn–Việt</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
            <a
              href={getNaverDictUrl(query)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-pill"
              style={{ textDecoration: 'none' }}
            >
              <span>Naver Dict</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
            <a
              href={getMirinaeUrl(query)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-pill"
              style={{ textDecoration: 'none' }}
            >
              <span>Mirinae (tách gốc)</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {!loading && result && (
        <>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {result.warning && (
              <div className="badge badge-hint">{result.warning}</div>
            )}
            <a
              href={getKrdictUrl(result.query)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-pill"
              style={{ textDecoration: 'none', fontSize: '0.82rem', padding: '6px 12px' }}
            >
              <span>Tra &ldquo;{result.query}&rdquo; trên Krdict</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
            <a
              href={getNaverDictUrl(result.query)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-pill"
              style={{ textDecoration: 'none', fontSize: '0.82rem', padding: '6px 12px' }}
            >
              <span>Naver Dict</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
            <a
              href={getMirinaeUrl(result.query)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-pill"
              style={{ textDecoration: 'none', fontSize: '0.82rem', padding: '6px 12px' }}
            >
              <span>Mirinae</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>

          {result.entries.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 24, color: 'var(--color-text-muted)' }}>
              Không tìm thấy kết quả cho <strong>"{result.query}"</strong>. Hãy thử từ gốc hoặc từ khóa ngắn hơn.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {result.entries.map((entry) => {
                const isSaved = Boolean(savedIds[entry.id]);
                return (
                  <article
                    key={entry.id}
                    className="card"
                    style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <h3 className="kr-text" style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800 }}>
                            {entry.word}
                          </h3>
                          {entry.hanja && (
                            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                              ({entry.hanja})
                            </span>
                          )}
                          {entry.pronunciation && (
                            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                              [{entry.pronunciation}]
                            </span>
                          )}
                          <button
                            type="button"
                            className="btn"
                            style={{ minHeight: 34, minWidth: 34, padding: '4px 8px' }}
                            onClick={() => void speakKorean(entry.word)}
                            aria-label={`Nghe phát âm ${entry.word}`}
                          >
                            <Volume2 size={15} aria-hidden="true" />
                          </button>
                        </div>

                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                          {entry.partOfSpeech && (
                            <span className="badge badge-primary">{entry.partOfSpeech}</span>
                          )}
                          {entry.sourceLabel && (
                            <span className="badge badge-hint">{entry.sourceLabel}</span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        <button
                          type="button"
                          className="btn"
                          style={{ minHeight: 36, padding: '4px 10px', fontSize: '0.8rem' }}
                          onClick={() => onGoToWrite(entry.word)}
                          aria-label={`Tập viết ${entry.word}`}
                        >
                          <PenLine size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className={`btn ${isSaved ? 'btn-success' : 'btn-primary'}`}
                          style={{ minHeight: 36, padding: '4px 10px', fontSize: '0.8rem' }}
                          onClick={() => handleSaveEntry(entry)}
                          disabled={isSaved}
                        >
                          {isSaved ? <Check size={14} aria-hidden="true" /> : <PlusCircle size={14} aria-hidden="true" />}
                          <span>{isSaved ? 'Đã lưu' : 'Kho ôn'}</span>
                        </button>
                      </div>
                    </div>

                    <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {entry.meanings.map((m, idx) => (
                        <li key={idx} style={{ fontSize: '0.92rem' }}>
                          <div style={{ fontWeight: 600 }}>{m.meaning}</div>
                          {m.exampleKorean && (
                            <div
                              style={{
                                marginTop: 4,
                                padding: '6px 10px',
                                borderRadius: 'var(--radius-sm)',
                                background: 'var(--color-surface-subtle)',
                                border: '1px solid var(--color-border)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 8,
                              }}
                            >
                              <div style={{ minWidth: 0 }}>
                                <div className="kr-text" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                                  {m.exampleKorean}
                                </div>
                                {m.exampleMeaning && (
                                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                                    {m.exampleMeaning}
                                  </div>
                                )}
                              </div>
                              <button
                                type="button"
                                className="btn"
                                style={{ minHeight: 32, minWidth: 32, padding: 4, flexShrink: 0 }}
                                onClick={() => void speakKorean(m.exampleKorean!)}
                                aria-label="Nghe câu ví dụ"
                              >
                                <Volume2 size={14} aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </li>
                      ))}
                    </ol>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
