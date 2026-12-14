import { describe, expect, it } from 'vitest';
import { VOCAB_ITEMS, VOCAB_TOPICS } from '../vocab';

describe('VOCAB_ITEMS dataset integrity', () => {
  it('has at least 100 vocabulary items for every topic', () => {
    const counts = new Map<string, number>();
    for (const item of VOCAB_ITEMS) {
      counts.set(item.topic, (counts.get(item.topic) ?? 0) + 1);
    }

    for (const topic of VOCAB_TOPICS) {
      expect(counts.get(topic) ?? 0, `Topic "${topic}" count`).toBeGreaterThanOrEqual(100);
    }
  });

  it('has unique IDs, non-empty fields, and no duplicate Korean words per topic', () => {
    const seenIds = new Set<string>();
    const seenByTopic = new Map<string, Set<string>>();

    for (const item of VOCAB_ITEMS) {
      expect(item.id.trim().length).toBeGreaterThan(0);
      expect(seenIds.has(item.id), `Duplicate id: ${item.id}`).toBe(false);
      seenIds.add(item.id);

      expect(item.korean.trim().length, `Empty korean on ${item.id}`).toBeGreaterThan(0);
      expect(item.romanization.trim().length, `Empty romanization on ${item.id}`).toBeGreaterThan(0);
      expect(item.meaning.trim().length, `Empty meaning on ${item.id}`).toBeGreaterThan(0);
      expect(item.example?.trim().length ?? 0, `Empty example on ${item.id}`).toBeGreaterThan(0);
      expect(
        item.exampleMeaning?.trim().length ?? 0,
        `Empty exampleMeaning on ${item.id}`
      ).toBeGreaterThan(0);

      let topicWords = seenByTopic.get(item.topic);
      if (!topicWords) {
        topicWords = new Set<string>();
        seenByTopic.set(item.topic, topicWords);
      }
      expect(
        topicWords.has(item.korean),
        `Duplicate korean "${item.korean}" in topic "${item.topic}" (${item.id})`
      ).toBe(false);
      topicWords.add(item.korean);
    }
  });
});
