import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  PenLine,
  PlusCircle,
  Play,
  RotateCw,
  Search,
  Square,
  Volume2,
} from 'lucide-react';
import { TOPIC_LEVEL_MAP, VOCAB_ITEMS, VOCAB_TOPICS } from '../data/vocab';
import type { TopikLevel } from '../types/learning';
import { getPreferredVoice, preloadKoreanAudio, setPreferredVoice, speakKorean, type VoiceGender } from '../utils/speech';
import { HighlightedExample } from './HighlightedExample';
import { ModernSelect } from './ModernSelect';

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
  const [todayTopic, setTodayTopic] = useState<string>(() => loadTodayTopic());
  const [topicFilter, setTopicFilter] = useState<string>(() => loadTodayTopic());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [voiceGender, setVoiceGender] = useState<VoiceGender>(() => getPreferredVoice());
  const touchStartX = useRef<number | null>(null);

  const handleToggleVoice = () => {
    const next: VoiceGender = voiceGender === 'male' ? 'female' : 'male';
    setVoiceGender(next);
    setPreferredVoice(next);
    if (spokenText) speakKorean(spokenText);
  };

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
  const cardProgressPct =
    filteredItems.length > 0 ? Math.round(((safeIndex + 1) / filteredItems.length) * 100) : 0;

  const handleSelectTopic = (topic: string) => {
    setTopicFilter(topic);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleStep = useCallback(
    (delta: number) => {
      if (filteredItems.length === 0) return;
      setCurrentIndex((prev) => (prev + delta + filteredItems.length) % filteredItems.length);
      setIsFlipped(false);
    },
    [filteredItems.length]
  );

  const spokenText = current ? (isFlipped && current.example ? current.example : current.korean) : '';

  useEffect(() => {
    if (!current) return;
    preloadKoreanAudio(current.korean);
    if (current.example) preloadKoreanAudio(current.example);
    const next = filteredItems[(safeIndex + 1) % filteredItems.length];
    if (next && next.id !== current.id) preloadKoreanAudio(next.korean);
  }, [current, filteredItems, safeIndex, voiceGender]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStep(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStep(-1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if ((e.key === 'r' || e.key === 'R') && spokenText) {
        e.preventDefault();
        speakKorean(spokenText);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStep, spokenText]);

  useEffect(() => {
    if (!isAutoPlay || !current) return;
    if (!isFlipped) {
      speakKorean(current.korean);
      const t = window.setTimeout(() => setIsFlipped(true), 3500);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => handleStep(1), 4000);
    return () => window.clearTimeout(t);
  }, [isAutoPlay, isFlipped, current, handleStep]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 52) {
      handleStep(delta < 0 ? 1 : -1);
    }
  };

  return (
    <section aria-label="Từ vựng" className="vocab-stage">
      {/* Clean floating topic bar */}
      <div className="vocab-toolbar">
        <div className="vocab-topic-picker">
          <ModernSelect
            id="today-topic-select"
            ariaLabel="Chọn chủ đề từ vựng"
            value={activeTopicFilter}
            onChange={(val) => {
              if (val === 'all') {
                handleSelectTopic('all');
              } else {
                handleSetTodayTopic(val);
              }
            }}
            options={[
              {
                value: 'all',
                label: `Tất cả 1→${targetTopik} (${roadmapVocabItems.length})`,
              },
              ...availableTopics.map((t) => ({
                value: t,
                label: t,
                badge: `T${TOPIC_LEVEL_MAP[t] ?? 1}`,
              })),
            ]}
          />
        </div>

        {activeTopicFilter !== 'all' && (
          <button
            type="button"
            className="vocab-add-topic-btn"
            onClick={() => onAddBatchLearned(todayTopicIds)}
            disabled={todayTopicLearnedCount === todayTopicIds.length}
          >
            <PlusCircle size={15} aria-hidden="true" />
            <span>
              {todayTopicLearnedCount === todayTopicIds.length
                ? `Đủ ${todayTopicIds.length}`
                : `+ Chủ đề (${todayTopicLearnedCount}/${todayTopicIds.length})`}
            </span>
          </button>
        )}
      </div>

      {current && (
        <div className="vocab-deck-wrap">
          {/* New Soft Atelier Flashcard */}
          <div
            role="button"
            tabIndex={0}
            className={`atelier-card ${isFlipped ? 'is-flipped' : ''}`}
            onClick={() => setIsFlipped((prev) => !prev)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onKeyDown={(e) => {
              if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                setIsFlipped((prev) => !prev);
              }
            }}
            aria-pressed={isFlipped}
            aria-label={isFlipped ? 'Lật về mặt tiếng Hàn' : 'Lật xem nghĩa tiếng Việt'}
          >
            <div className="atelier-card-progress" aria-hidden="true">
              <div className="atelier-card-progress-fill" style={{ width: `${cardProgressPct}%` }} />
            </div>

            <div className="atelier-card-meta">
              <div className="atelier-meta-left">
                <span className="atelier-tag">TOPIK {current.level}</span>
                <span className="atelier-topic">{current.topic}</span>
              </div>
              <div className="atelier-meta-right">
                {isLearned && <span className="atelier-done-dot" title="Đã học" />}
                <span className="atelier-counter">
                  {safeIndex + 1} / {filteredItems.length}
                </span>
              </div>
            </div>

            <div className="atelier-card-body">
              {!isFlipped ? (
                <div className="atelier-word kr-text">{current.korean}</div>
              ) : (
                <div className="atelier-answer">
                  <div className="atelier-meaning">{current.meaning}</div>
                  {current.example && (
                    <div className="atelier-example">
                      <HighlightedExample
                        sentence={current.example}
                        focusWord={current.korean}
                        meaning={current.exampleMeaning}
                        sentenceFontSize="1.1rem"
                        meaningFontSize="0.88rem"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="atelier-card-hint">
              <RotateCw size={13} aria-hidden="true" />
              <span>{isFlipped ? 'Chạm để xem tiếng Hàn' : 'Chạm để lật nghĩa'}</span>
            </div>
          </div>

          {/* Floating Circular Playback & Navigation Dock */}
          <div className="vocab-dock" role="group" aria-label="Điều khiển thẻ">
            <button
              type="button"
              className="dock-circle"
              onClick={() => handleStep(-1)}
              aria-label="Thẻ trước"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="dock-play"
              onClick={() => speakKorean(spokenText)}
              aria-label={`Nghe phát âm ${spokenText}`}
            >
              <Volume2 size={21} aria-hidden="true" />
              <span>Nghe</span>
            </button>

            <button
              type="button"
              className="dock-slow"
              onClick={() => speakKorean(spokenText, { rate: 0.6 })}
              aria-label={`Nghe chậm ${spokenText}`}
              title="Nghe chậm 0.6x"
            >
              0.6x
            </button>

            <button
              type="button"
              className="dock-slow"
              onClick={() => setIsAutoPlay((p) => !p)}
              aria-pressed={isAutoPlay}
              aria-label={isAutoPlay ? 'Dừng tự động phát' : 'Tự động phát cả chủ đề'}
              title={isAutoPlay ? 'Dừng nghe rảnh tay' : 'Nghe rảnh tay'}
            >
              {isAutoPlay ? <Square size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="dock-circle"
              onClick={() => handleStep(1)}
              aria-label="Thẻ sau"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>

          {/* Secondary Quick Actions Pill Bar */}
          <div className="vocab-quick-actions">
            <button
              type="button"
              className={`quick-pill ${isLearned ? 'is-done' : ''}`}
              onClick={() => onToggleLearned(current.id)}
              aria-pressed={isLearned}
            >
              {isLearned ? (
                <CheckCircle2 size={16} aria-hidden="true" />
              ) : (
                <PlusCircle size={16} aria-hidden="true" />
              )}
              <span>{isLearned ? 'Đã thuộc' : 'Lưu kho ôn'}</span>
            </button>

            <button
              type="button"
              className="quick-pill"
              onClick={() => onGoToWrite(current.korean)}
            >
              <PenLine size={16} aria-hidden="true" />
              <span>Tập viết</span>
            </button>

            {onLookupWord && (
              <button
                type="button"
                className="quick-pill"
                onClick={() => onLookupWord(current.korean)}
                aria-label={`Tra ${current.korean} trong Từ điển`}
              >
                <Search size={15} aria-hidden="true" />
                <span>Tra từ</span>
              </button>
            )}

            <button
              type="button"
              className="quick-pill"
              onClick={handleToggleVoice}
              aria-label="Đổi giọng đọc Nam hoặc Nữ"
              title="Đổi giọng đọc tiếng Hàn"
            >
              <Volume2 size={15} aria-hidden="true" />
              <span>Giọng: {voiceGender === 'male' ? 'Nam' : 'Nữ'}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default VocabView;
