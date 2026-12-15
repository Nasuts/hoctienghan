import { useState } from 'react';
import {
  Blocks,
  BookMarked,
  BookOpen,
  FileCheck2,
  GraduationCap,
  PenLine,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { AlphabetView } from './components/AlphabetView';
import { BuilderView } from './components/BuilderView';
import { DictionaryView } from './components/DictionaryView';
import { GrammarView } from './components/GrammarView';
import { ReviewDeckView } from './components/ReviewDeckView';
import { TopikMockExamView } from './components/TopikMockExamView';
import { VocabView } from './components/VocabView';
import { WriteView } from './components/WriteView';
import { HANGUL_CHARS } from './data/hangul';
import { VOCAB_ITEMS } from './data/vocab';
import { useLearningStore } from './store/useLearningStore';
import type { LearnSubTab, TabId, TopikLevel } from './types/learning';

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
  { id: 'alphabet', label: 'Chữ cái', Icon: BookOpen },
  { id: 'write', label: 'Tập viết', Icon: PenLine },
  { id: 'builder', label: 'Ghép vần', Icon: Blocks },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('learn');
  const [learnSubTab, setLearnSubTab] = useState<LearnSubTab>('vocab');
  const [goalPickerOpen, setGoalPickerOpen] = useState(false);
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
              src="./icon.svg"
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
            <button
              type="button"
              className="goal-chip-btn"
              onClick={() => setGoalPickerOpen((prev) => !prev)}
              aria-expanded={goalPickerOpen}
              aria-label="Chọn mục tiêu TOPIK"
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>TOPIK {targetTopik}</span>
              <span style={{ opacity: 0.7 }}>{goalPickerOpen ? '▴' : '▾'}</span>
            </button>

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

        {goalPickerOpen && (
          <div className="goal-picker-bar" role="group" aria-label="Chọn cấp độ mục tiêu TOPIK">
            {([1, 2, 3, 4, 5, 6] as TopikLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`goal-level-pill ${targetTopik === lvl ? 'is-active' : ''}`}
                onClick={() => {
                  setTargetTopik(lvl);
                  setGoalPickerOpen(false);
                }}
              >
                T{lvl}
              </button>
            ))}
          </div>
        )}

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
                  <span className="nav-tab-badge">{reviewDeck.length}</span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main>
        {activeTab === 'learn' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="chip-strip" role="tablist" aria-label="Phân mục học tập">
              {LEARN_SUBTABS.map(({ id, label, Icon }) => {
                const active = learnSubTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`btn btn-pill ${active ? 'is-active' : ''}`}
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

        {activeTab === 'topik' && <TopikMockExamView targetTopik={targetTopik} />}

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
      </main>
    </div>
  );
}
