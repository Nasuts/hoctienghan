import type { VocabItem } from '../../types/learning';

export type VocabPackRow = [
  id: string,
  korean: string,
  romanization: string,
  meaning: string,
  example: string,
  exampleMeaning: string,
];

export function buildPackItems(
  topic: string,
  rows: VocabPackRow[]
): Omit<VocabItem, 'level'>[] {
  return rows.map(([id, korean, romanization, meaning, example, exampleMeaning]) => ({
    id,
    korean,
    romanization,
    meaning,
    topic,
    example,
    exampleMeaning,
  }));
}
