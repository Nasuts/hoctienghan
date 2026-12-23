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

const NAV_TABS: { id: TabId; label: string; Icon: typeof BookOpen }[] = [
  { id: 'learn', label: 'Học tập', Icon: GraduationCap },
  { id: 'dictionary', label: 'Từ điển', Icon: Search },
  { id: 'topik', label: 'Thi TOPIK', Icon: FileCheck2 },
  { id: 'review', label: 'Ôn tập', Icon: RotateCcw },
];

const LEARN_SUBTABS: { id: LearnSubTab; label: string; Icon: typeof BookOpen }[] = [
  { id: 'vocab', label: 'Từ vựng', Icon: GraduationCap },
  { id: 'grammar', label: 'Ngữ pháp', Icon: BookMarked },
  { id: 'speaking', label: 'Luyện nói', Icon: Mic },
  { id: 'alphabet', label: 'Chữ cái', Icon: BookOpen },
  { id: 'write', label: 'Tập viết', Icon: PenLine },
  { id: 'builder', label: 'Ghép vần', Icon: Blocks },
];

const TAB_TITLES: Record<TabId, { title: string; subtitle: string }> = {
  learn: { title: 'Hôm nay học gì?', subtitle: 'Chọn kỹ năng và học theo nhịp của bạn' },
  dictionary: { title: 'Từ điển', subtitle: 'Tra nhanh từ vựng, nghĩa và cách viết' },
  topik: { title: 'Thi thử TOPIK', subtitle: 'Làm đề mô phỏng theo mục tiêu' },
  review: { title: 'Ôn tập thẻ', subtitle: 'Củng cố từ vựng đến hạn lặp lại' },
};

const STREAK_STORAGE_KEY = 'hangul_studio_streak_v1';

function computeDailyStreak(): number {
  if (typeof window === 'undefined') return 1;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const raw = window.localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify({ last: today, count: 1 }));
      return 1;
    }
    const parsed = JSON.parse(raw) as { last?: string; count?: number };
    if (parsed.last === today) return Math.max(1, parsed.count ?? 1);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const next = parsed.last === yesterday ? Math.max(1, (parsed.count ?? 0) + 1) : 1;
    window.localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify({ last: today, count: next }));
    return next;
  } catch {
    return 1;
  }
}

