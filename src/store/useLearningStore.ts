import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HANGUL_CHARS } from '../data/hangul';
import { VOCAB_ITEMS } from '../data/vocab';
import type {
  CustomReviewItem,
  HangulChar,
  ReviewCard,
  ReviewItemPatch,
  ReviewOutcome,
  SrsEntry,
  TopikLevel,
  VocabItem,
} from '../types/learning';

export const PROGRESS_STORAGE_KEY = 'hangul_studio_progress_v1';
export const SRS_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;

export interface LearningProgress {
  learnedIds: string[];
  masteredReviewIds: string[];
  customWords: CustomReviewItem[];
  overrides: Record<string, ReviewItemPatch>;
  targetTopik?: TopikLevel;
  srsSchedule?: Record<string, SrsEntry>;
  notes?: Record<string, string>;
}

const DEFAULT_PROGRESS: LearningProgress = {
  learnedIds: [],
  masteredReviewIds: [],
  customWords: [],
  overrides: {},
  targetTopik: 3,
  srsSchedule: {},
  notes: {},
};

function sanitizeTopikLevel(val: unknown): TopikLevel {
  if (typeof val === 'number' && Number.isInteger(val) && val >= 1 && val <= 6) {
    return val as TopikLevel;
  }
  return 3;
}

const STARTER_IDS = [
  'vocab-annyeonghaseyo',
  'vocab-gamsahamnida',
  'vocab-ne',
  'vocab-bap',
  'vocab-mul',
];

const HANGUL_BY_ID = new Map<string, HangulChar>(
  HANGUL_CHARS.map((item) => [item.id, item])
);
const VOCAB_BY_ID = new Map<string, VocabItem>(
  VOCAB_ITEMS.map((item) => [item.id, item])
);

function uniqueStrings(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of values) {
    if (typeof item === 'string' && item.length > 0 && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

function sanitizeCustomWords(values: unknown): CustomReviewItem[] {
  if (!Array.isArray(values)) return [];
  const seen = new Set<string>();
  const result: CustomReviewItem[] = [];
  for (const item of values) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    if (
      typeof r.id === 'string' &&
      r.id.length > 0 &&
      !seen.has(r.id) &&
      typeof r.targetKorean === 'string' &&
      r.targetKorean.trim().length > 0 &&
      typeof r.promptVi === 'string' &&
      r.promptVi.trim().length > 0
    ) {
      seen.add(r.id);
      result.push({
        id: r.id,
        targetKorean: r.targetKorean.trim(),
        promptVi: r.promptVi.trim(),
        reading: typeof r.reading === 'string' ? r.reading.trim() : '',
        hint: typeof r.hint === 'string' && r.hint.trim() ? r.hint.trim() : undefined,
      });
    }
  }
  return result;
}

function sanitizeOverrides(values: unknown): Record<string, ReviewItemPatch> {
  if (!values || typeof values !== 'object' || Array.isArray(values)) return {};
  const result: Record<string, ReviewItemPatch> = {};
  for (const [id, val] of Object.entries(values as Record<string, unknown>)) {
    if (!val || typeof val !== 'object') continue;
    const r = val as Record<string, unknown>;
    if (
      typeof r.targetKorean === 'string' &&
      r.targetKorean.trim().length > 0 &&
      typeof r.promptVi === 'string' &&
      r.promptVi.trim().length > 0
    ) {
      result[id] = {
        targetKorean: r.targetKorean.trim(),
        promptVi: r.promptVi.trim(),
        reading: typeof r.reading === 'string' ? r.reading.trim() : '',
        hint: typeof r.hint === 'string' && r.hint.trim() ? r.hint.trim() : undefined,
      };
    }
  }
  return result;
}

function sanitizeSrsSchedule(values: unknown): Record<string, SrsEntry> {
  if (!values || typeof values !== 'object' || Array.isArray(values)) return {};
  const result: Record<string, SrsEntry> = {};
  for (const [id, val] of Object.entries(values as Record<string, unknown>)) {
    if (!val || typeof val !== 'object') continue;
    const r = val as Record<string, unknown>;
    if (
      typeof r.stage === 'number' &&
      Number.isInteger(r.stage) &&
      r.stage >= 0 &&
      typeof r.nextReviewAt === 'number' &&
      Number.isFinite(r.nextReviewAt) &&
      r.nextReviewAt > 0
    ) {
      const entry: SrsEntry = { stage: r.stage, nextReviewAt: r.nextReviewAt };
      if (typeof r.lapses === 'number' && Number.isInteger(r.lapses) && r.lapses >= 0) {
        entry.lapses = r.lapses;
      }
      result[id] = entry;
    }
  }
  return result;
}

function sanitizeNotes(values: unknown): Record<string, string> {
  if (!values || typeof values !== 'object' || Array.isArray(values)) return {};
  const result: Record<string, string> = {};
  for (const [id, val] of Object.entries(values as Record<string, unknown>)) {
    if (typeof val === 'string' && val.trim().length > 0) {
      result[id] = val.trim();
    }
  }
  return result;
}

export function parseProgressJson(raw: string): LearningProgress | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    const record = parsed as Record<string, unknown>;
    return {
      learnedIds: uniqueStrings(record.learnedIds),
      masteredReviewIds: uniqueStrings(record.masteredReviewIds),
      customWords: sanitizeCustomWords(record.customWords),
      overrides: sanitizeOverrides(record.overrides),
      targetTopik: sanitizeTopikLevel(record.targetTopik),
      srsSchedule: sanitizeSrsSchedule(record.srsSchedule),
      notes: sanitizeNotes(record.notes),
    };
  } catch {
    return null;
  }
}

