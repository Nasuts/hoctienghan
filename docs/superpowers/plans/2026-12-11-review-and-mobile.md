# Review Upgrade & Mobile UI Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the Review system with 4 interactive question types, progressive hints, lapse-aware SRS with 65/35 mixing, visual/audio/Sino-Korean anchors, personal notes, a 3-minute quick mode, and an end-of-session paper-writing step, while fixing all mobile (390×844) layout, clipping, and above-the-fold issues across all 5 tabs.

**Architecture:** Pure session/SRS logic lives in `src/utils/reviewSession.ts` and `src/utils/hangulComposer.ts` with unit tests; Sino-Korean morpheme data lives in `src/data/wordParts.ts`; interactive question UIs, anchors, and paper-writing/print live under `src/components/review/`; `ReviewDeckView.tsx` orchestrates sessions; `src/styles/global.css` and the 5 tab views receive targeted mobile-first responsive fixes.

**Tech Stack:** React 18, TypeScript, Vite, CSS custom properties, `lucide-react`, Vitest + `@testing-library/react`.

**Spec:** [2026-12-11-review-and-mobile-design.md](file:///d:/Work/hoctienghan/docs/superpowers/specs/2026-12-11-review-and-mobile-design.md)

## Global Constraints
- Static browser app only (`localStorage` + JSON export/import); no backend, no auth, no external SRS libraries (`ts-fsrs`).
- Backward-compatible with existing `hangul_studio_progress_v1` data and JSON backups (`notes` and `lapses` are optional on parse, defaulting cleanly).
- No handwriting canvas or speech recognition inside Review sessions (handwriting stays in `WriteView`, speaking stays in `SpeakingView`).
- Standard session: 12 cards (~65% due/review, ~35% new), optional topic filter; Quick mode: 180-second (`03:00`) timer, `listen-choice` + `meaning-choice` only, no paper step.
- Mobile target: `390×844` viewport with zero horizontal overflow (`scrollWidth <= 390`), touch targets `>= 44px`, no sticky header top-gap bleed.

## Review Focus
- Corrupted or legacy `localStorage`/JSON backup missing `notes` or `lapses` must load without throwing and preserve existing `srsSchedule` entries.
- Cloze question generation must fall back to `listen-choice` or `meaning-choice` when `VocabItem.example` does not contain exact `vocab.korean` (e.g., conjugated verbs).
- Decks smaller than 4 cards must still generate valid multiple-choice options (no infinite loop or empty options) by pulling distractors from `VOCAB_ITEMS`/`HANGUL_CHARS`.
- `jamo-build` must handle words containing spaces or non-Hangul characters gracefully (only eligible for 1–3 pure Hangul syllable `vocab` words; others fall back).
- Wrong answer in an interactive session re-queues the card at most once in the current session, and its SRS outcome remains `'wrong'` (`stage = 0`, `lapses + 1`, `nextReviewAt = now`) even if answered right on the in-session retry.

---

### Task 1: Store, Types, Personal Notes & Lapse-Aware SRS

**Files:**
- Modify: `src/types/learning.ts`
- Modify: `src/store/useLearningStore.ts`
- Modify: `src/App.tsx`
- Modify: `src/store/__tests__/learningStore.test.ts`

**Interfaces:**
- Produces in `src/types/learning.ts`:
  - `SrsEntry`: `{ stage: number; nextReviewAt: number; lapses?: number }`
  - `ReviewOutcome`: `'clean' | 'assisted' | 'wrong'`
  - `WordPart`: `{ text: string; hanja?: string; gloss: string }`
- Produces in `src/store/useLearningStore.ts`:
  - `LearningProgress`: adds `notes?: Record<string, string>` (default `{}`)
  - `useLearningStore()` returns `notes: Record<string, string>`, `recordReviewOutcome: (id: string, outcome: ReviewOutcome, now?: number) => void`, `setCardNote: (id: string, note: string) => void`

- [ ] **Step 1: Write failing tests in `src/store/__tests__/learningStore.test.ts`**
  - Update existing `loadProgress()` default expectations to include `notes: {}`.
  - Add `it('recordReviewOutcome advances stage and resets lapses on clean, resets stage and increments lapses on assisted/wrong')`:
    - Call `recordReviewOutcome('vocab-ne', 'clean', 1_000_000)` -> `stage: 0`, `lapses: 0`, `nextReviewAt: 1_000_000 + 86_400_000`, `'vocab-ne'` in `masteredReviewIds`.
    - Call `recordReviewOutcome('vocab-ne', 'clean', 2_000_000)` -> `stage: 1`, `lapses: 0`, `nextReviewAt: 2_000_000 + 3 * 86_400_000`.
    - Call `recordReviewOutcome('vocab-ne', 'assisted', 3_000_000)` -> `stage: 0`, `lapses: 1`, `nextReviewAt: 3_000_000`, `'vocab-ne'` removed from `masteredReviewIds`.
    - Call `recordReviewOutcome('vocab-ne', 'wrong', 4_000_000)` -> `stage: 0`, `lapses: 2`, `nextReviewAt: 4_000_000`.
  - Add `it('setCardNote saves, trims, deletes empty notes, and persists in export/import')`.

- [ ] **Step 2: Run tests to verify they fail**
  - Run: `npm test -- src/store/__tests__/learningStore.test.ts`
  - Expected: FAIL (`recordReviewOutcome` / `setCardNote` not defined).

- [ ] **Step 3: Implement types & store updates**
  - Update `src/types/learning.ts` with `lapses?: number`, `ReviewOutcome`, `WordPart`, and `ReviewCard.topic?: string` / `example?: string` / `exampleMeaning?: string` / `viReading?: string` (populated in `buildReviewDeck` from `VOCAB_BY_ID` / `HANGUL_BY_ID` so review components have all fields without re-querying data files).
  - Update `src/store/useLearningStore.ts`:
    - Add `sanitizeNotes(values: unknown): Record<string, string>` and `lapses` sanitization in `sanitizeSrsSchedule`.
    - Include `notes: {}` in `DEFAULT_PROGRESS`, `parseProgressJson`, `saveProgress`.
    - Implement `recordReviewOutcome(id, outcome, now = Date.now())` and `setCardNote(id, note)`. Keep `markReviewMastered` for backward compatibility if any test calls it.
    - Pass `notes`, `onSetCardNote`, `onRecordOutcome` in `App.tsx` to `ReviewDeckView` (can stub props if `ReviewDeckView` isn't updated yet, or add optional props).

- [ ] **Step 4: Run tests to verify they pass**
  - Run: `npm test -- src/store/__tests__/learningStore.test.ts`
  - Expected: PASS

- [ ] **Step 5: Commit**
  - `git add src/types/learning.ts src/store/useLearningStore.ts src/store/__tests__/learningStore.test.ts src/App.tsx`
  - `git commit -m "feat(srs): add personal notes and lapse-aware review outcome tracking"`

---

### Task 2: Hangul Decomposition & Review Session Engine

**Files:**
- Modify: `src/utils/hangulComposer.ts`
- Create: `src/utils/reviewSession.ts`
- Create: `src/utils/__tests__/reviewSession.test.ts`

**Interfaces:**
- Consumes: `ReviewCard`, `SrsEntry` (`src/types/learning.ts`), `composeHangul` (`src/utils/hangulComposer.ts`), `HANGUL_CHARS` (`src/data/hangul.ts`), `VOCAB_ITEMS` (`src/data/vocab.ts`)
- Produces in `src/utils/hangulComposer.ts`:
  - `decomposeHangul(char: string): { initialIdx: number; medialIdx: number; finalIdx: number } | null`
  - `isPureHangulSyllables(text: string): boolean`
- Produces in `src/utils/reviewSession.ts`:
  - `QuestionKind = 'listen-choice' | 'jamo-build' | 'cloze' | 'meaning-choice'`
  - `ReviewQuestion = { card: ReviewCard; kind: QuestionKind; options?: { label: string; value: string }[]; clozeSentence?: string; clozeMeaning?: string; jamoTiles?: { id: string; jamo: string; role: 'initial' | 'medial' | 'final' }[] }`
  - `selectSessionCards(deck: ReviewCard[], srsSchedule: Record<string, SrsEntry>, opts: { mode: 'standard' | 'quick'; topic?: string; now?: number }): ReviewCard[]`
  - `buildReviewQuestion(card: ReviewCard, deck: ReviewCard[], kind: QuestionKind): ReviewQuestion`
  - `assignSessionQuestions(cards: ReviewCard[], deck: ReviewCard[], mode: 'standard' | 'quick'): ReviewQuestion[]`

- [ ] **Step 1: Write failing tests in `src/utils/__tests__/reviewSession.test.ts`**
  - Test `decomposeHangul('가')` -> `{ initialIdx: 0, medialIdx: 0, finalIdx: 0 }`, `decomposeHangul('한')` -> `{ initialIdx: 18, medialIdx: 0, finalIdx: 4 }`, `decomposeHangul('a')` -> `null`, `decomposeHangul('ㄱ')` -> `null`.
  - Test `selectSessionCards` 65/35 mix: given 15 due cards (with varying `lapses`) and 15 new cards in standard mode, returns 12 cards with 8 due (highest `lapses` / oldest `nextReviewAt` prioritized) and 4 new.
  - Test `selectSessionCards` topic filter: filters to matching `card.topic` (or `'Tự thêm'`/`'Chữ cái'`).
  - Test `selectSessionCards` quick mode: returns all eligible cards sorted due-first → new → future.
  - Test `buildReviewQuestion`:
    - `'cloze'` on a card whose `example` contains `targetKorean` masks `targetKorean` with `____` and provides 4 distinct `options` containing `targetKorean`.
    - `assignSessionQuestions` falls back from `'cloze'` when `example` does not contain `targetKorean` (e.g., conjugated verb).
    - `'jamo-build'` only assigned to `vocab` cards with 1–3 pure Hangul syllables; `hangul` cards only get `'listen-choice'` or `'meaning-choice'`.
    - Small deck (< 4 cards) still produces 4 distinct `options` by pulling distractors from `VOCAB_ITEMS`/`HANGUL_CHARS`.
    - Quick mode only assigns `'listen-choice'` or `'meaning-choice'`.

- [ ] **Step 2: Run tests to verify they fail**
  - Run: `npm test -- src/utils/__tests__/reviewSession.test.ts`
  - Expected: FAIL (module not found).

- [ ] **Step 3: Implement `decomposeHangul` and `src/utils/reviewSession.ts`**
  - Add `decomposeHangul` and `isPureHangulSyllables` in `src/utils/hangulComposer.ts`.
  - Implement `selectSessionCards`, `buildReviewQuestion`, `assignSessionQuestions` in `src/utils/reviewSession.ts`.
  - For `jamo-build`: decompose each syllable of `card.targetKorean` into its initial, medial, and optional final Jamo using `INITIAL_CONSONANTS`, `MEDIAL_VOWELS`, `FINAL_CONSONANTS`, plus 3–4 distractor Jamo tiles, shuffled.

- [ ] **Step 4: Run tests to verify they pass**
  - Run: `npm test -- src/utils/__tests__/reviewSession.test.ts`
  - Expected: PASS

- [ ] **Step 5: Commit**
  - `git add src/utils/hangulComposer.ts src/utils/reviewSession.ts src/utils/__tests__/reviewSession.test.ts`
  - `git commit -m "feat(review): add hangul decomposition and SRS session/question engine"`

---

### Task 3: Sino-Korean & Compound Word Parts Dataset

**Files:**
- Create: `src/data/wordParts.ts`
- Create: `src/data/__tests__/wordParts.test.ts`

**Interfaces:**
- Consumes: `WordPart` (`src/types/learning.ts`), `VOCAB_ITEMS` (`src/data/vocab.ts`)
- Produces: `WORD_PARTS: Record<string, WordPart[]>` and `getWordParts(id: string): WordPart[] | undefined`

- [ ] **Step 1: Write failing test in `src/data/__tests__/wordParts.test.ts`**
  - Assert `Object.keys(WORD_PARTS).length >= 60`.
  - Assert every key in `WORD_PARTS` exists in `VOCAB_ITEMS`, every `parts` array has `length >= 2`, every `part.gloss.trim().length > 0`, and `parts.map(p => p.text).join('') === vocab.korean`.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `npm test -- src/data/__tests__/wordParts.test.ts`
  - Expected: FAIL (module not found).

- [ ] **Step 3: Create `src/data/wordParts.ts`**
  - Inspect `VOCAB_ITEMS` IDs and exact `korean` strings across `src/data/vocab.ts` (use node/rg or read relevant sections) and author accurate Sino-Korean / compound morpheme breakdowns for 65–90 common words (e.g., `한국어`, `학교`, `학생`, `선생님`, `도서관`, `병원`, `지하철`, `화장실`, `식당`, `음식`, `가족`, `부모님`, `친구`, `시간`, `오늘`, `내일`, `한국`, `베트남`, `전화`, `컴퓨터`, `회사`, `은행`, `우체국`, `공항`, `비행기`, `자동차`, `자전거`, `운동`, `공부`, `숙제`, `시험`, `문제`, `질문`, `대답`, `약속`, `준비`, `시작`, `경제`, `사회`, `문화`, `역사`, `환경`, `교육`, `건강`, `행복`, `기분`, `생각`, `마음`, `목소리`, `이름`, etc.).

- [ ] **Step 4: Run test to verify it passes**
  - Run: `npm test -- src/data/__tests__/wordParts.test.ts`
  - Expected: PASS

- [ ] **Step 5: Commit**
  - `git add src/data/wordParts.ts src/data/__tests__/wordParts.test.ts`
  - `git commit -m "feat(data): add Sino-Korean and compound word breakdowns"`

---

### Task 4: Interactive Question Components, Progressive Hints & Card Anchors

**Files:**
- Create: `src/components/review/HintLadder.tsx`
- Create: `src/components/review/ChoiceQuestion.tsx`
- Create: `src/components/review/JamoBuildQuestion.tsx`
- Create: `src/components/review/CardAnchors.tsx`

**Interfaces:**
- Consumes: `ReviewQuestion` (`src/utils/reviewSession.ts`), `ReviewCard` (`src/types/learning.ts`), `getWordParts` (`src/data/wordParts.ts`), `composeHangul` (`src/utils/hangulComposer.ts`), `speakKorean` (`src/utils/speech.ts`)
- Produces:
  - `HintLadder({ card, hintLevel, onRevealNextHint })`
  - `ChoiceQuestion({ question, hintLevel, answeredState, onSelectOption })`
  - `JamoBuildQuestion({ question, hintLevel, answeredState, onComplete })`
  - `CardAnchors({ card, note, onSaveNote, autoSpeak })`

- [ ] **Step 1: Implement `HintLadder.tsx` and `CardAnchors.tsx`**
  - `HintLadder`: 3-step progressive reveal button (`Gợi ý 1: Chữ đầu` -> `Gợi ý 2: Phiên âm & chủ đề` -> `Gợi ý 3: Lộ đáp án`).
  - `CardAnchors`: auto-speaks `card.targetKorean` on mount if `autoSpeak` is true; shows `Nghe` + `Nghe chậm (0.6x)` buttons, `getWordParts(card.id)` pills if available (`학 (學, học) + 교 (校, hiệu)`), and an inline editable input for `note` (`Mẹo nhớ của bạn...`) saving on blur/button click via `onSaveNote(card.id, value)`.

- [ ] **Step 2: Implement `ChoiceQuestion.tsx` and `JamoBuildQuestion.tsx`**
  - `ChoiceQuestion`:
    - `listen-choice`: auto-plays `speakKorean(card.targetKorean)` when card appears, displays large `Nghe lại` and `Nghe chậm` buttons + 4 option buttons (2×2 grid on mobile, >= 48px height).
    - `meaning-choice`: displays Vietnamese meaning + 4 Korean option buttons.
    - `cloze`: displays `clozeSentence` (with highlighted `____`) + `clozeMeaning` + 4 Korean option buttons.
  - `JamoBuildQuestion`:
    - Displays Vietnamese prompt + syllable slots showing built Hangul characters so far.
    - Below: clickable Jamo tile buttons (`jamoTiles`) that build syllable-by-syllable via `composeHangul` (initial -> medial -> optional final -> confirm syllable or auto-advance when next initial is tapped). Include `Xóa` and `Làm lại` buttons and `Kiểm tra` button.

- [ ] **Step 3: Verify TypeScript compiles cleanly**
  - Run: `npx tsc --noEmit`
  - Expected: Exit code 0

- [ ] **Step 4: Commit**
  - `git add src/components/review/`
  - `git commit -m "feat(review): add progressive hints, choice/jamo-build questions, and card anchors"`

---

### Task 5: Paper-Writing Step & Printable Worksheet

**Files:**
- Create: `src/components/review/PaperPracticeStep.tsx`
- Modify: `src/styles/global.css` (add `@media print` rules for `.print-worksheet` and `.no-print`)

**Interfaces:**
- Consumes: `ReviewCard` (`src/types/learning.ts`), `speakKorean` (`src/utils/speech.ts`)
- Produces: `PaperPracticeStep({ cards, onFinish })` where `onFinish(wrongIds: string[])` reports which cards the user marked as written wrong on paper.

- [ ] **Step 1: Implement `PaperPracticeStep.tsx`**
  - Screen 1 (blind recall): lists numbered `cards` with `promptVi` and a blank writing line cue (`________`) so user writes on physical paper. Buttons: `Hiện đáp án để tự chấm`, `In / Lưu PDF phiếu tập viết` (`window.print()`), and `Bỏ qua bước viết giấy`.
  - Screen 2 (self-check): reveals `targetKorean` + `Nghe` button per row with a toggle button `Viết sai (ôn lại sớm)` for each card, plus `Hoàn tất & Lưu kết quả` calling `onFinish(wrongIds)`.
  - Hidden `.print-worksheet` block (visible only in `@media print`): clean printable table with date, `promptVi`, 1 light trace cell (`targetKorean` in `#CBD5E1`), and 5 empty square grid boxes per word.

- [ ] **Step 2: Add `@media print` styles in `src/styles/global.css`**
  - Hide `.app-header`, `.no-print` in print mode; display `.print-worksheet` cleanly on A4/Letter.

- [ ] **Step 3: Verify TypeScript compiles**
  - Run: `npx tsc --noEmit`
  - Expected: Exit code 0

- [ ] **Step 4: Commit**
  - `git add src/components/review/PaperPracticeStep.tsx src/styles/global.css`
  - `git commit -m "feat(review): add end-of-session paper practice and printable worksheet"`

---

### Task 6: Rebuild `ReviewDeckView.tsx` & Wire `App.tsx`

**Files:**
- Modify: `src/components/ReviewDeckView.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `selectSessionCards`, `assignSessionQuestions` (`src/utils/reviewSession.ts`), `HintLadder`, `ChoiceQuestion`, `JamoBuildQuestion`, `CardAnchors`, `PaperPracticeStep`
- Produces: Complete `ReviewDeckView` with Overview (topic filter + `Ôn tập (12 từ)` + `Ôn nhanh 3 phút` + `Quản lý kho` + Backup), Interactive Session (timer in quick mode, re-queue once on wrong, `CardAnchors` on reveal, `PaperPracticeStep` after standard session), and Manage mode (with personal note editing).

- [ ] **Step 1: Update `ReviewDeckView.tsx` and `App.tsx`**
  - Wire `notes`, `recordReviewOutcome`, `setCardNote` from `useLearningStore` in `App.tsx` to `ReviewDeckView`.
  - Remove `WritingCanvas` and mic `SpeechRecognition` from `ReviewDeckView.tsx`.
  - Fix overview copy mismatch (no more "Bấm Bắt đầu..." or "viết và đọc đúng").
  - Implement session state machine:
    - Track `requeuedIds: Set<string>` and `firstAttemptOutcome: Record<string, ReviewOutcome>`.
    - When user answers wrong on first attempt: record `'wrong'` in `firstAttemptOutcome` and append a fresh question for that card to the end of `questions` once.
    - When card is revealed/answered, show `CardAnchors` + `Từ tiếp theo` button.
    - In Quick mode, run a `180` second `setInterval` countdown; when `0`, jump to summary screen.
    - After standard session's last card, transition to `PaperPracticeStep`; its `onFinish(wrongIds)` calls `onRecordOutcome(id, 'wrong')` for marked cards and moves to summary.

- [ ] **Step 2: Build & run all unit tests**
  - Run: `npm run build && npm test`
  - Expected: Both pass with 0 errors.

- [ ] **Step 3: Commit**
  - `git add src/components/ReviewDeckView.tsx src/App.tsx`
  - `git commit -m "feat(review): rebuild ReviewDeckView with multi-mode session, SRS, and paper practice"`

---

### Task 7: Mobile UI Overhaul (390×844) Across Header & All 5 Tabs

**Files:**
- Modify: `src/styles/global.css`
- Modify: `src/App.tsx`
- Modify: `src/components/AlphabetView.tsx`
- Modify: `src/components/WriteView.tsx`
- Modify: `src/components/BuilderView.tsx`
- Modify: `src/components/VocabView.tsx`
- Modify: `src/components/GrammarView.tsx`
- Modify: `src/components/SpeakingView.tsx`

- [ ] **Step 1: Fix sticky header bleed & compact mobile header (`global.css`, `App.tsx`)**
  - On mobile (`< 768px`): `.app-header` uses `top: 0`, `border-radius: 0 0 var(--radius-md) var(--radius-md)`, `padding: 8px 10px`, `gap: 8px`. Remove top padding on `.app-shell` (`padding: 0 10px 28px` on mobile) so nothing leaks above the sticky header.
  - Keep `.app-brand` `white-space: nowrap` and compact `TOPIK` + `Đã học` badges on the same row.
  - Add subtle right-edge fade cue on `.chip-strip` on mobile and slightly tighter `.btn-pill` padding (`6px 12px`, `font-size: 0.82rem`).

- [ ] **Step 2: Fix `AlphabetView.tsx` & `WriteView.tsx` & `BuilderView.tsx`**
  - `AlphabetView.tsx`: add `flexWrap: 'wrap'` to the audio buttons container (line 190) so `Nghe chậm` wraps cleanly instead of overflowing 390px; tighten detail card mobile padding.
  - `WriteView.tsx`: remove `max-height: 220px` nested scroll clipping on `.picker-scroll` on mobile (or use natural flow / `max-height: none` on `< 768px`), and compact the top bar of the writing card.
  - `BuilderView.tsx`: add a `.mobile-sticky-preview` class to the syllable preview card so on `< 768px` it stays compact and visible (`position: sticky; top: 108px; z-index: 20`) while scrolling through Vowel/Patchim grids; make `Không patchim` span full row cleanly (`grid-column: 1 / -1` in a 5-col grid) so Jamo rows stay aligned.

- [ ] **Step 3: Fix `VocabView.tsx`, `GrammarView.tsx`, `SpeakingView.tsx`**
  - `VocabView.tsx`: keep the 3 sub-tabs (`Từ vựng`, `Ngữ pháp`, `Luyện nói`) on 1 horizontal row (`chip-strip`); merge the redundant `Đề tài hôm nay` card and topic `chip-strip` into a single compact topic bar + `Thêm cả chủ đề` button so the flashcard and all action buttons (`Trước`, `Sau`, `Nghe`, `Đã học`) fit above the fold on 390×844.
  - `GrammarView.tsx`: make grammar cards collapsible accordions (only `expandedId` shows full usage & examples; default first card expanded) so 25 cards don't create an endless wall.
  - `SpeakingView.tsx`: keep `Trước`, `Ngẫu nhiên`, `Sau` on one balanced row on mobile.

- [ ] **Step 4: Run `npm run build` and `npm test`, then visually verify on `390×844` via browser subagent**
  - Run: `npm run build` and `npm test`
  - Verify all 5 tabs + new Review session at `390×844` in headless Chrome (`scrollWidth <= 390`, no clipped buttons, no sticky bleed, flashcard buttons above the fold).

- [ ] **Step 5: Commit**
  - `git add src/styles/global.css src/App.tsx src/components/`
  - `git commit -m "fix(mobile): overhaul 390px layout, sticky header, and above-the-fold density"`
