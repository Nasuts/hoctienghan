import {
  FINAL_CONSONANTS,
  HANGUL_CHARS,
  INITIAL_CONSONANTS,
  MEDIAL_VOWELS,
} from '../data/hangul';
import { VOCAB_ITEMS } from '../data/vocab';
import type { ReviewCard, SrsEntry } from '../types/learning';
import { decomposeHangul, isPureHangulSyllables } from './hangulComposer';

export type QuestionKind = 'listen-choice' | 'jamo-build' | 'cloze' | 'meaning-choice';

export interface ChoiceOption {
  label: string;
  value: string;
}

export interface JamoTile {
  id: string;
  jamo: string;
  role: 'initial' | 'medial' | 'final';
  index: number;
}

export interface ReviewQuestion {
  card: ReviewCard;
  kind: QuestionKind;
  options?: ChoiceOption[];
  clozeSentence?: string;
  clozeMeaning?: string;
  jamoTiles?: JamoTile[];
}

export interface SelectSessionOptions {
  mode: 'standard' | 'quick';
  topic?: string;
  limit?: number;
  now?: number;
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Selects cards for a review session:
 * - Standard mode: up to `limit` (default 12), targeting ~65% due/lapsed and ~35% new, backfilling from remaining buckets.
 * - Quick mode: all prioritized cards (due -> new -> future) for timed rapid review.
 */
export function selectSessionCards(
  deck: ReviewCard[],
  srsSchedule: Record<string, SrsEntry>,
  options: SelectSessionOptions
): ReviewCard[] {
  const { mode, topic, limit = 12, now = Date.now() } = options;

  const filtered =
    topic && topic !== 'all'
      ? deck.filter((c) => (c.topic || c.hint || 'Khác') === topic)
      : deck;

  if (filtered.length === 0) return [];

  const due: ReviewCard[] = [];
  const fresh: ReviewCard[] = [];
  const future: ReviewCard[] = [];

  for (const card of filtered) {
    const entry = srsSchedule[card.id];
    if (!entry) {
      fresh.push(card);
    } else if (entry.nextReviewAt <= now) {
      due.push(card);
    } else {
      future.push(card);
    }
  }

  // Sort due cards: higher lapses first, then oldest nextReviewAt
  due.sort((a, b) => {
    const ea = srsSchedule[a.id];
    const eb = srsSchedule[b.id];
    const lapseDiff = (eb?.lapses ?? 0) - (ea?.lapses ?? 0);
    if (lapseDiff !== 0) return lapseDiff;
    return (ea?.nextReviewAt ?? 0) - (eb?.nextReviewAt ?? 0);
  });

  future.sort((a, b) => (srsSchedule[a.id]?.nextReviewAt ?? 0) - (srsSchedule[b.id]?.nextReviewAt ?? 0));

  const shuffledFresh = shuffle(fresh);

  if (mode === 'quick') {
    return [...due, ...shuffledFresh, ...future];
  }

  const targetCount = Math.min(limit, filtered.length);
  const targetDue = Math.round(targetCount * 0.65);
  const pickedDue = due.slice(0, targetDue);
  const remainingSlots = targetCount - pickedDue.length;
  const pickedFresh = shuffledFresh.slice(0, remainingSlots);

  const pickedIds = new Set([...pickedDue, ...pickedFresh].map((c) => c.id));
  const result = [...pickedDue, ...pickedFresh];

  // Backfill if either bucket came up short
  if (result.length < targetCount) {
    const extras = [...due.slice(pickedDue.length), ...shuffledFresh.slice(pickedFresh.length), ...future];
    for (const card of extras) {
      if (result.length >= targetCount) break;
      if (!pickedIds.has(card.id)) {
        pickedIds.add(card.id);
        result.push(card);
      }
    }
  }

  return shuffle(result);
}

function buildChoiceOptions(card: ReviewCard, deck: ReviewCard[]): ChoiceOption[] {
  const seen = new Set<string>([card.targetKorean]);
  const distractors: string[] = [];

  // Prefer same-kind cards from the user's deck first
  const deckPool = shuffle(deck.filter((c) => c.id !== card.id && c.kind === card.kind));
  for (const item of deckPool) {
    if (distractors.length >= 3) break;
    if (!seen.has(item.targetKorean)) {
      seen.add(item.targetKorean);
      distractors.push(item.targetKorean);
    }
  }

  // Fallback to global dataset if deck has < 4 items
  if (distractors.length < 3) {
    const globalPool =
      card.kind === 'hangul'
        ? shuffle(HANGUL_CHARS.map((h) => h.char))
        : shuffle(VOCAB_ITEMS.map((v) => v.korean));
    for (const text of globalPool) {
      if (distractors.length >= 3) break;
      if (!seen.has(text)) {
        seen.add(text);
        distractors.push(text);
      }
    }
  }

  const allValues = shuffle([card.targetKorean, ...distractors]);
  return allValues.map((value) => ({ label: value, value }));
}

function buildJamoTiles(targetKorean: string): JamoTile[] {
  const tiles: JamoTile[] = [];
  const chars = [...targetKorean.trim()];
  let seq = 0;

  for (const ch of chars) {
    const parts = decomposeHangul(ch);
    if (!parts) continue;
    const init = INITIAL_CONSONANTS[parts.initialIdx];
    const med = MEDIAL_VOWELS[parts.medialIdx];
    if (init) {
      tiles.push({ id: `t-${seq++}`, jamo: init.jamo, role: 'initial', index: init.index });
    }
    if (med) {
      tiles.push({ id: `t-${seq++}`, jamo: med.jamo, role: 'medial', index: med.index });
    }
    if (parts.finalIdx > 0) {
      const fin = FINAL_CONSONANTS.find((f) => f.index === parts.finalIdx);
      if (fin && fin.jamo) {
        tiles.push({ id: `t-${seq++}`, jamo: fin.jamo, role: 'final', index: fin.index });
      }
    }
  }

  // Add 3 distractor jamo tiles (mix of initials and medials)
  const extraInitials = shuffle(INITIAL_CONSONANTS).slice(0, 2);
  const extraMedials = shuffle(MEDIAL_VOWELS).slice(0, 1);
  for (const init of extraInitials) {
    tiles.push({ id: `d-${seq++}`, jamo: init.jamo, role: 'initial', index: init.index });
  }
  for (const med of extraMedials) {
    tiles.push({ id: `d-${seq++}`, jamo: med.jamo, role: 'medial', index: med.index });
  }

  return shuffle(tiles);
}

export function canUseCloze(card: ReviewCard): boolean {
  return Boolean(
    card.kind === 'vocab' &&
      card.example &&
      card.targetKorean &&
      card.example.includes(card.targetKorean)
  );
}

export function canUseJamoBuild(card: ReviewCard): boolean {
  return card.kind === 'vocab' && isPureHangulSyllables(card.targetKorean, 1, 3);
}

/**
 * Builds a concrete ReviewQuestion for a given card and QuestionKind, falling back cleanly if ineligible.
 */
export function buildReviewQuestion(
  card: ReviewCard,
  deck: ReviewCard[],
  requestedKind: QuestionKind
): ReviewQuestion {
  let kind = requestedKind;
  if (kind === 'cloze' && !canUseCloze(card)) {
    kind = 'meaning-choice';
  }
  if (kind === 'jamo-build' && !canUseJamoBuild(card)) {
    kind = 'listen-choice';
  }

  if (kind === 'cloze' && card.example) {
    return {
      card,
      kind: 'cloze',
      clozeSentence: card.example.replace(card.targetKorean, '____'),
      clozeMeaning: card.exampleMeaning,
      options: buildChoiceOptions(card, deck),
    };
  }

  if (kind === 'jamo-build') {
    return {
      card,
      kind: 'jamo-build',
      jamoTiles: buildJamoTiles(card.targetKorean),
    };
  }

  return {
    card,
    kind,
    options: buildChoiceOptions(card, deck),
  };
}

/**
 * Assigns a balanced rotation of question kinds across all cards in a session.
 */
export function assignSessionQuestions(
  cards: ReviewCard[],
  deck: ReviewCard[],
  mode: 'standard' | 'quick'
): ReviewQuestion[] {
  const standardRotation: QuestionKind[] = [
    'listen-choice',
    'jamo-build',
    'cloze',
    'meaning-choice',
  ];
  const quickRotation: QuestionKind[] = ['listen-choice', 'meaning-choice'];

  return cards.map((card, index) => {
    const rotation = mode === 'quick' ? quickRotation : standardRotation;
    const preferred = rotation[index % rotation.length];
    return buildReviewQuestion(card, deck, preferred);
  });
}
