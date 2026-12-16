import { Suspense, lazy, useEffect, useState } from 'react';
import {
  Blocks,
  BookMarked,
  BookOpen,
  FileCheck2,
  GraduationCap,
  Mic,
  Moon,
  PenLine,
  Play,
  RotateCcw,
  Search,
  Sun,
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
  const [dictPopupQuery, setDictPopupQuery] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('hangul-studio-theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('hangul-studio-theme', theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [theme]);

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
    setDictPopupQuery(word);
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

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
              title={theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối'}
            >
              {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <main>
        <Suspense fallback={<div className="card" style={{ textAlign: 'center', padding: 24 }}>Đang tải...</div>}>
          {activeTab === 'learn' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <section className="learn-hero-card" aria-label="Tổng quan học tập">
              <div className="learn-hero-top">
                <span className="learn-hero-pill">Mục tiêu TOPIK {targetTopik}</span>
                <span style={{ fontSize: '0.78rem', fontWeight: 600, opacity: 0.92 }}>
                  Đã học {learnedIds.length}/{TOTAL_LEARNING_ITEMS} mục (
                  {Math.round((learnedIds.length / TOTAL_LEARNING_ITEMS) * 100)}%)
                </span>
              </div>
              <div className="learn-hero-track" aria-hidden="true">
                <div
                  className="learn-hero-fill"
                  style={{
                    width: `${Math.min(100, Math.round((learnedIds.length / TOTAL_LEARNING_ITEMS) * 100))}%`,
                  }}
                />
              </div>
              <div className="learn-hero-actions">
                <button
                  type="button"
                  className="learn-hero-cta primary"
                  onClick={() => setActiveTab('review')}
                >
                  <Play size={14} fill="currentColor" aria-hidden="true" />
                  <span>Ôn tập ({reviewDeck.length})</span>
                </button>
                <button
                  type="button"
                  className="learn-hero-cta secondary"
                  onClick={() => setActiveTab('topik')}
                >
                  <FileCheck2 size={14} aria-hidden="true" />
                  <span>Thi thử TOPIK</span>
                </button>
              </div>
            </section>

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
            onAddCustomWord={addCustomWord}
            onGoToWrite={handleGoToWrite}
          />
        )}

        {dictPopupQuery !== null && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Tra từ điển"
            onClick={() => setDictPopupQuery(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1000,
              background: 'rgba(15, 23, 42, 0.6)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: 'min(700px, 100%)',
                maxHeight: '84vh',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 20,
                background: 'var(--color-surface)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.65)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 20px',
                  borderBottom: '1px solid var(--color-border)',
                  background: 'var(--color-surface-subtle)',
                }}
              >
                <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-text)', letterSpacing: '-0.01em' }}>
                  Tra từ điển
                </span>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setDictPopupQuery(null)}
                  aria-label="Đóng"
                  style={{
                    minHeight: 34,
                    width: 34,
                    padding: 0,
                    borderRadius: '999px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.95rem',
                  }}
                >
                  ✕
                </button>
              </div>
              <div
                style={{
                  padding: '18px 20px',
                  overflowY: 'auto',
                  scrollbarWidth: 'thin',
                  scrollbarColor: 'rgba(148, 163, 184, 0.35) transparent',
                }}
              >
                <DictionaryView
                  initialQuery={dictPopupQuery}
                  onAddCustomWord={addCustomWord}
                  onGoToWrite={(text) => {
                    setDictPopupQuery(null);
                    handleGoToWrite(text);
                  }}
                />
              </div>
            </div>
          </div>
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
