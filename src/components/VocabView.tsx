import { useMemo, useState } from 'react';
import {
  BookMarked,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Mic,
  PenLine,
  PlusCircle,
  RotateCw,
  Volume2,
} from 'lucide-react';
import { GRAMMAR_POINTS } from '../data/grammar';
import { TOPIC_LEVEL_MAP, VOCAB_ITEMS, VOCAB_TOPICS } from '../data/vocab';
import type { TopikLevel } from '../types/learning';
import { speakKorean } from '../utils/speech';
import { GrammarView } from './GrammarView';
import { SpeakingView } from './SpeakingView';

const TODAY_TOPIC_STORAGE_KEY = 'hangul_studio_today_topic_v1';

export interface VocabViewProps {
  targetTopik: TopikLevel;
  learnedIds: string[];
  onToggleLearned: (id: string) => void;
  onAddBatchLearned: (ids: string[]) => void;
  onGoToWrite: (text: string) => void;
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
}: VocabViewProps) {
  const [subTab, setSubTab] = useState<'vocab' | 'grammar' | 'speaking'>('vocab');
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

  const roadmapGrammarCount = useMemo(
    () => GRAMMAR_POINTS.filter((item) => item.level <= targetTopik).length,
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
    <section aria-label="Từ vựng và Ngữ pháp" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label="Chọn mục Từ vựng hoặc Ngữ pháp">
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
          className={`btn btn-pill ${subTab === 'grammar' ? 'is-active' : ''}`}
          aria-pressed={subTab === 'grammar'}
          onClick={() => setSubTab('grammar')}
        >
          <BookMarked size={17} aria-hidden="true" />
          <span>Ngữ pháp ({roadmapGrammarCount})</span>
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

      {subTab === 'grammar' ? (
        <GrammarView targetTopik={targetTopik} />
      ) : subTab === 'speaking' ? (
        <SpeakingView targetTopik={targetTopik} />
      ) : (
        <>
          <div
            className="card"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              background: 'var(--color-primary-soft)',
              borderColor: 'var(--color-border-strong)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <Calendar size={18} aria-hidden="true" style={{ color: 'var(--color-primary-dark)' }} />
              <label htmlFor="today-topic-select" style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--color-primary-dark)' }}>
                Đề tài hôm nay:
              </label>
              <select
                id="today-topic-select"
                value={activeTodayTopic}
                onChange={(e) => handleSetTodayTopic(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border-strong)',
                  background: 'var(--color-surface)',
                  fontWeight: 700,
                  minHeight: 40,
                }}
              >
                {availableTopics.map((t) => (
                  <option key={t} value={t}>
                    [TOPIK {TOPIC_LEVEL_MAP[t] ?? 1}] {t}
                  </option>
                ))}
              </select>
              <span className="badge badge-success">
                {todayTopicLearnedCount}/{todayTopicIds.length} đã thêm ôn
              </span>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onAddBatchLearned(todayTopicIds)}
              disabled={todayTopicLearnedCount === todayTopicIds.length}
            >
              <PlusCircle size={17} aria-hidden="true" />
              <span>
                {todayTopicLearnedCount === todayTopicIds.length
                  ? 'Đã thêm cả chủ đề'
                  : 'Thêm cả chủ đề vào kho ôn'}
              </span>
            </button>
          </div>

          <div className="chip-strip" role="group" aria-label="Lọc chủ đề từ vựng">
        <button
          type="button"
          className={`btn btn-pill ${activeTopicFilter === 'all' ? 'is-active' : ''}`}
          aria-pressed={activeTopicFilter === 'all'}
          onClick={() => handleSelectTopic('all')}
        >
          Lộ trình 1→{targetTopik} ({roadmapVocabItems.length})
        </button>
        {availableTopics.map((topic) => (
          <button
            key={topic}
            type="button"
            className={`btn btn-pill ${activeTopicFilter === topic ? 'is-active' : ''}`}
            aria-pressed={activeTopicFilter === topic}
            onClick={() => handleSelectTopic(topic)}
          >
            {topic} (T{TOPIC_LEVEL_MAP[topic] ?? 1})
          </button>
        ))}
      </div>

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

          <button
            type="button"
            onClick={() => setIsFlipped((prev) => !prev)}
            aria-pressed={isFlipped}
            aria-label={isFlipped ? 'Lật về mặt tiếng Hàn' : 'Lật xem nghĩa tiếng Việt'}
            style={{
              width: '100%',
              minHeight: 230,
              padding: '28px 20px',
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
              <>
                <span className="kr-text" style={{ fontSize: '2.6rem', fontWeight: 700, lineHeight: 1.2 }}>
                  {current.korean}
                </span>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-primary-dark)' }}>
                  {current.romanization}
                </span>
                {current.viReading && (
                  <span style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)' }}>
                    Đọc: {current.viReading}
                  </span>
                )}
              </>
            ) : (
              <>
                <span style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--color-text)' }}>
                  {current.meaning}
                </span>
                {current.example && (
                  <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span className="kr-text" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                      {current.example}
                    </span>
                    {current.exampleMeaning && (
                      <span style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
                        {current.exampleMeaning}
                      </span>
                    )}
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
          </button>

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
              <button
                type="button"
                className="btn"
                onClick={() => speakKorean(current.korean)}
                aria-label={`Nghe phát âm ${current.korean}`}
              >
                <Volume2 size={18} aria-hidden="true" />
                <span>Nghe</span>
              </button>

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
