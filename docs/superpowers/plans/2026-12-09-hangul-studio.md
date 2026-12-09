# Hangul Studio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Hangul Studio, a beginner-friendly Korean learning web app with interactive Hangul alphabet, automatic handwriting verification on all writing canvases, syllable builder, topic vocabulary flashcards, and a Vietnamese-front active-recall review deck requiring both Korean writing and speaking.

**Architecture:** Client-side React + TypeScript + Vite SPA with `localStorage` persistence (`hangul_studio_progress_v1`). Pure domain modules (`hangulComposer`, `handwritingCheck`, `speech`, `learningStore`) are decoupled from UI components and unit-tested with Vitest; UI components follow `ui-ux-pro-max` Soft UI Evolution + Tactile tokens (`Plus Jakarta Sans` + `Noto Sans KR`, `lucide-react` SVG icons, ≥ 44px touch targets).

**Tech Stack:** React 18+, TypeScript, Vite, Vitest, `lucide-react`, Web Speech API (`speechSynthesis` & `SpeechRecognition`), HTML5 Canvas 2D.

**Spec:** `docs/superpowers/specs/2026-12-09-hangul-studio-design.md`

## Global Constraints
- 100% client-side static web app; no backend, no login, progress stored in `localStorage`.
- UI language: Vietnamese; Korean text rendered in `Noto Sans KR`.
- No emojis as UI icons; use `lucide-react` SVG icons only.
- Automatic handwriting verification must work in **every** writing practice area (`WriteView` and `ReviewDeckView`).
- Touch targets ≥ 44×44px, `touch-action: none` on drawing canvases, WCAG 4.5:1+ contrast.

## Review Focus
1. **Empty canvas submission:** Submitting an empty canvas to `evaluateHandwriting` must return `score: 0, passed: false` with a helpful prompt, never `NaN`.
2. **Full-canvas scribble cheat:** Filling >60% of the canvas with random scribbles must fail precision check (`passed: false`), even if it covers the target character.
3. **Off-center handwriting in Recall mode:** Writing a valid character smaller or shifted from center when the ghost guide is hidden (`normalizeBounds: true`) must still pass.
4. **Unsupported SpeechRecognition / denied mic:** Browsers without `SpeechRecognition` or denied mic permissions must never crash or trap the user; fallback "Nghe mẫu & Tự xác nhận" must remain available.
5. **Corrupted `localStorage`:** Invalid JSON in `localStorage` must fall back safely to empty progress state.

---

## File Structure
- `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html` — Vite + React + TypeScript + Vitest setup and Google Fonts.
- `src/styles/tokens.css`, `src/styles/global.css` — Design tokens, tactile button styles, responsive layout utilities.
- `src/types/learning.ts` — Shared TypeScript interfaces (`HangulChar`, `VocabItem`, `ReviewCard`, `HandwritingResult`).
- `src/data/hangul.ts`, `src/data/vocab.ts` — Curated beginner Hangul & vocabulary datasets.
- `src/utils/hangulComposer.ts` — Unicode Hangul syllable composition & reading helpers.
- `src/utils/handwritingCheck.ts` — Offscreen canvas template matching + bounding-box normalization.
- `src/utils/speech.ts` — `ko-KR` TTS, `SpeechRecognition` wrapper, and spoken-text matcher.
- `src/store/useLearningStore.ts` — `localStorage` state management & review deck aggregation.
- `src/components/WritingCanvas.tsx` — Reusable pointer-event canvas with auto-check feedback.
- `src/components/AlphabetView.tsx`, `WriteView.tsx`, `BuilderView.tsx`, `VocabView.tsx`, `ReviewDeckView.tsx` — The 5 main learning screens.
- `src/App.tsx`, `src/main.tsx` — App shell, 5-tab navigation, and progress indicator.

---

### Task 1: Project Scaffold, Design Tokens & Shared Types

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`
- Create: `src/styles/tokens.css`, `src/styles/global.css`
- Create: `src/types/learning.ts`
- Create: `src/main.tsx`, `src/App.tsx` (minimal shell)

**Interfaces:**
- Produces: `HangulChar`, `VocabItem`, `ReviewCard`, `HandwritingResult`, `TabId` in `src/types/learning.ts`.

- [ ] **Step 1: Initialize Vite + React + TypeScript project with `lucide-react` and `vitest`**
  Run `npm create vite@latest . -- --template react-ts` (or scaffold `package.json` directly since directory has `docs/`), then install `lucide-react` and `-D vitest jsdom @testing-library/react`.
- [ ] **Step 2: Configure `index.html` with `Plus Jakarta Sans` + `Noto Sans KR` Google Fonts and Vietnamese title**
- [ ] **Step 3: Create `src/styles/tokens.css` and `src/styles/global.css` with UI/UX Pro Max palette (`#4F46E5`, `#16A34A`, `#F4F6FB`, tactile 3D button classes, responsive grid)**
- [ ] **Step 4: Create `src/types/learning.ts` defining `HangulChar`, `VocabItem`, `ReviewCard`, `HandwritingResult`, `TabId`**
- [ ] **Step 5: Verify build & test runner**
  Run: `npx tsc --noEmit; npm run build`
  Expected: Exit code 0, `dist/` generated.