export default function App() {
  const [streakDays] = useState<number>(() => computeDailyStreak());
  const [activeTab, setActiveTab] = useState<TabId>('learn');
  const [learnSubTab, setLearnSubTab] = useState<LearnSubTab>('vocab');
  const [writeTarget, setWriteTarget] = useState<string | undefined>(undefined);
  const [dictPopupQuery, setDictPopupQuery] = useState<string | null>(null);
  const [updateReady, setUpdateReady] = useState(false);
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
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#121417' : '#F7F5F2');
    }
    try {
      localStorage.setItem('hangul-studio-theme', theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [theme]);

  useEffect(() => {
    const onSwUpdate = () => setUpdateReady(true);
    window.addEventListener('hangul-sw-update', onSwUpdate);
    return () => window.removeEventListener('hangul-sw-update', onSwUpdate);
  }, []);

  useEffect(() => {
    if (dictPopupQuery === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDictPopupQuery(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [dictPopupQuery]);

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

  const progressPct =
    TOTAL_LEARNING_ITEMS > 0
      ? Math.min(100, Math.round((learnedIds.length / TOTAL_LEARNING_ITEMS) * 100))
      : 0;

  const handleGoToWrite = (text: string) => {
    setWriteTarget(text);
    setActiveTab('learn');
    setLearnSubTab('write');
  };

  const handleLookupWord = (word: string) => {
    setDictPopupQuery(word);
  };

  const currentHeading = TAB_TITLES[activeTab];

  return (
    <div className="workspace">
      {/* iPad / Desktop Left Navigation Rail */}
      <aside className="side-rail no-print" aria-label="Điều hướng chính">
        <div className="rail-brand">
          <img
            src="./icon.svg?v=6"
            alt=""
            width={36}
            height={36}
            aria-hidden="true"
            className="app-brand-icon"
          />
          <div>
            <div className="rail-brand-title">Hangul Studio</div>
            <div className="rail-brand-sub">TOPIK {targetTopik} · {progressPct}%</div>
          </div>
        </div>

        <nav className="rail-nav">
          {NAV_TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                className={`rail-nav-btn ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(id)}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{label}</span>
                {id === 'review' && <span className="rail-badge">{reviewDeck.length}</span>}
              </button>
            );
          })}
        </nav>

        <div className="rail-footer">
          <div className="rail-goal-box">
            <span className="rail-goal-label">Mục tiêu</span>
            <ModernSelect
              id="rail-topik-select"
              ariaLabel="Chọn mục tiêu TOPIK"
              variant="pill"
              align="left"
              value={String(targetTopik)}
              onChange={(val) => setTargetTopik(Number(val) as TopikLevel)}
              options={[1, 2, 3, 4, 5, 6].map((lvl) => ({
                value: String(lvl),
                label: `TOPIK ${lvl}`,
                badge: `T${lvl}`,
              }))}
            />
          </div>

          <button
            type="button"
            className="rail-theme-btn"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
          >
            {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            <span>{theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="workspace-main">
        {/* Mobile Minimal Top Bar */}
        <header className="mobile-topbar no-print">
          <div className="app-brand">
            <img
              src="./icon.svg?v=6"
              alt=""
              width={30}
              height={30}
              aria-hidden="true"
              className="app-brand-icon"
            />
            <span>Hangul Studio</span>
          </div>

          <div className="mobile-topbar-actions">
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
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
            >
              {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>
          </div>
        </header>

        <main className="main-canvas">
          {updateReady && (
            <div className="sw-update-banner no-print" role="status">
              <span>Đã có phiên bản mới</span>
              <button
                type="button"
                className="btn btn-primary"
                style={{ minHeight: 34, padding: '4px 12px', fontSize: '0.8rem' }}
                onClick={() => window.location.reload()}
              >
                Cập nhật
              </button>
            </div>
          )}
          <div className="page-intro">
            <h1 className="page-title">{currentHeading.title}</h1>
            <p className="page-subtitle">{currentHeading.subtitle}</p>
          </div>

          <Suspense fallback={<div className="card" style={{ textAlign: 'center', padding: 28 }}>Đang tải...</div>}>
            {activeTab === 'learn' && (
              <div className="learn-stack">
                {/* New Compact Bento Summary Strip */}
                <section className="bento-strip" aria-label="Tóm tắt tiến độ">
                  <div className="bento-stat-card">
                    <div
                      className="progress-ring"
                      style={{ '--pct': `${progressPct}%` } as React.CSSProperties}
                      aria-hidden="true"
                    >
                      <span>{progressPct}%</span>
                    </div>
                    <div className="bento-stat-copy">
                      <div className="bento-stat-value">
                        {learnedIds.length} <span className="bento-stat-total">/ {TOTAL_LEARNING_ITEMS}</span>
                      </div>
                      <div className="bento-stat-label">
                        TOPIK {targetTopik} · Chuỗi {streakDays} ngày
                      </div>
                    </div>
                  </div>

                  <div className="bento-actions-card">
                    <button
                      type="button"
                      className="bento-action-btn is-primary"
                      onClick={() => setActiveTab('review')}
                    >
                      <Play size={15} fill="currentColor" aria-hidden="true" />
                      <span>Ôn ngay ({reviewDeck.length})</span>
                    </button>
                    <button
                      type="button"
                      className="bento-action-btn is-soft"
                      onClick={() => setActiveTab('topik')}
                    >
                      <FileCheck2 size={15} aria-hidden="true" />
                      <span>Thi TOPIK</span>
                    </button>
                  </div>
                </section>

                {/* Swipeable Horizontal Skill Strip */}
                <div className="skill-strip" role="tablist" aria-label="Phân mục học tập">
                  {LEARN_SUBTABS.map(({ id, label, Icon }) => {
                    const active = learnSubTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`skill-chip ${active ? 'is-active' : ''}`}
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
      </div>

      {/* Dictionary Modal / Mobile Bottom Sheet */}
      {dictPopupQuery !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tra từ điển"
          className="dict-modal-backdrop"
          onClick={() => setDictPopupQuery(null)}
        >
          <div className="dict-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="dict-modal-header">
              <span className="dict-modal-title">Tra từ điển</span>
              <button
                type="button"
                className="btn dict-modal-close"
                onClick={() => setDictPopupQuery(null)}
                aria-label="Đóng"
              >
                ✕
              </button>
            </div>
            <div className="dict-modal-body">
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

      {/* Mobile Native-style Docked Bottom Tab Bar */}
      <nav className="mobile-tabbar no-print" aria-label="Điều hướng di động">
        {NAV_TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              className={`tabbar-btn ${active ? 'is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => setActiveTab(id)}
            >
              <span className="tabbar-icon-wrap">
                <Icon size={20} aria-hidden="true" />
                {id === 'review' && <span className="tabbar-badge">{reviewDeck.length}</span>}
              </span>
              <span className="tabbar-label">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
