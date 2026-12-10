import { describe, expect, it } from 'vitest';
import { decomposeHangul, isPureHangulSyllables } from '../hangulComposer';
import {
  assignSessionQuestions,
  buildReviewQuestion,
  selectSessionCards,
} from '../reviewSession';
import type { ReviewCard, SrsEntry } from '../../types/learning';

function makeVocabCard(id: string, korean: string, meaning: string, overrides: Partial<ReviewCard> = {}): ReviewCard {
  return {
    id,
    kind: 'vocab',
    targetKorean: korean,
    promptVi: meaning,
    reading: korean,
    topic: 'Sinh hoạt',
    ...overrides,
  };
}

function makeHangulCard(id: string, jamo: string, reading: string): ReviewCard {
  return {
    id,
    kind: 'hangul',
    targetKorean: jamo,
    promptVi: `Chữ cái "${reading}"`,
    reading,
    topic: 'Chữ cái',
  };
}

describe('hangul decomposition helpers', () => {
  it('decomposes valid Hangul syllables into initial, medial, and final indices', () => {
    expect(decomposeHangul('가')).toEqual({ initialIdx: 0, medialIdx: 0, finalIdx: 0 });
    expect(decomposeHangul('한')).toEqual({ initialIdx: 18, medialIdx: 0, finalIdx: 4 });
    expect(decomposeHangul('글')).toEqual({ initialIdx: 0, medialIdx: 18, finalIdx: 8 });
  });

  it('returns null for standalone jamo, ASCII, or multi-char strings', () => {
    expect(decomposeHangul('ㄱ')).toBeNull();
    expect(decomposeHangul('a')).toBeNull();
    expect(decomposeHangul('가나')).toBeNull();
    expect(decomposeHangul('')).toBeNull();
  });

  it('detects pure Hangul syllable words within length bounds', () => {
    expect(isPureHangulSyllables('학교')).toBe(true);
    expect(isPureHangulSyllables('한국어')).toBe(true);
    expect(isPureHangulSyllables('안녕 하세요')).toBe(false);
    expect(isPureHangulSyllables('ㄱ')).toBe(false);
  });
});

describe('selectSessionCards', () => {
  it('mixes ~65% due cards (8) and ~35% new cards (4) for a 12-card standard session, prioritizing higher lapses', () => {
    const now = 10_000_000;
    const dueCards = Array.from({ length: 15 }, (_, i) =>
      makeVocabCard(`due-${i}`, `단어${i}`, `Từ ${i}`)
    );
    const newCards = Array.from({ length: 15 }, (_, i) =>
      makeVocabCard(`new-${i}`, `새말${i}`, `Mới ${i}`)
    );
    const srs: Record<string, SrsEntry> = {};
    dueCards.forEach((c, i) => {
      srs[c.id] = {
        stage: 0,
        nextReviewAt: now - (i + 1) * 1000,
        lapses: i === 14 ? 5 : i === 13 ? 3 : 0,
      };
    });

    const selected = selectSessionCards([...dueCards, ...newCards], srs, {
      mode: 'standard',
      now,
    });

    expect(selected).toHaveLength(12);
    const dueSelected = selected.filter((c) => c.id.startsWith('due-'));
    const newSelected = selected.filter((c) => c.id.startsWith('new-'));
    expect(dueSelected).toHaveLength(8);
    expect(newSelected).toHaveLength(4);
    expect(dueSelected.some((c) => c.id === 'due-14')).toBe(true);
    expect(dueSelected.some((c) => c.id === 'due-13')).toBe(true);
  });

  it('filters by topic when topic is provided and not all', () => {
    const deck = [
      makeVocabCard('v1', '학교', 'Trường học', { topic: 'Địa điểm' }),
      makeVocabCard('v2', '물', 'Nước', { topic: 'Đồ ăn & Đồ uống' }),
      makeVocabCard('v3', '집', 'Nhà', { topic: 'Địa điểm' }),
    ];
    const selected = selectSessionCards(deck, {}, { mode: 'standard', topic: 'Địa điểm' });
    expect(selected.map((c) => c.id).sort()).toEqual(['v1', 'v3']);
  });

  it('returns all prioritized cards in quick mode', () => {
    const now = 10_000_000;
    const deck = [
      makeVocabCard('future', '미래', 'Tương lai'),
      makeVocabCard('new', '오늘', 'Hôm nay'),
      makeVocabCard('due', '어제', 'Hôm qua'),
    ];
    const srs: Record<string, SrsEntry> = {
      future: { stage: 2, nextReviewAt: now + 86_400_000 },
      due: { stage: 0, nextReviewAt: now - 1000, lapses: 1 },
    };

    const selected = selectSessionCards(deck, srs, { mode: 'quick', now });
    expect(selected.map((c) => c.id)).toEqual(['due', 'new', 'future']);
  });
});

describe('buildReviewQuestion & assignSessionQuestions', () => {
  it('builds a cloze question masking targetKorean when example contains exact match', () => {
    const card = makeVocabCard('v-school', '학교', 'Trường học', {
      example: '저는 학교에 갑니다.',
      exampleMeaning: 'Tôi đi đến trường.',
    });
    const deck = [
      card,
      makeVocabCard('v-home', '집', 'Nhà'),
      makeVocabCard('v-water', '물', 'Nước'),
      makeVocabCard('v-rice', '밥', 'Cơm'),
    ];

    const q = buildReviewQuestion(card, deck, 'cloze');
    expect(q.kind).toBe('cloze');
    expect(q.clozeSentence).toBe('저는 ____에 갑니다.');
    expect(q.clozeMeaning).toBe('Tôi đi đến trường.');
    expect(q.options).toHaveLength(4);
    expect(q.options?.some((o) => o.value === '학교')).toBe(true);
  });

  it('falls back from cloze when verb is conjugated in example and never assigns jamo-build to hangul cards', () => {
    const conjugated = makeVocabCard('v-go', '가다', 'Đi', {
      example: '집에 가요.',
      exampleMeaning: 'Tôi về nhà.',
    });
    const hangul = makeHangulCard('h-g', 'ㄱ', 'g/k');
    const deck = [conjugated, hangul];

    const questions = assignSessionQuestions(deck, deck, 'standard');
    expect(questions).toHaveLength(2);
    const goQ = questions.find((q) => q.card.id === 'v-go');
    const hangulQ = questions.find((q) => q.card.id === 'h-g');

    expect(goQ?.kind).not.toBe('cloze');
    expect(['listen-choice', 'meaning-choice']).toContain(hangulQ?.kind);
  });

  it('generates 4 distinct options even when deck has fewer than 4 cards', () => {
    const tinyDeck = [makeVocabCard('v1', '물', 'Nước')];
    const q = buildReviewQuestion(tinyDeck[0], tinyDeck, 'meaning-choice');
    expect(q.options).toHaveLength(4);
    const values = new Set(q.options?.map((o) => o.value));
    expect(values.size).toBe(4);
    expect(values.has('물')).toBe(true);
  });

  it('only assigns listen-choice or meaning-choice in quick mode', () => {
    const cards = [
      makeVocabCard('v1', '학교', 'Trường học', { example: '학교에 갑니다.' }),
      makeVocabCard('v2', '물', 'Nước'),
      makeVocabCard('v3', '밥', 'Cơm'),
    ];
    const questions = assignSessionQuestions(cards, cards, 'quick');
    for (const q of questions) {
      expect(['listen-choice', 'meaning-choice']).toContain(q.kind);
    }
  });
});