---

### Task 2: Hangul & Vocabulary Data + Syllable Composer

**Files:**
- Create: `src/data/hangul.ts`, `src/data/vocab.ts`
- Create: `src/utils/hangulComposer.ts`
- Test: `src/utils/__tests__/hangulComposer.test.ts`

**Interfaces:**
- Produces: `HANGUL_CHARS: HangulChar[]`, `INITIAL_CONSONANTS`, `MEDIAL_VOWELS`, `FINAL_CONSONANTS`, `VOCAB_ITEMS: VocabItem[]`, `VOCAB_TOPICS: string[]`.
- Produces: `composeHangul(initialIdx: number, medialIdx: number, finalIdx?: number): string`, `getSyllableReading(initialRom: string, medialRom: string, finalRom?: string): string`.

- [ ] **Step 1: Write failing tests in `src/utils/__tests__/hangulComposer.test.ts`**
  Test `composeHangul(0, 0)` === `'가'`, `composeHangul(18, 0, 4)` === `'한'`, `composeHangul(-1, 0)` throws/returns `''`, and `HANGUL_CHARS.length >= 40` & `VOCAB_ITEMS.length >= 30`.
- [ ] **Step 2: Run `npx vitest run src/utils/__tests__/hangulComposer.test.ts`**
  Expected: FAIL (modules not found).
- [ ] **Step 3: Implement `src/utils/hangulComposer.ts`, `src/data/hangul.ts`, `src/data/vocab.ts`**
  Include all 14 basic consonants, 5 double consonants, 10 basic vowels, 11 compound vowels with Vietnamese-friendly reading + mnemonic; and 5 beginner vocab topics (Chào hỏi, Số đếm, Gia đình, Đồ ăn & Đồ uống, Sinh hoạt).
- [ ] **Step 4: Run `npx vitest run src/utils/__tests__/hangulComposer.test.ts`**
  Expected: PASS.

---

### Task 3: Automatic Handwriting Verification Engine

**Files:**
- Create: `src/utils/handwritingCheck.ts`
- Test: `src/utils/__tests__/handwritingCheck.test.ts`

**Interfaces:**
- Consumes: `HandwritingResult` from `src/types/learning.ts`.
- Produces: `evaluateMasks(userMask: Uint8Array, refMask: Uint8Array, width: number, height: number, options?: { normalizeBounds?: boolean }): HandwritingResult`, `evaluateHandwriting(userCanvas: HTMLCanvasElement, targetText: string, options?: { normalizeBounds?: boolean }): HandwritingResult`.

- [ ] **Step 1: Write failing tests in `src/utils/__tests__/handwritingCheck.test.ts`**
  Test pure `evaluateMasks`:
  1. Empty `userMask` -> `{ passed: false, score: 0 }`.
  2. Identical `userMask` and `refMask` -> `{ passed: true, score >= 90 }`.
  3. Full-canvas scribble (`userMask` all 1s) -> `{ passed: false }` due to low precision.
  4. Shifted/smaller `userMask` with `normalizeBounds: true` -> `{ passed: true }`.
- [ ] **Step 2: Run `npx vitest run src/utils/__tests__/handwritingCheck.test.ts`**
  Expected: FAIL.
- [ ] **Step 3: Implement `src/utils/handwritingCheck.ts`**
  Implement dilation helper (forgiving stroke radius), bounding-box crop & scale when `normalizeBounds` is true, coverage + precision F-score calculation, and `evaluateHandwriting` rendering `targetText` onto an offscreen canvas (`Noto Sans KR`, auto-scaled font size for multi-syllable words).
- [ ] **Step 4: Run `npx vitest run src/utils/__tests__/handwritingCheck.test.ts`**
  Expected: PASS.

---

### Task 4: Speech Utilities & `localStorage` Progress Store

**Files:**
- Create: `src/utils/speech.ts`
- Create: `src/store/useLearningStore.ts`
- Test: `src/utils/__tests__/speech.test.ts`, `src/store/__tests__/learningStore.test.ts`

**Interfaces:**
- Consumes: `HANGUL_CHARS`, `VOCAB_ITEMS`, `ReviewCard`.
- Produces: `speakKorean(text: string): void`, `isSpeechRecognitionSupported(): boolean`, `listenKorean(onResult: (transcript: string) => void, onError: (msg: string) => void): () => void`, `matchesKoreanSpeech(spoken: string, target: string): boolean`.
- Produces: `loadProgress()`, `saveProgress()`, `buildReviewDeck(learnedIds: string[]): ReviewCard[]`, `useLearningStore()`.

