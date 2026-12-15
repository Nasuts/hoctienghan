import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Mic,
  PenLine,
  PlusCircle,
  RotateCw,
  Search,
  Volume2,
} from 'lucide-react';
import { TOPIC_LEVEL_MAP, VOCAB_ITEMS, VOCAB_TOPICS } from '../data/vocab';
import type { TopikLevel } from '../types/learning';
import { speakKorean } from '../utils/speech';
import { HighlightedExample } from './HighlightedExample';
import { SpeakingView } from './SpeakingView';

const TODAY_TOPIC_STORAGE_KEY = 'hangul_studio_today_topic_v1';

export interface VocabViewProps {
  targetTopik: TopikLevel;
  learnedIds: string[];
  onToggleLearned: (id: string) => void;
  onAddBatchLearned: (ids: string[]) => void;
  onGoToWrite: (text: string) => void;
  onLookupWord?: (word: string) => void;
}

function loadTodayTopic(): string {
  if (typeof window === 'undefined') return VOCAB_TOPICS[0] ?? 'Chào hỏi';
  try {
    const saved = window.localStorage.getItem(TODAY_TOPIC_STORAGE_KEY);
    if (saved && VOCAB_TOPICS.includes(saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  return VOCAB_TOPICS[0] ?? 'Chào hỏi';
}

export function VocabView({
  targetTopik,
  learnedIds,
  onToggleLearned,
  onAddBatchLearned,
  onGoToWrite,
  onLookupWord,
}: VocabViewProps) {
  const [subTab, setSubTab] = useState<'vocab' | 'speaking'>('vocab');
  const [todayTopic, setTodayTopic] = useState<string>(() => loadTodayTopic());
  const [topicFilter, setTopicFilter] = useState<string>(() => loadTodayTopic());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const availableTopics = useMemo(
    () => VOCAB_TOPICS.filter((topic) => (TOPIC_LEVEL_MAP[topic] ?? 1) <= targetTopik),
    [targetTopik]
  );

  const roadmapVocabItems = useMemo(
    () => VOCAB_ITEMS.filter((item) => item.level <= targetTopik),
    [targetTopik]
  );

  const activeTodayTopic = availableTopics.includes(todayTopic)
    ? todayTopic
    : (availableTopics[0] ?? 'Chào hỏi');

  const activeTopicFilter =
    topicFilter === 'all' || availableTopics.includes(topicFilter)
      ? topicFilter
      : activeTodayTopic;

  const handleSetTodayTopic = (topic: string) => {
    setTodayTopic(topic);
    setTopicFilter(topic);
    setCurrentIndex(0);
    setIsFlipped(false);
    try {
      window.localStorage.setItem(TODAY_TOPIC_STORAGE_KEY, topic);
    } catch {
      // Ignore storage errors
    }
  };

  const todayTopicIds = useMemo(
    () => roadmapVocabItems.filter((item) => item.topic === activeTodayTopic).map((item) => item.id),
    [roadmapVocabItems, activeTodayTopic]
  );
  const todayTopicLearnedCount = useMemo(
    () => todayTopicIds.filter((id) => learnedIds.includes(id)).length,
    [todayTopicIds, learnedIds]
  );

  const filteredItems = useMemo(() => {
    if (activeTopicFilter === 'all') return roadmapVocabItems;
    return roadmapVocabItems.filter((item) => item.topic === activeTopicFilter);
  }, [roadmapVocabItems, activeTopicFilter]);

  const safeIndex = filteredItems.length > 0 ? currentIndex % filteredItems.length : 0;
  const current = filteredItems[safeIndex];
  const isLearned = current ? learnedIds.includes(current.id) : false;

  const handleSelectTopic = (topic: string) => {
    setTopicFilter(topic);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleStep = (delta: number) => {
    if (filteredItems.length === 0) return;
    setCurrentIndex((prev) => (prev + delta + filteredItems.length) % filteredItems.length);
    setIsFlipped(false);
  };

  return (
    <section aria-label="Từ vựng và Luyện nói" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="chip-strip" role="group" aria-label="Chọn mục Từ vựng hoặc Luyện nói">
        <button
          type="button"
          className={`btn btn-pill ${subTab === 'vocab' ? 'is-active' : ''}`}
          aria-pressed={subTab === 'vocab'}
          onClick={() => setSubTab('vocab')}
        >
          <GraduationCap size={17} aria-hidden="true" />
          <span>Từ vựng ({roadmapVocabItems.length})</span>
        </button>
        <button
          type="button"
          className={`btn btn-pill ${subTab === 'speaking' ? 'is-active' : ''}`}
          aria-pressed={subTab === 'speaking'}
          onClick={() => setSubTab('speaking')}
        >
          <Mic size={17} aria-hidden="true" />
          <span>Luyện nói</span>
        </button>
      </div>

      {subTab === 'speaking' ? (
        <SpeakingView targetTopik={targetTopik} />
      ) : (
        <>
          <div className="chip-strip" role="group" aria-label="Chọn chủ đề từ vựng">
            <button
              type="button"
              className={`btn btn-pill ${activeTopicFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => handleSelectTopic('all')}
            >
              Tất cả ({roadmapVocabItems.length})
            </button>
            {availableTopics.map((t) => (
              <button
                key={t}
                type="button"
                className={`btn btn-pill ${activeTopicFilter === t ? 'is-active' : ''}`}
                onClick={() => handleSetTodayTopic(t)}
              >
                T{TOPIC_LEVEL_MAP[t] ?? 1} · {t}
              </button>
            ))}
          </div>

          {activeTopicFilter !== 'all' && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ minHeight: 38, padding: '6px 12px', fontSize: '0.82rem' }}
                onClick={() => onAddBatchLearned(todayTopicIds)}
                disabled={todayTopicLearnedCount === todayTopicIds.length}
              >
                <PlusCircle size={15} aria-hidden="true" />
                <span>
                  {todayTopicLearnedCount === todayTopicIds.length
                    ? `Đã thêm chủ đề (${todayTopicLearnedCount}/${todayTopicIds.length})`
                    : `Thêm cả chủ đề (${todayTopicLearnedCount}/${todayTopicIds.length})`}
                </span>
              </button>
            </div>
          )}

      {current && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 680, width: '100%', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="badge badge-hint">TOPIK {current.level}</span>
              <span className="badge badge-primary">{current.topic}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {isLearned && <span className="badge badge-success">Đã học</span>}
              <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                Thẻ {safeIndex + 1} / {filteredItems.length}
              </span>
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => setIsFlipped((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                setIsFlipped((prev) => !prev);
              }
            }}
            aria-pressed={isFlipped}
            aria-label={isFlipped ? 'Lật về mặt tiếng Hàn' : 'Lật xem nghĩa tiếng Việt'}
            style={{
              width: '100%',
              minHeight: 165,
              padding: '20px 16px',
              borderRadius: 'var(--radius-md)',
              border: '2px solid var(--color-border-strong)',
              background: isFlipped ? 'var(--color-primary-soft)' : 'var(--color-surface-subtle)',
              boxShadow: '0 4px 0 var(--color-border-strong)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              textAlign: 'center',
              transition: 'background-color 0.15s ease',
            }}
          >
            {!isFlipped ? (
              <span className="kr-text" style={{ fontSize: '2.6rem', fontWeight: 700, lineHeight: 1.2 }}>
                {current.korean}
              </span>
            ) : (
              <>
                <span style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--color-text)' }}>
                  {current.meaning}
                </span>
                {current.example && (
                  <div style={{ marginTop: 6 }}>
                    <HighlightedExample
                      sentence={current.example}
                      focusWord={current.korean}
                      meaning={current.exampleMeaning}
                      sentenceFontSize="1.15rem"
                      meaningFontSize="0.92rem"
                    />
                  </div>
                )}
              </>
            )}

            <span
              style={{
                marginTop: 8,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.82rem',
                color: 'var(--color-text-muted)',
              }}
            >
              <RotateCw size={14} aria-hidden="true" />
              <span>{isFlipped ? 'Nhấn để xem tiếng Hàn' : 'Nhấn để xem nghĩa tiếng Việt'}</span>
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn"
                onClick={() => handleStep(-1)}
                aria-label="Thẻ trước"
              >
                <ChevronLeft size={18} aria-hidden="true" />
                <span>Trước</span>
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => handleStep(1)}
                aria-label="Thẻ sau"
              >
                <span>Sau</span>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {(() => {
                const spokenText = isFlipped && current.example ? current.example : current.korean;
                return (
                  <>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => speakKorean(spokenText)}
                      aria-label={`Nghe phát âm ${spokenText}`}
                    >
                      <Volume2 size={18} aria-hidden="true" />
                      <span>Nghe</span>
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => speakKorean(spokenText, { rate: 0.6 })}
                      aria-label={`Nghe chậm ${spokenText}`}
                      title="Nghe chậm (0.6x)"
                    >
                      <span>Nghe chậm</span>
                    </button>
                  </>
                );
              })()}

              <button
                type="button"
                className={`btn ${isLearned ? 'btn-success' : ''}`}
                onClick={() => onToggleLearned(current.id)}
                aria-pressed={isLearned}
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
                onClick={() => onGoToWrite(current.korean)}
              >
                <PenLine size={18} aria-hidden="true" />
                <span>Tập viết từ này</span>
              </button>

              {onLookupWord && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => onLookupWord(current.korean)}
                  aria-label={`Tra ${current.korean} trong Từ điển`}
                >
                  <Search size={16} aria-hidden="true" />
                  <span>Tra từ</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </section>
  );
}

export default VocabView;
