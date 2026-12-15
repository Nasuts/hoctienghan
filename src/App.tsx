import { Suspense, lazy, useState } from 'react';
import {
  Blocks,
  BookMarked,
  BookOpen,
  FileCheck2,
  GraduationCap,
  Mic,
  PenLine,
  RotateCcw,
  Search,
} from 'lucide-react';
import { ModernSelect } from './components/ModernSelect';
import { HANGUL_CHARS } from './data/hangul';
import { VOCAB_ITEMS } from './data/vocab';
import { useLearningStore } from './store/useLearningStore';
import type { LearnSubTab, TabId, TopikLevel } from './types/learning';

const AlphabetView = lazy(() => import('./components/AlphabetView').then((m) => ({ default: m.AlphabetView })));
const BuilderView = lazy(() => import('./components/BuilderView').then((m) => ({ default: m.BuilderView })));
const DictionaryView = lazy(() => import('./components/DictionaryView').then((m) => ({ default: m.DictionaryView })));
const GrammarView = lazy(() => import('./components/GrammarView').then((m) => ({ default: m.GrammarView })));
const ReviewDeckView = lazy(() => import('./components/ReviewDeckView').then((m) => ({ default: m.ReviewDeckView })));
const SpeakingView = lazy(() => import('./components/SpeakingView').then((m) => ({ default: m.SpeakingView })));
const TopikMockExamView = lazy(() => import('./components/TopikMockExamView').then((m) => ({ default: m.TopikMockExamView })));
const VocabView = lazy(() => import('./components/VocabView').then((m) => ({ default: m.VocabView })));
const WriteView = lazy(() => import('./components/WriteView').then((m) => ({ default: m.WriteView })));

const TOTAL_LEARNING_ITEMS = HANGUL_CHARS.length + VOCAB_ITEMS.length;

const NAV_TABS: { id: TabId; label: string; shortLabel: string; Icon: typeof BookOpen }[] = [
  { id: 'learn', label: 'Học tập', shortLabel: 'Học tập', Icon: GraduationCap },
  { id: 'dictionary', label: 'Từ điển', shortLabel: 'Từ điển', Icon: Search },
  { id: 'topik', label: 'Thi TOPIK', shortLabel: 'Thi TOPIK', Icon: FileCheck2 },
  { id: 'review', label: 'Ôn tập', shortLabel: 'Ôn tập', Icon: RotateCcw },
];

const LEARN_SUBTABS: { id: LearnSubTab; label: string; Icon: typeof BookOpen }[] = [
  { id: 'vocab', label: 'Từ vựng', Icon: GraduationCap },
  { id: 'grammar', label: 'Ngữ pháp', Icon: BookMarked },
  { id: 'speaking', label: 'Luyện nói', Icon: Mic },
  { id: 'alphabet', label: 'Chữ cái', Icon: BookOpen },
  { id: 'write', label: 'Tập viết', Icon: PenLine },
  { id: 'builder', label: 'Ghép vần', Icon: Blocks },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('learn');
  const [learnSubTab, setLearnSubTab] = useState<LearnSubTab>('vocab');
  const [writeTarget, setWriteTarget] = useState<string | undefined>(undefined);
  const [dictInitialQuery, setDictInitialQuery] = useState<string | undefined>(undefined);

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
    removeBatchFromDeck,
    markReviewMastered,
    recordReviewOutcome,
    setCardNote,
    setTargetTopik,
    exportProgressJson,
    importProgressJson,
  } = useLearningStore();

  const handleGoToWrite = (text: string) => {
    setWriteTarget(text);
    setActiveTab('learn');
    setLearnSubTab('write');
  };

  const handleLookupWord = (word: string) => {
    setDictInitialQuery(word);
    setActiveTab('dictionary');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-top">
          <div className="app-brand">
            <img
              src="./icon.svg?v=6"
              alt=""
              width={34}
              height={34}
              aria-hidden="true"
              style={{
                borderRadius: 'var(--radius-sm)',
                boxShadow: '0 3px 10px rgba(79, 70, 229, 0.28)',
                flexShrink: 0,
              }}
            />
            <span>Hangul Studio</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'nowrap' }}>
            <ModernSelect
              id="target-topik-select"
              ariaLabel="Chọn mục tiêu TOPIK"
              variant="pill"
              align="right"
              value={String(targetTopik)}
              onChange={(val) => setTargetTopik(Number(val) as TopikLevel)}
              options={[1, 2, 3, 4, 5, 6].map((lvl) => ({
                value: String(lvl),
                label: `TOPIK ${lvl}`,
                badge: `T${lvl}`,
              }))}
            />

            <span
              className="badge badge-primary"
              aria-label="Tiến độ học tập"
              style={{ whiteSpace: 'nowrap', fontSize: '0.76rem', padding: '5px 9px' }}
            >
              <span className="nav-label-full">Đã học </span>
              {learnedIds.length}/{TOTAL_LEARNING_ITEMS}
            </span>
          </div>
        </div>
      </header>

      <main>
        <Suspense fallback={<div className="card" style={{ textAlign: 'center', padding: 24 }}>Đang tải...</div>}>
          {activeTab === 'learn' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="learn-subnav-grid" role="tablist" aria-label="Phân mục học tập">
              {LEARN_SUBTABS.map(({ id, label, Icon }) => {
                const active = learnSubTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`learn-subnav-btn ${active ? 'is-active' : ''}`}
                    onClick={() => setLearnSubTab(id)}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {learnSubTab === 'vocab' && (
              <VocabView
                targetTopik={targetTopik}
                learnedIds={learnedIds}
                onToggleLearned={toggleLearned}
                onAddBatchLearned={addBatchLearned}
                onGoToWrite={handleGoToWrite}
                onLookupWord={handleLookupWord}
              />
            )}

            {learnSubTab === 'grammar' && <GrammarView targetTopik={targetTopik} />}

            {learnSubTab === 'speaking' && <SpeakingView targetTopik={targetTopik} />}

            {learnSubTab === 'alphabet' && (
              <AlphabetView
                learnedIds={learnedIds}
                onToggleLearned={toggleLearned}
                onGoToWrite={handleGoToWrite}
              />
            )}

            {learnSubTab === 'write' && (
              <WriteView
                initialTarget={writeTarget}
                onGoToAlphabet={() => setLearnSubTab('alphabet')}
              />
            )}

            {learnSubTab === 'builder' && <BuilderView onGoToWrite={handleGoToWrite} />}
          </div>
        )}

        {activeTab === 'dictionary' && (
          <DictionaryView
            initialQuery={dictInitialQuery}
            onAddCustomWord={addCustomWord}
            onGoToWrite={handleGoToWrite}
          />
        )}

        {activeTab === 'topik' && (
          <TopikMockExamView targetTopik={targetTopik} onAddCustomWord={addCustomWord} />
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
            onRemoveBatchFromDeck={removeBatchFromDeck}
            onExportBackup={exportProgressJson}
            onImportBackup={importProgressJson}
            onGoToLearn={() => {
              setActiveTab('learn');
              setLearnSubTab('alphabet');
            }}
          />
        )}
        </Suspense>
      </main>

      <nav className="app-nav no-print" aria-label="Điều hướng chính">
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
                <span className="nav-tab-badge">{reviewDeck.length}</span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
