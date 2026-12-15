# Hangul Studio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade Hangul Studio with a modern mobile-first 4-tab UI & new logo, an integrated Naver Dictionary tab via Netlify Function proxy, a full TOPIK I (70q) & TOPIK II (104q, including Writing 51–54 with Gemini AI grading) exam simulator, and expanded TOPIK 3–6 grammar.

**Architecture:** Frontend remains React 18 + Vite + TypeScript with `localStorage` persistence. Two Netlify Functions (`netlify/functions/dict.ts` and `netlify/functions/ai-grade.ts`) handle Naver Dictionary proxying and Gemini (`gemini-3.8-flash`) Writing grading securely using `GEMINI_API_KEY`, with a Vite dev middleware mirror for local `npm run dev`.

**Tech Stack:** React 18, TypeScript, Vite, Vitest, Lucide Icons, Netlify Functions, Google Gemini API (`gemini-3.8-flash`), Naver KOVI Dictionary API.

**Spec:** [2026-12-15-topik-dict-mobile-redesign.md](file:///d:/Work/hoctienghan/docs/superpowers/specs/2026-12-15-topik-dict-mobile-redesign.md)

## Global Constraints
- `ponytail` (`full` level): smallest complete change, reuse existing helpers (`speakKorean`, `useLearningStore`, CSS tokens), no dead code or unrequested abstractions.
- Never hardcode `GEMINI_API_KEY` in `src/` frontend code; read from `process.env.GEMINI_API_KEY` in server/dev middleware and `.env` (gitignored).
- All existing Vitest tests and `npm run build` (`tsc --noEmit && vite build`) must pass after final edits.

---

### Task 1: New Distinctive Logo & Mobile-First 4-Tab Shell

**Files:**
- Modify: `public/icon.svg`
- Modify: `src/types/learning.ts`
- Modify: `src/App.tsx`
- Modify: `src/components/VocabView.tsx`
- Modify: `src/components/GrammarView.tsx`
- Modify: `src/styles/global.css`

- [ ] **Step 1: Design and replace `public/icon.svg`**
  Create a distinctive modern SVG icon combining a stylized calligraphic/geometric Hangul `한` emblem, subtle Taegeuk-inspired dual-tone arc, and crisp contrast at both 36px and 512px.
- [ ] **Step 2: Update `TabId` in `src/types/learning.ts`**
  Change `TabId` to `'learn' | 'dictionary' | 'topik' | 'review'` (plus optional `LearnSubTab = 'vocab' | 'grammar' | 'alphabet' | 'write' | 'builder'`).
- [ ] **Step 3: Refactor `src/App.tsx` and `src/styles/global.css` for 4-tab Bottom Navigation**
  - Fixed bottom navigation bar (`Học tập`, `Từ điển`, `Thi TOPIK`, `Ôn tập`) with safe-area padding (`env(safe-area-inset-bottom)`).
  - Compact top header: brand + clickable TOPIK goal pill chip (opens clean inline pill selector 1–6 instead of `<select>`) + progress badge.
  - Inside `Học tập`, render horizontal scrollable pill chips for `Từ vựng`, `Ngữ pháp`, `Chữ cái`, `Tập viết`, `Ghép vần`.
- [ ] **Step 4: Replace `<select>` dropdowns in `VocabView.tsx` and `GrammarView.tsx`**
  Convert pack/topic/level `<select>` dropdowns to horizontal scrollable pill chips and clean up redundant footer buttons.
- [ ] **Step 5: Run `npm run build` and `npm test`** to verify TypeScript and existing tests pass.

---

### Task 2: Netlify Functions & Local Dev Middleware (Naver Dict + Gemini AI)

**Files:**
- Create: `netlify/functions/dict.ts`
- Create: `netlify/functions/ai-grade.ts`
- Create: `netlify.toml`
- Create: `.env` (gitignored) & `.env.example`
- Modify: `vite.config.ts`
- Test: `src/utils/__tests__/naverDict.test.ts`

- [ ] **Step 1: Write unit tests for Naver response parser** in `src/utils/__tests__/naverDict.test.ts` (extracting word, pronunciation, part of speech, meanings, examples from Naver KOVI JSON).
- [ ] **Step 2: Implement `src/utils/naverDict.ts`** with `parseNaverDictResponse` and `searchDictionary(query: string)` (calls `/.netlify/functions/dict?q=...` with local `VOCAB_ITEMS`/`GRAMMAR_ITEMS` fallback).
- [ ] **Step 3: Implement `netlify/functions/dict.ts` & `netlify/functions/ai-grade.ts`**
  - `dict.ts` forwards to `https://korean.dict.naver.com/api3/kovi/search?query=...&m=mobile&lang=vi&shouldSearchVlive=true` with required headers.
  - `ai-grade.ts` calls `gemini-3.8-flash` using `process.env.GEMINI_API_KEY` and returns structured JSON `{ totalScore, maxScore, breakdown, feedback, improvedSample }`.
- [ ] **Step 4: Wire `netlify.toml` and Vite dev server middleware** in `vite.config.ts` so `/.netlify/functions/dict` and `/.netlify/functions/ai-grade` work out of the box during `npm run dev`.
- [ ] **Step 5: Run `npm test`** to verify parser tests pass.

---

### Task 3: Integrated Dictionary Menu (`DictionaryView`)

**Files:**
- Create: `src/components/DictionaryView.tsx`
- Modify: `src/App.tsx`
- Modify: `src/components/VocabView.tsx` (replace external Naver search bar with quick "Tra từ điển" jump or remove clutter)

- [ ] **Step 1: Build `DictionaryView.tsx`**
  - Search input + submit button + recent searches (`localStorage`).
  - Loading skeleton, source badge (`Naver Dict` vs `Kho nội bộ`), rich entry cards (word, hanja/reading, part of speech, numbered meanings, examples with `speakKorean` button, `+ Kho ôn` button calling `onAddToDeck`).
- [ ] **Step 2: Wire `DictionaryView` to `dictionary` tab in `App.tsx`** and allow `VocabView` "Tra từ" action to open `DictionaryView` prefilled with that word.
- [ ] **Step 3: Verify build & test**.

---

### Task 4: Full TOPIK I & II Mock Exam Simulator + AI Writing Grading

**Files:**
- Modify: `src/data/topikMockExams.ts`
- Create: `src/data/topikFullExams.ts` (structured full TOPIK I 70q & TOPIK II 104q banks)
- Modify: `src/components/TopikMockExamView.tsx`
- Test: `src/utils/__tests__/topikExam.test.ts`

- [ ] **Step 1: Write tests for TOPIK scoring & section progression** in `src/utils/__tests__/topikExam.test.ts`.
- [ ] **Step 2: Build full TOPIK I (30 Listening + 40 Reading = 70 questions, 100 min, 200 pts) and TOPIK II (50 Listening + 4 Writing 51–54 + 50 Reading = 104 questions, 180 min, 300 pts)** in `src/data/topikFullExams.ts` and export via `topikMockExams.ts`.
- [ ] **Step 3: Upgrade `TopikMockExamView.tsx`**:
  - Lobby with Full TOPIK I, Full TOPIK II, and quick skill drills.
  - Section-based exam runner (Nghe → Viết → Đọc) with per-section countdown timer, OMR bottom sheet (jump to question, flag unsure), listening play-count indicator (max 2 plays), and Writing 51–54 editor with character counter (`자`) + `Chấm bài bằng AI` button calling `/.netlify/functions/ai-grade` + model answer fallback.
  - Comprehensive result screen combining objective Listening/Reading scores + AI Writing scores.
- [ ] **Step 4: Run `npm test` and `npm run build`**.

---

### Task 5: Expand TOPIK 3–6 Grammar

**Files:**
- Modify: `src/data/grammarExtra.ts`

- [ ] **Step 1: Add 28 high-value TOPIK 3–6 grammar points** (intermediate-advanced & essay/reading structures such as `-(으)ㄹ 뿐만 아니라`, `-는 반면에`, `-기 마련이다`, `-(으)므로`, `-는 데 반해`, `-기에 앞서`, `-(으)ㄹ 따름이다`, `-는 법이다`, `-(으)ㄴ/는 셈이다`, `-고자 하다`, `-(으)ㄹ지라도`, `-기 일쑤이다`, etc.) with clear Vietnamese explanations and 2 natural examples each.
- [ ] **Step 2: Run `npm test` and `npm run build`** for final verification.
