export type TabId = 'alphabet' | 'write' | 'builder' | 'vocab' | 'review';

export type TopikLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type HangulGroup =
  | 'basic-vowel'
  | 'compound-vowel'
  | 'basic-consonant'
  | 'aspirated-consonant'
  | 'double-consonant';

export interface HangulChar {
  id: string;
  char: string;
  group: HangulGroup;
  romanization: string;
  viReading: string;
  mnemonic: string;
  name?: string;
  exampleWord?: string;
  exampleMeaning?: string;
}

export interface VocabItem {
  id: string;
  korean: string;
  romanization: string;
  meaning: string;
  topic: string;
  level: TopikLevel;
  viReading?: string;
  example?: string;
  exampleMeaning?: string;
}

export interface ReviewCard {
  id: string;
  kind: 'hangul' | 'vocab';
  promptVi: string;
  targetKorean: string;
  reading: string;
  hint?: string;
  level?: TopikLevel;
  isCustom?: boolean;
}

export interface CustomReviewItem {
  id: string;
  targetKorean: string;
  promptVi: string;
  reading: string;
  hint?: string;
}

export interface ReviewItemPatch {
  targetKorean: string;
  promptVi: string;
  reading: string;
  hint?: string;
}

export interface SrsEntry {
  stage: number;
  nextReviewAt: number;
}

export interface HandwritingResult {
  score: number;
  passed: boolean;
  coverage: number;
  precision: number;
  feedback: string;
}

export interface GrammarPoint {
  id: string;
  pattern: string;
  title: string;
  level: TopikLevel;
  meaning: string;
  usage: string;
  examples: {
    korean: string;
    romanization: string;
    meaning: string;
  }[];
}
