import { useState } from 'react';
import {
  Blocks,
  BookOpen,
  GraduationCap,
  PenLine,
  RotateCcw,
} from 'lucide-react';
import { AlphabetView } from './components/AlphabetView';
import { BuilderView } from './components/BuilderView';
import { ReviewDeckView } from './components/ReviewDeckView';
import { VocabView } from './components/VocabView';
import { WriteView } from './components/WriteView';
import { HANGUL_CHARS } from './data/hangul';
import { VOCAB_ITEMS } from './data/vocab';
import { useLearningStore } from './store/useLearningStore';
import type { TabId } from './types/learning';

const TOTAL_LEARNING_ITEMS = HANGUL_CHARS.length + VOCAB_ITEMS.length;

const NAV_TABS: { id: TabId; label: string; Icon: typeof BookOpen }[] = [
  { id: 'alphabet', label: 'Bảng chữ cái', Icon: BookOpen },
  { id: 'write', label: 'Tập viết', Icon: PenLine },
  { id: 'builder', label: 'Ghép vần', Icon: Blocks },
  { id: 'vocab', label: 'Từ vựng', Icon: GraduationCap },
  { id: 'review', label: 'Ôn tập', Icon: RotateCcw },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('alphabet');
  const [writeTarget, setWriteTarget] = useState<string | undefined>(undefined);

  const {
    learnedIds,
    masteredReviewIds,
    reviewDeck,
    toggleLearned,
    addStarterPack,
    markReviewMastered,
  } = useLearningStore();

  const handleGoToWrite = (text: string) => {
    setWriteTarget(text);
    setActiveTab('write');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div className="app-brand">
            <span
              className="kr-text"
              aria-hidden="true"
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--color-primary)',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                fontWeight: 700,
              }}
            >
              한
            </span>
            <span>Hangul Studio</span>
          </div>

          <span className="badge badge-primary" aria-label="Tiến độ học tập">
            Đã học {learnedIds.length}/{TOTAL_LEARNING_ITEMS}
          </span>
        </div>

        <nav className="app-nav" aria-label="Điều hướng chính">
          {NAV_TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                className={`btn btn-pill ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(id)}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{label}</span>
                {id === 'review' && (
                  <span
                    className="badge"
                    style={{
                      padding: '2px 7px',
                      fontSize: '0.75rem',
                      background: active ? 'rgba(255, 255, 255, 0.22)' : 'var(--color-primary-soft)',
                      color: active ? '#FFFFFF' : 'var(--color-primary-dark)',
                    }}
                  >
                    {reviewDeck.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main>
        {activeTab === 'alphabet' && (
          <AlphabetView
            learnedIds={learnedIds}
            onToggleLearned={toggleLearned}
            onGoToWrite={handleGoToWrite}
          />
        )}

        {activeTab === 'write' && (
          <WriteView
            initialTarget={writeTarget}
            onGoToAlphabet={() => setActiveTab('alphabet')}
          />
        )}

        {activeTab === 'builder' && (
          <BuilderView onGoToWrite={handleGoToWrite} />
        )}

        {activeTab === 'vocab' && (
          <VocabView
            learnedIds={learnedIds}
            onToggleLearned={toggleLearned}
            onGoToWrite={handleGoToWrite}
          />
        )}

        {activeTab === 'review' && (
          <ReviewDeckView
            reviewDeck={reviewDeck}
            masteredReviewIds={masteredReviewIds}
            onMarkMastered={markReviewMastered}
            onAddStarterPack={addStarterPack}
            onGoToLearn={() => setActiveTab('alphabet')}
          />
        )}
      </main>
    </div>
  );
}