export function loadProgress(): LearningProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_PROGRESS };
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    return parseProgressJson(raw) ?? { ...DEFAULT_PROGRESS };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: LearningProgress): void {
  if (typeof window === 'undefined') return;
  try {
    const sanitized: LearningProgress = {
      learnedIds: uniqueStrings(progress.learnedIds),
      masteredReviewIds: uniqueStrings(progress.masteredReviewIds),
      customWords: sanitizeCustomWords(progress.customWords),
      overrides: sanitizeOverrides(progress.overrides),
      targetTopik: sanitizeTopikLevel(progress.targetTopik),
      srsSchedule: sanitizeSrsSchedule(progress.srsSchedule),
      notes: sanitizeNotes(progress.notes),
    };
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota or security errors.
  }
}

/**
 * Maps learned Hangul character IDs, vocabulary IDs, and custom words into Vietnamese-front review cards.
 */
export function buildReviewDeck(
  learnedIds: string[],
  customWords: CustomReviewItem[] = [],
  overrides: Record<string, ReviewItemPatch> = {}
): ReviewCard[] {
  const customById = new Map<string, CustomReviewItem>(
    customWords.map((item) => [item.id, item])
  );
  const cards: ReviewCard[] = [];

  for (const id of uniqueStrings(learnedIds)) {
    const custom = customById.get(id);
    if (custom) {
      cards.push({
        id: custom.id,
        kind: 'vocab',
        promptVi: custom.promptVi,
        targetKorean: custom.targetKorean,
        reading: custom.reading,
        topic: 'Tự thêm',
        hint: custom.hint ?? 'Tự thêm',
        isCustom: true,
      });
      continue;
    }

    const patch = overrides[id];
    const hangul = HANGUL_BY_ID.get(id);
    if (hangul) {
      cards.push({
        id: hangul.id,
        kind: 'hangul',
        promptVi: patch?.promptVi ?? `Chữ cái "${hangul.romanization}"`,
        targetKorean: patch?.targetKorean ?? hangul.char,
        reading: patch ? patch.reading : hangul.romanization,
        viReading: hangul.viReading,
        topic: 'Chữ cái',
        example: hangul.exampleWord,
        exampleMeaning: hangul.exampleMeaning,
        hint: patch?.hint ?? hangul.mnemonic,
        level: 1,
      });
      continue;
    }

    const vocab = VOCAB_BY_ID.get(id);
    if (vocab) {
      cards.push({
        id: vocab.id,
        kind: 'vocab',
        promptVi: patch?.promptVi ?? vocab.meaning,
        targetKorean: patch?.targetKorean ?? vocab.korean,
        reading: patch ? patch.reading : vocab.romanization,
        viReading: vocab.viReading,
        topic: vocab.topic,
        example: vocab.example,
        exampleMeaning: vocab.exampleMeaning,
        hint: patch?.hint ?? vocab.topic,
        level: vocab.level,
      });
    }
  }
  return cards;
}

