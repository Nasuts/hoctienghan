import { describe, expect, it } from 'vitest';
import { parseNaverDictResponse } from '../naverDict';

describe('parseNaverDictResponse', () => {
  it('extracts word, part of speech, meanings, and examples cleanly', () => {
    const raw = {
      searchResultMap: {
        searchResultListMap: {
          WORD: {
            items: [
              {
                entryId: 'e1',
                handleEntry: '밥',
                expEntry: '<strong>밥</strong>',
                sourceDictnameKO: 'KOVI',
                meansCollector: [
                  {
                    partOfSpeech: '명사',
                    partOfSpeech2: 'Danh từ',
                    means: [
                      {
                        order: '1',
                        value: '<strong>cơm</strong>',
                        exampleOri: '<strong>밥</strong>을 먹다.',
                        exampleTrans: 'Ăn cơm.',
                      },
                      {
                        order: '2',
                        value: 'bữa ăn',
                        exampleOri: '',
                        exampleTrans: '',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        },
      },
    };

    const entries = parseNaverDictResponse(raw);
    expect(entries).toHaveLength(1);
    expect(entries[0].word).toBe('밥');
    expect(entries[0].partOfSpeech).toBe('Danh từ');
    expect(entries[0].meanings).toEqual([
      {
        meaning: 'cơm',
        exampleKorean: '밥을 먹다.',
        exampleMeaning: 'Ăn cơm.',
      },
      {
        meaning: 'bữa ăn',
        exampleKorean: undefined,
        exampleMeaning: undefined,
      },
    ]);
  });

  it('returns empty array for malformed or empty payload', () => {
    expect(parseNaverDictResponse(null)).toEqual([]);
    expect(parseNaverDictResponse({})).toEqual([]);
  });
});
