import { describe, expect, it } from 'vitest';
import { GRAMMAR_POINTS } from '../grammar';
import { GRAMMAR_DETAILS, GRAMMAR_IRREGULARS } from '../grammarDetails';

describe('GRAMMAR_POINTS', () => {
  it('has unique ids and valid core fields', () => {
    const ids = new Set<string>();
    for (const item of GRAMMAR_POINTS) {
      expect(ids.has(item.id), `duplicate id: ${item.id}`).toBe(false);
      ids.add(item.id);
      expect(item.pattern.trim().length).toBeGreaterThan(0);
      expect(item.title.trim().length).toBeGreaterThan(0);
      expect(item.meaning.trim().length).toBeGreaterThan(0);
      expect(item.usage.trim().length).toBeGreaterThan(0);
      expect(item.examples.length).toBeGreaterThanOrEqual(2);
      for (const ex of item.examples) {
        expect(ex.korean.trim().length).toBeGreaterThan(0);
        expect(ex.meaning.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('matches every GRAMMAR_DETAILS key to an existing grammar point', () => {
    const validIds = new Set(GRAMMAR_POINTS.map((item) => item.id));
    for (const id of Object.keys(GRAMMAR_DETAILS)) {
      expect(validIds.has(id), `orphan detail key: ${id}`).toBe(true);
    }
  });

  it('includes all 7 Korean irregular conjugation rules', () => {
    expect(GRAMMAR_IRREGULARS.map((r) => r.jamo)).toEqual(['ㅂ', 'ㄷ', 'ㄹ', 'ㅡ', '르', 'ㅅ', 'ㅎ']);
  });
});
