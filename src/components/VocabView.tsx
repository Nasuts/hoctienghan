import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  PenLine,
  PlusCircle,
  RotateCw,
  Volume2,
} from 'lucide-react';
import { VOCAB_ITEMS, VOCAB_TOPICS } from '../data/vocab';
import { speakKorean } from '../utils/speech';

export interface VocabViewProps {
  learnedIds: string[];
  onToggleLearned: (id: string) => void;
  onGoToWrite: (text: string) => void;
}

export function VocabView({
  learnedIds,
  onToggleLearned,
  onGoToWrite,
}: VocabViewProps) {
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const filteredItems = useMemo(() => {
    if (topicFilter === 'all') return VOCAB_ITEMS;
    return VOCAB_ITEMS.filter((item) => item.topic === topicFilter);
  }, [topicFilter]);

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
    <section aria-label="Từ vựng Flashcard" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} role="group" aria-label="Lọc chủ đề từ vựng">
        <button
          type="button"
          className={`btn btn-pill ${topicFilter === 'all' ? 'is-active' : ''}`}
          aria-pressed={topicFilter === 'all'}
          onClick={() => handleSelectTopic('all')}
        >
          Tất cả ({VOCAB_ITEMS.length})
        </button>
        {VOCAB_TOPICS.map((topic) => (
          <button
            key={topic}
            type="button"
            className={`btn btn-pill ${topicFilter === topic ? 'is-active' : ''}`}
            aria-pressed={topicFilter === topic}
            onClick={() => handleSelectTopic(topic)}
          >
            {topic}
          </button>
        ))}
      </div>

      {current && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 680, width: '100%', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span className="badge badge-primary">{current.topic}</span>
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
    </section>
  );
}

export default VocabView;
