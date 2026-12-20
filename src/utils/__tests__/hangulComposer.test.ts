import { describe, expect, it } from 'vitest';
import { composeHangul, getSyllableReading } from '../hangulComposer';
import {
  FINAL_CONSONANTS,
  HANGUL_CHARS,
  INITIAL_CONSONANTS,
  MEDIAL_VOWELS,
} from '../../data/hangul';
import { VOCAB_ITEMS, VOCAB_TOPICS } from '../../data/vocab';
import { GRAMMAR_EXAM_SETS, GRAMMAR_QUESTIONS } from '../../data/grammarQuiz';

describe('hangulComposer', () => {
  it('composes basic Hangul syllables from Choseong, Jungseong, and optional Jongseong indices', () => {
    expect(composeHangul(0, 0)).toBe('가');
    expect(composeHangul(18, 0, 4)).toBe('한');
    expect(composeHangul(0, 18, 8)).toBe('글');
    expect(composeHangul(11, 20, 21)).toBe('잉');
  });

  it('returns empty string for out-of-range or non-integer indices', () => {
    expect(composeHangul(-1, 0)).toBe('');
    expect(composeHangul(19, 0)).toBe('');
    expect(composeHangul(0, -1)).toBe('');
    expect(composeHangul(0, 21)).toBe('');
    expect(composeHangul(0, 0, -1)).toBe('');
    expect(composeHangul(0, 0, 28)).toBe('');
    expect(composeHangul(0.5, 0)).toBe('');
  });

  it('formats combined syllable romanization cleanly', () => {
    expect(getSyllableReading('g', 'a')).toBe('ga');
    expect(getSyllableReading('h', 'a', 'n')).toBe('han');
    expect(getSyllableReading('', 'a')).toBe('a');
    expect(getSyllableReading('b', 'a', 'p')).toBe('bap');
  });
});

describe('hangul dataset', () => {
  it('contains all 40 Hangul characters across the 4 groups with Vietnamese guides', () => {
    expect(HANGUL_CHARS.length).toBeGreaterThanOrEqual(40);
    expect(HANGUL_CHARS).toHaveLength(40);

    const counts = HANGUL_CHARS.reduce<Record<string, number>>((acc, item) => {
      acc[item.group] = (acc[item.group] ?? 0) + 1;
      return acc;
    }, {});

    expect(counts['basic-consonant']).toBe(10);
    expect(counts['aspirated-consonant']).toBe(4);
    expect(counts['double-consonant']).toBe(5);
    expect(counts['basic-vowel']).toBe(10);
    expect(counts['compound-vowel']).toBe(11);

    const ids = new Set(HANGUL_CHARS.map((c) => c.id));
    expect(ids.size).toBe(HANGUL_CHARS.length);
    for (const item of HANGUL_CHARS) {
      expect(item.char.trim().length).toBe(1);
      expect(item.viReading.trim().length).toBeGreaterThan(0);
      expect(item.mnemonic.trim().length).toBeGreaterThan(0);
    }
  });

  it('provides full Unicode Jamo tables aligned with composeHangul indices', () => {
    expect(INITIAL_CONSONANTS).toHaveLength(19);
    expect(MEDIAL_VOWELS).toHaveLength(21);
    expect(FINAL_CONSONANTS).toHaveLength(28);

    const giyeok = INITIAL_CONSONANTS.find((c) => c.jamo === 'ㄱ');
    const hieut = INITIAL_CONSONANTS.find((c) => c.jamo === 'ㅎ');
    const a = MEDIAL_VOWELS.find((v) => v.jamo === 'ㅏ');
    const eu = MEDIAL_VOWELS.find((v) => v.jamo === 'ㅡ');
    const nieunFinal = FINAL_CONSONANTS.find((f) => f.jamo === 'ㄴ');
    const rieulFinal = FINAL_CONSONANTS.find((f) => f.jamo === 'ㄹ');

    expect(giyeok && a && composeHangul(giyeok.index, a.index)).toBe('가');
    expect(hieut && a && nieunFinal && composeHangul(hieut.index, a.index, nieunFinal.index)).toBe('한');
    expect(giyeok && eu && rieulFinal && composeHangul(giyeok.index, eu.index, rieulFinal.index)).toBe('글');
  });
});

describe('vocabulary dataset', () => {
  it('contains 25 TOPIK 1-6 topics and at least 2500 unique vocabulary items', () => {
    expect(VOCAB_TOPICS).toHaveLength(25);
    expect(VOCAB_ITEMS.length).toBeGreaterThanOrEqual(2500);

    const ids = new Set(VOCAB_ITEMS.map((v) => v.id));
    expect(ids.size).toBe(VOCAB_ITEMS.length);

    for (const topic of VOCAB_TOPICS) {
      expect(VOCAB_ITEMS.some((item) => item.topic === topic)).toBe(true);
    }
    for (const item of VOCAB_ITEMS) {
      expect(VOCAB_TOPICS).toContain(item.topic);
      expect(item.level).toBeGreaterThanOrEqual(1);
      expect(item.level).toBeLessThanOrEqual(6);
      expect(item.korean.trim().length).toBeGreaterThan(0);
      expect(item.romanization.trim().length).toBeGreaterThan(0);
      expect(item.meaning.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('grammar quiz dataset', () => {
  it('has 8 exam sets and at least 120 unique questions covering TOPIK 1-6', () => {
    expect(GRAMMAR_EXAM_SETS).toHaveLength(8);
    expect(GRAMMAR_QUESTIONS.length).toBeGreaterThanOrEqual(120);
    const ids = new Set(GRAMMAR_QUESTIONS.map((q) => q.id));
    expect(ids.size).toBe(GRAMMAR_QUESTIONS.length);
    for (const setItem of GRAMMAR_EXAM_SETS) {
      expect(GRAMMAR_QUESTIONS.filter((q) => q.setId === setItem.id).length).toBeGreaterThanOrEqual(12);
    }
    for (let lvl = 1; lvl <= 6; lvl++) {
      expect(GRAMMAR_QUESTIONS.some((q) => q.level === lvl)).toBe(true);
    }
    for (const q of GRAMMAR_QUESTIONS) {
      expect(q.question).toContain('___');
      expect(q.options).toHaveLength(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThanOrEqual(3);
    }
  });
});
