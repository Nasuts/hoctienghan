import { GRAMMAR_POINTS } from '../data/grammar';
import { VOCAB_ITEMS } from '../data/vocab';
import { callGeminiJson, getFunctionsUrl, getSavedGeminiKey } from './aiClient';

export interface DictMeaning {
  meaning: string;
  exampleKorean?: string;
  exampleMeaning?: string;
}

export interface DictEntry {
  id: string;
  word: string;
  pronunciation?: string;
  hanja?: string;
  partOfSpeech?: string;
  sourceLabel?: string;
  meanings: DictMeaning[];
}

export interface DictSearchResult {
  query: string;
  source: 'naver' | 'local';
  entries: DictEntry[];
  warning?: string;
}

export const NAVER_DICT_HOME_URL = 'https://korean.dict.naver.com/kovidict/#/main';
export const KRDICT_HOME_URL = 'https://krdict.korean.go.kr/vie';
export const MIRINAE_HOME_URL = 'https://mirinae.io/';

export function getNaverDictUrl(query?: string): string {
  const trimmed = query?.trim();
  if (!trimmed) return NAVER_DICT_HOME_URL;
  return `https://korean.dict.naver.com/kovidict/#/search?query=${encodeURIComponent(trimmed)}`;
}

export function getKrdictUrl(query?: string): string {
  const trimmed = query?.trim();
  if (!trimmed) return KRDICT_HOME_URL;
  return `https://krdict.korean.go.kr/vie/dicSearch/search?mainSearchWord=${encodeURIComponent(trimmed)}`;
}

export function getMirinaeUrl(query?: string): string {
  const trimmed = query?.trim();
  if (!trimmed) return MIRINAE_HOME_URL;
  return `https://mirinae.io/#/explorer?ui=en&sentence=${encodeURIComponent(trimmed)}`;
}

function stripTags(value?: string | null): string {
  if (!value) return '';
  return value.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

export function parseNaverDictResponse(raw: unknown): DictEntry[] {
  if (!raw || typeof raw !== 'object') return [];
  const root = raw as Record<string, unknown>;
  const searchResultMap = root.searchResultMap as Record<string, unknown> | undefined;
  const listMap = searchResultMap?.searchResultListMap as Record<string, unknown> | undefined;
  const wordGroup = listMap?.WORD as Record<string, unknown> | undefined;
  const items = Array.isArray(wordGroup?.items) ? (wordGroup.items as Record<string, unknown>[]) : [];

  const entries: DictEntry[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const word = stripTags((item.handleEntry as string) || (item.expEntry as string));
    if (!word) continue;

    const collectors = Array.isArray(item.meansCollector)
      ? (item.meansCollector as Record<string, unknown>[])
      : [];

    const meanings: DictMeaning[] = [];
    let partOfSpeech = '';

    for (const col of collectors) {
      if (!partOfSpeech) {
        partOfSpeech = stripTags(
          (col.partOfSpeech2 as string) ||
            (col.partOfSpeechCode as string) ||
            (col.partOfSpeech as string)
        );
      }
      const rawMeans = Array.isArray(col.means) ? (col.means as Record<string, unknown>[]) : [];
      for (const m of rawMeans) {
        const meaning = stripTags(m.value as string);
        if (!meaning) continue;
        const exampleKorean = stripTags(m.exampleOri as string) || undefined;
        const exampleMeaning = stripTags(m.exampleTrans as string) || undefined;
        meanings.push({ meaning, exampleKorean, exampleMeaning });
      }
    }

    if (meanings.length === 0) continue;

    const phonetic = Array.isArray(item.phoneticSigns)
      ? stripTags((item.phoneticSigns[0] as Record<string, unknown> | undefined)?.sign as string)
      : '';

    entries.push({
      id: String(item.entryId || item.gdid || `naver-${i}`),
      word,
      pronunciation: phonetic || undefined,
      hanja: stripTags(item.expKanji as string) || undefined,
      partOfSpeech: partOfSpeech || undefined,
      sourceLabel: 'Naver Dict',
      meanings: meanings.slice(0, 6),
    });
  }

  return entries;
}

export function searchLocalDictionary(query: string): DictEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const vocabMatches: DictEntry[] = VOCAB_ITEMS.filter(
    (v) =>
      v.korean.toLowerCase().includes(q) ||
      v.meaning.toLowerCase().includes(q) ||
      v.romanization.toLowerCase().includes(q)
  )
    .slice(0, 12)
    .map((v) => ({
      id: `local-v-${v.id}`,
      word: v.korean,
      pronunciation: v.romanization,
      partOfSpeech: `TOPIK ${v.level} · ${v.topic}`,
      sourceLabel: 'Kho từ vựng',
      meanings: [
        {
          meaning: v.meaning,
          exampleKorean: v.example,
          exampleMeaning: v.exampleMeaning,
        },
      ],
    }));

  const grammarMatches: DictEntry[] = GRAMMAR_POINTS.filter(
    (g) =>
      g.pattern.toLowerCase().includes(q) ||
      g.title.toLowerCase().includes(q) ||
      g.meaning.toLowerCase().includes(q)
  )
    .slice(0, 5)
    .map((g) => ({
      id: `local-g-${g.id}`,
      word: g.pattern,
      partOfSpeech: `Ngữ pháp TOPIK ${g.level}`,
      sourceLabel: 'Kho ngữ pháp',
      meanings: [
        {
          meaning: `${g.title} — ${g.meaning}`,
          exampleKorean: g.examples[0]?.korean,
          exampleMeaning: g.examples[0]?.meaning,
        },
      ],
    }));

  return [...vocabMatches, ...grammarMatches];
}

