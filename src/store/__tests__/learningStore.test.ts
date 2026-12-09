import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  PROGRESS_STORAGE_KEY,
  buildReviewDeck,
  loadProgress,
  saveProgress,
  useLearningStore,
} from '../useLearningStore';

describe('learningStore pure helpers', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('uses the expected storage key', () => {
    expect(PROGRESS_STORAGE_KEY).toBe('hangul_studio_progress_v1');
  });

  it('returns empty default state when localStorage is empty or contains corrupted JSON', () => {
    expect(loadProgress()).toEqual({ learnedIds: [], masteredReviewIds: [] });

    window.localStorage.setItem(PROGRESS_STORAGE_KEY, '{not-valid-json');
    expect(loadProgress()).toEqual({ learnedIds: [], masteredReviewIds: [] });

    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ learnedIds: 'bad', masteredReviewIds: [123, 'hangul-a'] })
    );
    expect(loadProgress()).toEqual({
      learnedIds: [],
      masteredReviewIds: ['hangul-a'],
    });
  });

  it('saves and loads deduplicated progress cleanly', () => {
    saveProgress({
      learnedIds: ['hangul-a', 'vocab-ne', 'hangul-a'],
      masteredReviewIds: ['hangul-a'],
    });

    expect(loadProgress()).toEqual({
      learnedIds: ['hangul-a', 'vocab-ne'],
      masteredReviewIds: ['hangul-a'],
    });
  });

  it('buildReviewDeck maps learned Hangul and vocab IDs into Vietnamese-front ReviewCards', () => {
    const deck = buildReviewDeck(['hangul-g', 'vocab-annyeonghaseyo', 'unknown-id']);

    expect(deck).toHaveLength(2);

    expect(deck[0]).toMatchObject({
      id: 'hangul-g',
      kind: 'hangul',
      targetKorean: 'ㄱ',
    });
    expect(deck[0].promptVi.length).toBeGreaterThan(0);
    expect(deck[0].promptVi).not.toContain('ㄱ');
    expect(deck[0].reading.length).toBeGreaterThan(0);

    expect(deck[1]).toEqual({
      id: 'vocab-annyeonghaseyo',
      kind: 'vocab',
      promptVi: 'Xin chào',
      targetKorean: '안녕하세요',
      reading: 'an-nhơng-ha-sê-yô (annyeonghaseyo)',
      hint: 'Chào hỏi',
    });
  });
});

describe('useLearningStore hook', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('toggles learned items, builds reviewDeck, marks review mastered, and persists to localStorage', () => {
    const { result } = renderHook(() => useLearningStore());

    expect(result.current.learnedIds).toEqual([]);
    expect(result.current.reviewDeck).toEqual([]);

    act(() => {
      result.current.toggleLearned('hangul-a');
      result.current.toggleLearned('vocab-bap');
    });

    expect(result.current.isLearned('hangul-a')).toBe(true);
    expect(result.current.isLearned('vocab-bap')).toBe(true);
    expect(result.current.reviewDeck).toHaveLength(2);

    act(() => {
      result.current.markReviewMastered('vocab-bap');
    });

    expect(result.current.isReviewMastered('vocab-bap')).toBe(true);
    expect(loadProgress()).toEqual({
      learnedIds: ['hangul-a', 'vocab-bap'],
      masteredReviewIds: ['vocab-bap'],
    });

    act(() => {
      result.current.toggleLearned('hangul-a');
    });
    expect(result.current.isLearned('hangul-a')).toBe(false);
    expect(result.current.reviewDeck.map((c) => c.id)).toEqual(['vocab-bap']);
  });

  it('adds 5 beginner starter items without duplicating existing learned items', () => {
    saveProgress({
      learnedIds: ['vocab-annyeonghaseyo'],
      masteredReviewIds: [],
    });

    const { result } = renderHook(() => useLearningStore());

    act(() => {
      result.current.addStarterPack();
    });

    expect(result.current.learnedIds.length).toBeGreaterThanOrEqual(5);
    expect(new Set(result.current.learnedIds).size).toBe(result.current.learnedIds.length);
    expect(result.current.reviewDeck.length).toBe(result.current.learnedIds.length);
  });
});
