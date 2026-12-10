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
import type { TabId, TopikLevel } from './types/learning';

const TOTAL_LEARNING_ITEMS = HANGUL_CHARS.length + VOCAB_ITEMS.length;

const NAV_TABS: { id: TabId; label: string; shortLabel: string; Icon: typeof BookOpen }[] = [
  { id: 'alphabet', label: 'Bảng chữ cái', shortLabel: 'Chữ cái', Icon: BookOpen },
  { id: 'write', label: 'Tập viết', shortLabel: 'Tập viết', Icon: PenLine },
  { id: 'builder', label: 'Ghép vần', shortLabel: 'Ghép vần', Icon: Blocks },
  { id: 'vocab', label: 'Từ & Ngữ pháp', shortLabel: 'Từ & NP', Icon: GraduationCap },
  { id: 'review', label: 'Ôn tập', shortLabel: 'Ôn tập', Icon: RotateCcw },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('alphabet');
  const [writeTarget, setWriteTarget] = useState<string | undefined>(undefined);

  const {
    learnedIds,
    masteredReviewIds,
    srsSchedule,
    notes,
    targetTopik,
    reviewDeck,
    toggleLearned,
    addStarterPack,
    addBatchLearned,
    addCustomWord,
    updateDeckItem,
    removeFromDeck,
    markReviewMastered,
    recordReviewOutcome,
    setCardNote,
    setTargetTopik,
    exportProgressJson,
    importProgressJson,
  } = useLearningStore();

  const handleGoToWrite = (text: string) => {
    setWriteTarget(text);
    setActiveTab('write');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-top">
          <div className="app-brand">
            <span
              className="kr-text"
              aria-hidden="true"
              style={{
                width: 34,
                height: 34,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--color-primary)',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.1rem',
                fontWeight: 700,
              }}
            >
              한
            </span>
            <span>Hangul Studio</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'nowrap' }}>
            <label
              htmlFor="target-topik-select"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 8px',
                borderRadius: 'var(--radius-pill)',
                background: 'var(--color-hint-soft)',
                color: 'var(--color-hint-text)',
                fontSize: '0.78rem',
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}
            >
              <span className="nav-label-full">Mục tiêu: Từ 0 →</span>
              <select
                id="target-topik-select"
                aria-label="Chọn mục tiêu TOPIK"
                value={targetTopik}
                onChange={(e) => setTargetTopik(Number(e.target.value) as TopikLevel)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  fontWeight: 800,
                  color: 'var(--color-hint-text)',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                {[1, 2, 3, 4, 5, 6].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    TOPIK {lvl}
                  </option>
                ))}
              </select>
            </label>

            <span className="badge badge-primary" aria-label="Tiến độ học tập" style={{ whiteSpace: 'nowrap', fontSize: '0.76rem', padding: '4px 8px' }}>
              <span className="nav-label-full">Đã học </span>
              {learnedIds.length}/{TOTAL_LEARNING_ITEMS}
            </span>
          </div>
        </div>

        <nav className="app-nav" aria-label="Điều hướng chính">
          {NAV_TABS.map(({ id, label, shortLabel, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                className={`nav-tab-btn ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(id)}
              >
                <Icon size={18} aria-hidden="true" />
                <span className="nav-label-full">{label}</span>
                <span className="nav-label-short">{shortLabel}</span>
                {id === 'review' && (
                  <span className="nav-tab-badge">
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
            targetTopik={targetTopik}
            learnedIds={learnedIds}
            onToggleLearned={toggleLearned}
            onAddBatchLearned={addBatchLearned}
            onGoToWrite={handleGoToWrite}
          />
        )}

        {activeTab === 'review' && (
          <ReviewDeckView
            reviewDeck={reviewDeck}
            masteredReviewIds={masteredReviewIds}
            srsSchedule={srsSchedule}
            notes={notes}
            onMarkMastered={markReviewMastered}
            onRecordOutcome={recordReviewOutcome}
            onSetCardNote={setCardNote}
            onAddStarterPack={addStarterPack}
            onAddCustomWord={addCustomWord}
            onUpdateDeckItem={updateDeckItem}
            onRemoveFromDeck={removeFromDeck}
            onExportBackup={exportProgressJson}
            onImportBackup={importProgressJson}
            onGoToLearn={() => setActiveTab('alphabet')}
          />
        )}
      </main>
    </div>
  );
}