export function useLearningStore() {
  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveProgress(progress);
  }, [progress]);

  const learnedSet = useMemo(() => new Set(progress.learnedIds), [progress.learnedIds]);
  const masteredSet = useMemo(
    () => new Set(progress.masteredReviewIds),
    [progress.masteredReviewIds]
  );

  const reviewDeck = useMemo(
    () => buildReviewDeck(progress.learnedIds, progress.customWords, progress.overrides),
    [progress.learnedIds, progress.customWords, progress.overrides]
  );

  const toggleLearned = useCallback((id: string) => {
    setProgress((prev) => {
      const exists = prev.learnedIds.includes(id);
      const learnedIds = exists
        ? prev.learnedIds.filter((item) => item !== id)
        : [...prev.learnedIds, id];
      const masteredReviewIds = exists
        ? prev.masteredReviewIds.filter((item) => item !== id)
        : prev.masteredReviewIds;
      return { ...prev, learnedIds, masteredReviewIds };
    });
  }, []);

  const addCustomWord = useCallback((input: ReviewItemPatch) => {
    const targetKorean = input.targetKorean.trim();
    const promptVi = input.promptVi.trim();
    if (!targetKorean || !promptVi) return;
    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newItem: CustomReviewItem = {
      id,
      targetKorean,
      promptVi,
      reading: input.reading.trim(),
      hint: input.hint?.trim() || 'Tự thêm',
    };
    setProgress((prev) => ({
      ...prev,
      learnedIds: uniqueStrings([...prev.learnedIds, id]),
      customWords: [...prev.customWords, newItem],
    }));
  }, []);

  const updateDeckItem = useCallback((id: string, patch: ReviewItemPatch) => {
    const targetKorean = patch.targetKorean.trim();
    const promptVi = patch.promptVi.trim();
    if (!targetKorean || !promptVi) return;
    const cleanPatch: ReviewItemPatch = {
      targetKorean,
      promptVi,
      reading: patch.reading.trim(),
      hint: patch.hint?.trim() || undefined,
    };
    setProgress((prev) => {
      const isCustom = prev.customWords.some((item) => item.id === id);
      if (isCustom) {
        return {
          ...prev,
          customWords: prev.customWords.map((item) =>
            item.id === id ? { ...item, ...cleanPatch } : item
          ),
        };
      }
      return {
        ...prev,
        overrides: {
          ...prev.overrides,
          [id]: cleanPatch,
        },
      };
    });
  }, []);

  const removeFromDeck = useCallback((id: string) => {
    setProgress((prev) => {
      const { [id]: _removed, ...restOverrides } = prev.overrides;
      return {
        ...prev,
        learnedIds: prev.learnedIds.filter((item) => item !== id),
        masteredReviewIds: prev.masteredReviewIds.filter((item) => item !== id),
        customWords: prev.customWords.filter((item) => item.id !== id),
        overrides: restOverrides,
      };
    });
  }, []);

  const removeBatchFromDeck = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    setProgress((prev) => {
      const overrides = { ...prev.overrides };
      const srsSchedule = { ...(prev.srsSchedule ?? {}) };
      const notes = { ...(prev.notes ?? {}) };
      for (const id of idSet) {
        delete overrides[id];
        delete srsSchedule[id];
        delete notes[id];
      }
      return {
        ...prev,
        learnedIds: prev.learnedIds.filter((item) => !idSet.has(item)),
        masteredReviewIds: prev.masteredReviewIds.filter((item) => !idSet.has(item)),
        customWords: prev.customWords.filter((item) => !idSet.has(item.id)),
        overrides,
        srsSchedule,
        notes,
      };
    });
  }, []);

  const addStarterPack = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      learnedIds: uniqueStrings([...prev.learnedIds, ...STARTER_IDS]),
    }));
  }, []);

  const addBatchLearned = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setProgress((prev) => ({
      ...prev,
      learnedIds: uniqueStrings([...prev.learnedIds, ...ids]),
    }));
  }, []);

  const markReviewMastered = useCallback((id: string, mastered = true) => {
    setProgress((prev) => {
      const masteredReviewIds = mastered
        ? uniqueStrings([...prev.masteredReviewIds, id])
        : prev.masteredReviewIds.filter((item) => item !== id);
      const prevSrs = prev.srsSchedule ?? {};
      let srsSchedule: Record<string, SrsEntry>;
      if (mastered) {
        const nextStage = Math.min(SRS_INTERVAL_DAYS.length - 1, (prevSrs[id]?.stage ?? -1) + 1);
        const nextReviewAt = Date.now() + SRS_INTERVAL_DAYS[nextStage] * 86_400_000;
        srsSchedule = { ...prevSrs, [id]: { stage: nextStage, nextReviewAt } };
      } else {
        const { [id]: _removed, ...rest } = prevSrs;
        srsSchedule = rest;
      }
      return { ...prev, masteredReviewIds, srsSchedule };
    });
  }, []);

  const recordReviewOutcome = useCallback(
    (id: string, outcome: ReviewOutcome, now = Date.now()) => {
      setProgress((prev) => {
        const prevSrs = prev.srsSchedule ?? {};
        const current = prevSrs[id];
        if (outcome === 'clean') {
          const nextStage = Math.min(SRS_INTERVAL_DAYS.length - 1, (current?.stage ?? -1) + 1);
          const nextReviewAt = now + SRS_INTERVAL_DAYS[nextStage] * 86_400_000;
          return {
            ...prev,
            masteredReviewIds: uniqueStrings([...prev.masteredReviewIds, id]),
            srsSchedule: { ...prevSrs, [id]: { stage: nextStage, lapses: 0, nextReviewAt } },
          };
        }

        const nextLapses = (current?.lapses ?? 0) + 1;
        return {
          ...prev,
          masteredReviewIds: prev.masteredReviewIds.filter((item) => item !== id),
          srsSchedule: { ...prevSrs, [id]: { stage: 0, lapses: nextLapses, nextReviewAt: now } },
        };
      });
    },
    []
  );

  const setCardNote = useCallback((id: string, note: string) => {
    const trimmed = note.trim();
    setProgress((prev) => {
      const prevNotes = prev.notes ?? {};
      if (!trimmed) {
        const { [id]: _removed, ...rest } = prevNotes;
        return { ...prev, notes: rest };
      }
      return { ...prev, notes: { ...prevNotes, [id]: trimmed } };
    });
  }, []);

  const setTargetTopik = useCallback((level: TopikLevel) => {
    setProgress((prev) => ({ ...prev, targetTopik: level }));
  }, []);

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(progress, null, 2);
  }, [progress]);

  const importProgressJson = useCallback(
    (rawJson: string): { ok: boolean; message: string } => {
      const parsed = parseProgressJson(rawJson);
      if (!parsed) {
        return {
          ok: false,
          message: 'File sao lưu không đúng định dạng JSON của Hangul Studio.',
        };
      }
      setProgress(parsed);
      return {
        ok: true,
        message: `Đã khôi phục ${parsed.learnedIds.length} mục đã học (TOPIK ${parsed.targetTopik ?? 3}).`,
      };
    },
    []
  );

  const isLearned = useCallback((id: string) => learnedSet.has(id), [learnedSet]);
  const isReviewMastered = useCallback((id: string) => masteredSet.has(id), [masteredSet]);

  return {
    learnedIds: progress.learnedIds,
    masteredReviewIds: progress.masteredReviewIds,
    srsSchedule: progress.srsSchedule ?? {},
    notes: progress.notes ?? {},
    targetTopik: progress.targetTopik ?? 3,
    reviewDeck,
    toggleLearned,
    addCustomWord,
    updateDeckItem,
    removeFromDeck,
    removeBatchFromDeck,
    addStarterPack,
    addBatchLearned,
    markReviewMastered,
    recordReviewOutcome,
    setCardNote,
    setTargetTopik,
    exportProgressJson,
    importProgressJson,
    isLearned,
    isReviewMastered,
  };
}
