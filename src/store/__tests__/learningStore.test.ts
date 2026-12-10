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
    expect(loadProgress()).toEqual({ learnedIds: [], masteredReviewIds: [], customWords: [], overrides: {}, targetTopik: 3, srsSchedule: {}, notes: {} });

    window.localStorage.setItem(PROGRESS_STORAGE_KEY, '{not-valid-json');
    expect(loadProgress()).toEqual({ learnedIds: [], masteredReviewIds: [], customWords: [], overrides: {}, targetTopik: 3, srsSchedule: {}, notes: {} });

    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ learnedIds: 'bad', masteredReviewIds: [123, 'hangul-a'], targetTopik: 99 })
    );
    expect(loadProgress()).toEqual({
      learnedIds: [],
      masteredReviewIds: ['hangul-a'],
      customWords: [],
      overrides: {},
      targetTopik: 3,
      srsSchedule: {},
      notes: {},
    });
  });

  it('saves and loads deduplicated progress cleanly', () => {
    saveProgress({
      learnedIds: ['hangul-a', 'vocab-ne', 'hangul-a'],
      masteredReviewIds: ['hangul-a'],
      customWords: [],
      overrides: {},
      targetTopik: 4,
    });

    expect(loadProgress()).toEqual({
      learnedIds: ['hangul-a', 'vocab-ne'],
      masteredReviewIds: ['hangul-a'],
      customWords: [],
      overrides: {},
      targetTopik: 4,
      srsSchedule: {},
      notes: {},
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
      reading: 'annyeonghaseyo',
      viReading: 'an-nhơng-ha-sê-yô',
      topic: 'Chào hỏi',
      example: '안녕하세요, 만나서 반갑습니다.',
      exampleMeaning: 'Xin chào, rất vui được gặp bạn.',
      hint: 'Chào hỏi',
      level: 1,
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
    expect(loadProgress()).toMatchObject({
      learnedIds: ['hangul-a', 'vocab-bap'],
      masteredReviewIds: ['vocab-bap'],
      customWords: [],
      overrides: {},
      targetTopik: 3,
    });
    expect(loadProgress().srsSchedule?.['vocab-bap']?.stage).toBe(0);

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
      customWords: [],
      overrides: {},
    });

    const { result } = renderHook(() => useLearningStore());

    act(() => {
      result.current.addStarterPack();
    });

    expect(result.current.learnedIds.length).toBeGreaterThanOrEqual(5);
    expect(new Set(result.current.learnedIds).size).toBe(result.current.learnedIds.length);
    expect(result.current.reviewDeck.length).toBe(result.current.learnedIds.length);
  });

  it('adds custom words, updates built-in or custom items, and removes items from deck', () => {
    const { result } = renderHook(() => useLearningStore());

    act(() => {
      result.current.addStarterPack();
      result.current.addCustomWord({
        targetKorean: '사랑해',
        promptVi: 'Anh yêu em',
        reading: 'sa-rang-hae',
      });
    });

    expect(result.current.reviewDeck).toHaveLength(6);
    const customCard = result.current.reviewDeck.find((c) => c.isCustom);
    expect(customCard?.targetKorean).toBe('사랑해');

    act(() => {
      result.current.updateDeckItem('vocab-bap', {
        targetKorean: '밥',
        promptVi: 'Cơm trắng',
        reading: 'bap',
      });
      if (customCard) {
        result.current.updateDeckItem(customCard.id, {
          targetKorean: '사랑해요',
          promptVi: 'Tôi yêu bạn',
          reading: 'sa-rang-hae-yo',
        });
      }
    });

    expect(result.current.reviewDeck.find((c) => c.id === 'vocab-bap')?.promptVi).toBe('Cơm trắng');
    expect(result.current.reviewDeck.find((c) => c.isCustom)?.targetKorean).toBe('사랑해요');

    act(() => {
      if (customCard) result.current.removeFromDeck(customCard.id);
      result.current.removeFromDeck('vocab-bap');
    });

    expect(result.current.reviewDeck.some((c) => c.id === 'vocab-bap')).toBe(false);
    expect(result.current.reviewDeck.some((c) => c.isCustom)).toBe(false);
  });

  it('exports and imports progress JSON safely', () => {
    const { result } = renderHook(() => useLearningStore());
    act(() => {
      result.current.addStarterPack();
      result.current.setTargetTopik(4);
    });

    const exported = result.current.exportProgressJson();
    window.localStorage.clear();

    const { result: fresh } = renderHook(() => useLearningStore());
    expect(fresh.current.learnedIds).toEqual([]);

    let res: { ok: boolean; message: string } = { ok: false, message: '' };
    act(() => {
      res = fresh.current.importProgressJson(exported);
    });
    expect(res.ok).toBe(true);
    expect(fresh.current.learnedIds).toHaveLength(5);
    expect(fresh.current.targetTopik).toBe(4);

    act(() => {
      res = fresh.current.importProgressJson('{bad json');
    });
    expect(res.ok).toBe(false);
  });

  it('schedules SRS intervals when marking cards mastered and resets when unmarked', () => {
    const { result } = renderHook(() => useLearningStore());
    act(() => {
      result.current.addStarterPack();
      result.current.markReviewMastered('vocab-ne', true);
    });

    const first = result.current.srsSchedule['vocab-ne'];
    expect(first?.stage).toBe(0);
    expect(first?.nextReviewAt).toBeGreaterThan(Date.now());

    act(() => {
      result.current.markReviewMastered('vocab-ne', true);
    });
    expect(result.current.srsSchedule['vocab-ne']?.stage).toBe(1);

    act(() => {
      result.current.markReviewMastered('vocab-ne', false);
    });
    expect(result.current.srsSchedule['vocab-ne']).toBeUndefined();
  });

  it('recordReviewOutcome advances stage on clean and resets stage/increments lapses on assisted or wrong', () => {
    const { result } = renderHook(() => useLearningStore());
    act(() => {
      result.current.addStarterPack();
      result.current.recordReviewOutcome('vocab-ne', 'clean', 1_000_000);
    });

    expect(result.current.srsSchedule['vocab-ne']).toEqual({
      stage: 0,
      lapses: 0,
      nextReviewAt: 1_000_000 + 86_400_000,
    });
    expect(result.current.masteredReviewIds).toContain('vocab-ne');

    act(() => {
      result.current.recordReviewOutcome('vocab-ne', 'clean', 2_000_000);
    });
    expect(result.current.srsSchedule['vocab-ne']).toEqual({
      stage: 1,
      lapses: 0,
      nextReviewAt: 2_000_000 + 3 * 86_400_000,
    });

    act(() => {
      result.current.recordReviewOutcome('vocab-ne', 'assisted', 3_000_000);
    });
    expect(result.current.srsSchedule['vocab-ne']).toEqual({
      stage: 0,
      lapses: 1,
      nextReviewAt: 3_000_000,
    });
    expect(result.current.masteredReviewIds).not.toContain('vocab-ne');

    act(() => {
      result.current.recordReviewOutcome('vocab-ne', 'wrong', 4_000_000);
    });
    expect(result.current.srsSchedule['vocab-ne']).toEqual({
      stage: 0,
      lapses: 2,
      nextReviewAt: 4_000_000,
    });
  });

  it('setCardNote saves, trims, deletes empty notes, and persists in export/import', () => {
    const { result } = renderHook(() => useLearningStore());
    act(() => {
      result.current.setCardNote('vocab-mul', '  Mường tượng nước chảy  ');
    });
    expect(result.current.notes['vocab-mul']).toBe('Mường tượng nước chảy');

    const exported = result.current.exportProgressJson();
    window.localStorage.clear();

    const { result: fresh } = renderHook(() => useLearningStore());
    act(() => {
      fresh.current.importProgressJson(exported);
    });
    expect(fresh.current.notes['vocab-mul']).toBe('Mường tượng nước chảy');

    act(() => {
      fresh.current.setCardNote('vocab-mul', '   ');
    });
    expect(fresh.current.notes['vocab-mul']).toBeUndefined();
  });
});