- [ ] **Step 1: Write failing tests in `src/utils/__tests__/speech.test.ts` and `src/store/__tests__/learningStore.test.ts`**
  Test `matchesKoreanSpeech('안녕하세요.', '안녕하세요') === true`, `matchesKoreanSpeech('감사합니다', '안녕하세요') === false`; test `loadProgress` with corrupted JSON returns default `{ learnedIds: [], masteredReviewIds: [] }`; test `buildReviewDeck` maps learned Hangul & vocab IDs into Vietnamese-front `ReviewCard[]`.
- [ ] **Step 2: Run `npx vitest run src/utils/__tests__/speech.test.ts src/store/__tests__/learningStore.test.ts`**
  Expected: FAIL.
- [ ] **Step 3: Implement `src/utils/speech.ts` and `src/store/useLearningStore.ts`**
- [ ] **Step 4: Run tests**
  Expected: PASS.

---

### Task 5: Reusable `WritingCanvas` Component

**Files:**
- Create: `src/components/WritingCanvas.tsx`

**Interfaces:**
- Consumes: `evaluateHandwriting` from `src/utils/handwritingCheck.ts`, `HandwritingResult`.
- Produces: `<WritingCanvas targetText={string} showGuide={boolean} normalizeBounds={boolean} onPass?: () => void />`.

- [ ] **Step 1: Implement `src/components/WritingCanvas.tsx`**
  Pointer-event drawing (`onPointerDown/Move/Up`, `touch-action: none`), crosshair grid, optional ghost text, "Xóa viết lại" button, "Kiểm tra chữ" button calling `evaluateHandwriting`, and visual pass/retry result banner with score %.
- [ ] **Step 2: Verify TypeScript compilation (`npx tsc --noEmit`)**
  Expected: Exit code 0.

---

### Task 6: Learning Views (Alphabet, Write, Builder, Vocab)

**Files:**
- Create: `src/components/AlphabetView.tsx`, `src/components/WriteView.tsx`, `src/components/BuilderView.tsx`, `src/components/VocabView.tsx`

**Interfaces:**
- Consumes: `HANGUL_CHARS`, `VOCAB_ITEMS`, `speakKorean`, `composeHangul`, `WritingCanvas`, store actions (`learnedIds`, `toggleLearned`), navigation callback `onGoToWrite(text: string)`.

- [ ] **Step 1: Implement `AlphabetView.tsx`** (group filter pills, Hangul grid, spotlight detail with mnemonic + `speakKorean` + "Đã học" toggle + "Tập viết chữ này").
- [ ] **Step 2: Implement `WriteView.tsx`** (quick-pick Hangul/Vocab selector, ghost guide toggle, `WritingCanvas` with `normalizeBounds={false}`, `speakKorean`).
- [ ] **Step 3: Implement `BuilderView.tsx`** (tactile Jamo pickers for initial + medial + optional final consonant, live Unicode syllable card, reading guide, `speakKorean`, "Tập viết âm này").
- [ ] **Step 4: Implement `VocabView.tsx`** (topic filter pills, 3D-feel Flashcard flip, `speakKorean`, "Đã học / Thêm vào kho ôn" toggle).
- [ ] **Step 5: Verify `npx tsc --noEmit`**
  Expected: Exit code 0.

---

### Task 7: Active Recall `ReviewDeckView` & App Shell Integration

**Files:**
- Create: `src/components/ReviewDeckView.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`

**Interfaces:**
- Consumes: `buildReviewDeck`, `WritingCanvas` (`normalizeBounds={true}`, guide hidden by default + toggleable), `listenKorean`, `matchesKoreanSpeech`, `speakKorean`, `useLearningStore`.

- [ ] **Step 1: Implement `ReviewDeckView.tsx`**
  - Vietnamese-front card grid of all learned items (with "Thêm nhanh 5 từ cơ bản để thử" button if deck is empty).
  - Flipping/selecting a card opens the 2-step recall challenge:
    1. **Viết lại bằng tiếng Hàn:** `WritingCanvas` (`showGuide` false by default with "Hiện gợi ý mờ" toggle, `normalizeBounds={true}`).
    2. **Đọc lại bằng tiếng Hàn:** Mic button using `listenKorean` + `matchesKoreanSpeech` (with "Nghe mẫu" & "Tự xác nhận đã đọc" fallback if unsupported/no mic).
  - Marks card mastered once both steps are completed.
- [ ] **Step 2: Wire all 5 tabs and progress pill in `src/App.tsx`**
- [ ] **Step 3: Run full verification**
  Run: `npx vitest run; npx tsc --noEmit; npm run build`
  Expected: All unit tests PASS, 0 TypeScript errors, production build succeeds.
- [ ] **Step 4: Live browser smoke test**
  Start `npm run dev` and verify in browser (all 5 tabs, drawing & auto-check on WriteView and ReviewDeckView, syllable builder, vocab flip, localStorage persistence).