export async function searchDictionary(query: string): Promise<DictSearchResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { query: '', source: 'local', entries: [] };
  }

  try {
    const res = await fetch(`${getFunctionsUrl('dict')}?q=${encodeURIComponent(trimmed)}`);
    if (res.ok) {
      const data = (await res.json()) as { entries?: DictEntry[]; source?: 'naver' | 'local' };
      if (Array.isArray(data.entries) && data.entries.length > 0) {
        return {
          query: trimmed,
          source: data.source ?? 'naver',
          entries: data.entries,
        };
      }
    }
  } catch {
    // Fallback to local dictionary below
  }

  const localEntries = searchLocalDictionary(trimmed);
  if (localEntries.length > 0) {
    return {
      query: trimmed,
      source: 'local',
      entries: localEntries,
      warning: 'Đang hiển thị từ kho nội bộ (Naver proxy chỉ chạy trên Netlify/local).',
    };
  }

  if (getSavedGeminiKey()) {
    try {
      const aiData = await callGeminiJson<{ entries: DictEntry[] }>(
        `Bạn là từ điển Hàn-Việt chuẩn xác (như Naver Dictionary). Hãy tra từ "${trimmed}" (có thể là tiếng Hàn hoặc tiếng Việt) và trả về JSON:
{
  "entries": [
    {
      "id": "ai-1",
      "word": "<từ tiếng Hàn>",
      "pronunciation": "<phiên âm>",
      "partOfSpeech": "<từ loại tiếng Việt>",
      "sourceLabel": "AI Từ điển",
      "meanings": [
        {
          "meaning": "<nghĩa tiếng Việt>",
          "exampleKorean": "<1 câu ví dụ tiếng Hàn>",
          "exampleMeaning": "<dịch tiếng Việt>"
        }
      ]
    }
  ]
}`,
        0.2
      );
      if (Array.isArray(aiData.entries) && aiData.entries.length > 0) {
        return {
          query: trimmed,
          source: 'local',
          entries: aiData.entries,
          warning: 'Đang dùng AI Từ điển (do GitHub Pages không chạy được proxy Naver).',
        };
      }
    } catch {
      // Fall through to empty local result
    }
  }

  return {
    query: trimmed,
    source: 'local',
    entries: [],
  };
}
