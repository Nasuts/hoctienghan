import { describe, expect, it } from 'vitest';
import { VOCAB_ITEMS } from '../vocab';
import { WORD_PARTS, getWordParts } from '../wordParts';

const VOCAB_BY_ID = new Map(VOCAB_ITEMS.map((v) => [v.id, v]));

describe('wordParts Sino-Korean and compound dataset', () => {
  it('contains at least 60 valid entries', () => {
    expect(Object.keys(WORD_PARTS).length).toBeGreaterThanOrEqual(60);
  });

  it('matches exact VOCAB_ITEMS IDs and concatenates back to vocab.korean', () => {
    for (const [id, parts] of Object.entries(WORD_PARTS)) {
      const vocab = VOCAB_BY_ID.get(id);
      expect(vocab, `Unknown vocab id: ${id}`).toBeDefined();
      expect(parts.length).toBeGreaterThanOrEqual(2);
      for (const part of parts) {
        expect(part.text.trim().length).toBeGreaterThan(0);
        expect(part.gloss.trim().length).toBeGreaterThan(0);
      }
      const joined = parts.map((p) => p.text).join('');
      expect(joined, `Parts for ${id} should join to ${vocab?.korean}`).toBe(vocab?.korean);
    }
  });

  it('getWordParts returns breakdown when present and undefined otherwise', () => {
    expect(getWordParts('vocab-hakgyo')?.length).toBe(2);
    expect(getWordParts('non-existent-id')).toBeUndefined();
  });
});
