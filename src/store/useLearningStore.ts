import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HANGUL_CHARS } from '../data/hangul';
import { VOCAB_ITEMS } from '../data/vocab';
import type { HangulChar, ReviewCard, VocabItem } from '../types/learning';

export const PROGRESS_STORAGE_KEY = 'hangul_studio_progress_v1';

export interface LearningProgress {
  learnedIds: string[];
  masteredReviewIds: string[];
}

const DEFAULT_PROGRESS: LearningProgress = {
  learnedIds: [],
  masteredReviewIds: [],
};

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

export function loadProgress(): LearningProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_PROGRESS };
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_PROGRESS };
    }
    const record = parsed as Record<string, unknown>;
    return {
      learnedIds: uniqueStrings(record.learnedIds),
      masteredReviewIds: uniqueStrings(record.masteredReviewIds),
    };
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
    };
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota or security errors.
  }
}

/**
 * Maps learned Hangul character IDs and vocabulary IDs into Vietnamese-front review cards.
 */
export function buildReviewDeck(learnedIds: string[]): ReviewCard[] {
  const cards: ReviewCard[] = [];
  for (const id of uniqueStrings(learnedIds)) {
    const hangul = HANGUL_BY_ID.get(id);
    if (hangul) {
      cards.push({
        id: hangul.id,
        kind: 'hangul',
        promptVi: `Chữ cái âm "${hangul.viReading}" (${hangul.romanization})`,
        targetKorean: hangul.char,
        reading: `${hangul.viReading} (${hangul.romanization})`,
        hint: hangul.mnemonic,
      });
      continue;
    }

    const vocab = VOCAB_BY_ID.get(id);
    if (vocab) {
      cards.push({
        id: vocab.id,
        kind: 'vocab',
        promptVi: vocab.meaning,
        targetKorean: vocab.korean,
        reading: vocab.viReading
          ? `${vocab.viReading} (${vocab.romanization})`
          : vocab.romanization,
        hint: vocab.topic,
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
    () => buildReviewDeck(progress.learnedIds),
    [progress.learnedIds]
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
      return { learnedIds, masteredReviewIds };
    });
  }, []);

  const addStarterPack = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      learnedIds: uniqueStrings([...prev.learnedIds, ...STARTER_IDS]),
    }));
  }, []);

  const markReviewMastered = useCallback((id: string, mastered = true) => {
    setProgress((prev) => {
      const masteredReviewIds = mastered
        ? uniqueStrings([...prev.masteredReviewIds, id])
        : prev.masteredReviewIds.filter((item) => item !== id);
      return { ...prev, masteredReviewIds };
    });
  }, []);

  const isLearned = useCallback((id: string) => learnedSet.has(id), [learnedSet]);
  const isReviewMastered = useCallback((id: string) => masteredSet.has(id), [masteredSet]);

  return {
    learnedIds: progress.learnedIds,
    masteredReviewIds: progress.masteredReviewIds,
    reviewDeck,
    toggleLearned,
    addStarterPack,
    markReviewMastered,
    isLearned,
    isReviewMastered,
  };
}
