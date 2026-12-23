import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Headphones, Lightbulb, PenLine, PlusCircle, Volume2 } from 'lucide-react';
import { CONSONANT_CONTRASTS, HANGUL_CHARS } from '../data/hangul';
import type { HangulGroup } from '../types/learning';
import { preloadKoreanAudio, speakKorean } from '../utils/speech';
import { ListeningQuiz } from './ListeningQuiz';

export interface AlphabetViewProps {
  learnedIds: string[];
  onToggleLearned: (id: string) => void;
  onGoToWrite: (text: string) => void;
}

type GroupFilter = 'all' | HangulGroup;

const GROUP_OPTIONS: { id: GroupFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'basic-consonant', label: 'Phụ âm cơ bản' },
  { id: 'aspirated-consonant', label: 'Âm bật hơi (ㅋㅌㅍㅊ)' },
  { id: 'double-consonant', label: 'Phụ âm căng' },
  { id: 'basic-vowel', label: 'Nguyên âm cơ bản' },
  { id: 'compound-vowel', label: 'Nguyên âm ghép' },
];

export function AlphabetView({
  learnedIds,
  onToggleLearned,
  onGoToWrite,
}: AlphabetViewProps) {
  const [subMode, setSubMode] = useState<'chart' | 'quiz'>('chart');
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(HANGUL_CHARS[0]?.id ?? '');
  const [selectedContrastJamo, setSelectedContrastJamo] = useState<string | null>(null);

  const filteredChars = useMemo(() => {
    if (groupFilter === 'all') return HANGUL_CHARS;
    return HANGUL_CHARS.filter((item) => item.group === groupFilter);
  }, [groupFilter]);

  const activeChar = useMemo(() => {
    return (
      filteredChars.find((item) => item.id === selectedId) ??
      filteredChars[0] ??
      HANGUL_CHARS[0]
    );
  }, [filteredChars, selectedId]);

  const isLearned = activeChar ? learnedIds.includes(activeChar.id) : false;
  const contrastGroup = useMemo(() => {
    if (!activeChar) return null;
    return CONSONANT_CONTRASTS.find((g) => g.chars.includes(activeChar.char)) ?? null;
  }, [activeChar]);

  const activeContrastItem = useMemo(() => {
    if (!contrastGroup || !activeChar) return null;
    const targetJamo = selectedContrastJamo ?? activeChar.char;
    return contrastGroup.items.find((i) => i.jamo === targetJamo) ?? null;
  }, [contrastGroup, activeChar, selectedContrastJamo]);

  const displayedExampleWord = activeContrastItem?.exampleWord ?? activeChar?.exampleWord;
  const displayedExampleMeaning = activeContrastItem?.exampleMeaning ?? activeChar?.exampleMeaning;

  useEffect(() => {
    if (activeChar?.char) preloadKoreanAudio(activeChar.char);
    if (displayedExampleWord) preloadKoreanAudio(displayedExampleWord);
  }, [activeChar?.char, displayedExampleWord]);

  return (
    <section aria-label="Bảng chữ cái Hangul" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="module-hero">
        <div className="module-hero-left">
          <div className="module-hero-icon" aria-hidden="true">
            <BookOpen size={20} />
          </div>
          <div>
            <h2 className="module-hero-title">Bảng chữ cái Hangul</h2>
            <p className="module-hero-sub">{HANGUL_CHARS.length} ký tự cơ bản & ghép</p>
          </div>
        </div>

        <div className="segmented-control" role="group" aria-label="Chọn chế độ học chữ cái">
          <button
            type="button"
            className={`seg-btn ${subMode === 'chart' ? 'is-active' : ''}`}
            aria-pressed={subMode === 'chart'}
            onClick={() => setSubMode('chart')}
          >
            <BookOpen size={15} aria-hidden="true" />
            <span>Bảng ({HANGUL_CHARS.length})</span>
          </button>
          <button
            type="button"
            className={`seg-btn ${subMode === 'quiz' ? 'is-active' : ''}`}
            aria-pressed={subMode === 'quiz'}
            onClick={() => setSubMode('quiz')}
          >
            <Headphones size={15} aria-hidden="true" />
            <span>Nghe & Chọn</span>
          </button>
        </div>
      </div>

      {subMode === 'quiz' ? (
        <ListeningQuiz />
      ) : (
        <>
          <div className="chip-strip" role="group" aria-label="Lọc nhóm chữ cái">
        {GROUP_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`btn btn-pill ${groupFilter === option.id ? 'is-active' : ''}`}
            aria-pressed={groupFilter === option.id}
            onClick={() => setGroupFilter(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="split-layout">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Chọn chữ cái ({filteredChars.length})</h2>
            <span className="badge badge-success">
              Đã học {learnedIds.filter((id) => id.startsWith('hangul-')).length}/{HANGUL_CHARS.length}
            </span>
          </div>

          <div className="grid-chars">
            {filteredChars.map((item) => {
              const selected = activeChar?.id === item.id;
              const learned = learnedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setSelectedContrastJamo(null);
                  }}
                  className={`btn ${selected ? 'btn-primary' : ''}`}
                  aria-pressed={selected}
                  style={{
                    position: 'relative',
                    flexDirection: 'column',
                    gap: 2,
                    padding: '10px 8px',
                    minHeight: 72,
                  }}
                >
                  {learned && (
                    <span
                      aria-label="Đã học"
                      title="Đã học"
                      style={{
                        position: 'absolute',
                        top: 7,
                        right: 7,
                        width: 9,
                        height: 9,
                        borderRadius: '9999px',
                        backgroundColor: selected ? '#FFFFFF' : 'var(--color-success)',
                      }}
                    />
                  )}
                  <span className="kr-text" style={{ fontSize: '1.5rem', lineHeight: 1.15 }}>
                    {item.char}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {activeChar && (
          <div className="card mobile-order-first" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <div
                  className="kr-text"
                  style={{
                    width: 72,
                    height: 72,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-primary-soft)',
                    color: 'var(--color-primary-dark)',
                    fontSize: '2.4rem',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {activeChar.char}
                </div>
                <div style={{ minWidth: 0 }}>
                  {activeChar.name && (
                    <div className="kr-text" style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                      {activeChar.name}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => speakKorean(activeChar.char)}
                  aria-label={`Nghe phát âm chữ ${activeChar.char}`}
                >
                  <Volume2 size={18} aria-hidden="true" />
                  <span>Nghe</span>
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => speakKorean(activeChar.char, { rate: 0.6 })}
                  aria-label={`Nghe chậm chữ ${activeChar.char}`}
                  title="Nghe chậm (0.6x)"
                >
                  <span>Nghe chậm</span>
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--color-hint-soft)',
                color: 'var(--color-hint-text)',
                fontSize: '0.93rem',
              }}
            >
              <Lightbulb size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{activeChar.mnemonic}</span>
            </div>

            {contrastGroup && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--color-primary-soft)',
                  border: '1px solid var(--color-border-strong)',
                }}
              >
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--color-primary-dark)' }}>
                  So sánh Thường ↔ Bật hơi ↔ Căng (bấm để nghe từng âm)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: `repeat(${contrastGroup.items.length}, minmax(0, 1fr))`, gap: 8 }}>
                  {contrastGroup.items.map((c) => {
                    const isCurrent = c.jamo === (selectedContrastJamo ?? activeChar.char);
                    return (
                      <button
                        key={c.jamo}
                        type="button"
                        className={`btn ${isCurrent ? 'btn-primary' : ''}`}
                        onClick={() => {
                          setSelectedContrastJamo(c.jamo);
                          speakKorean(`${c.syllable}, ${c.exampleWord}`);
                        }}
                        style={{
                          flexDirection: 'column',
                          gap: 2,
                          padding: '8px 6px',
                          minHeight: 68,
                        }}
                      >
                        <span style={{ fontSize: '0.7rem', fontWeight: 700, opacity: 0.9 }}>
                          {c.type}
                        </span>
                        <span className="kr-text" style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                          {c.syllable}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                  {contrastGroup.tip}
                </div>
              </div>
            )}

            {displayedExampleWord && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--color-surface-subtle)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div>
                  <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                    Từ ví dụ{activeContrastItem ? ` (${activeContrastItem.syllable})` : ''}:{' '}
                  </span>
                  <span className="kr-text" style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                    {displayedExampleWord}
                  </span>
                  {displayedExampleMeaning && (
                    <span style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                      {' '}— {displayedExampleMeaning}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  className="btn"
                  onClick={() => speakKorean(displayedExampleWord)}
                  aria-label={`Nghe từ ví dụ ${displayedExampleWord}`}
                  style={{ padding: '6px 12px', flexShrink: 0 }}
                >
                  <Volume2 size={16} aria-hidden="true" />
                </button>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                type="button"
                className={`btn ${isLearned ? 'btn-success' : ''}`}
                onClick={() => onToggleLearned(activeChar.id)}
                aria-pressed={isLearned}
                style={{ flex: '1 1 180px' }}
              >
                {isLearned ? (
                  <CheckCircle2 size={18} aria-hidden="true" />
                ) : (
                  <PlusCircle size={18} aria-hidden="true" />
                )}
                <span>{isLearned ? 'Đã học' : 'Thêm vào kho ôn'}</span>
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onGoToWrite(activeChar.char)}
                style={{ flex: '1 1 180px' }}
              >
                <PenLine size={18} aria-hidden="true" />
                <span>Tập viết chữ này</span>
              </button>
            </div>
          </div>
        )}
      </div>
        </>
      )}
    </section>
  );
}

export default AlphabetView;
