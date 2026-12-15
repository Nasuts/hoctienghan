const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function stripTags(value?: string | null): string {
  if (!value) return '';
  return value.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function parseNaverPayload(raw: unknown) {
  if (!raw || typeof raw !== 'object') return [];
  const root = raw as Record<string, unknown>;
  const searchResultMap = root.searchResultMap as Record<string, unknown> | undefined;
  const listMap = searchResultMap?.searchResultListMap as Record<string, unknown> | undefined;
  const wordGroup = listMap?.WORD as Record<string, unknown> | undefined;
  const items = Array.isArray(wordGroup?.items) ? (wordGroup.items as Record<string, unknown>[]) : [];

  const entries = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const word = stripTags((item.handleEntry as string) || (item.expEntry as string));
    if (!word) continue;

    const collectors = Array.isArray(item.meansCollector)
      ? (item.meansCollector as Record<string, unknown>[])
      : [];

    const meanings = [];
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

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(req.url);
  const query = (url.searchParams.get('q') ?? '').trim();

  if (!query) {
    return Response.json({ query: '', source: 'naver', entries: [] }, { headers: CORS_HEADERS });
  }

  const naverUrl = `https://korean.dict.naver.com/api3/kovi/search?query=${encodeURIComponent(
    query
  )}&m=mobile&lang=vi&shouldSearchVlive=true`;

  try {
    const upstream = await fetch(naverUrl, {
      headers: {
        accept: 'application/json, text/javascript, */*; q=0.01',
        'accept-language': 'vi,en;q=0.9',
        'alldict-locale': 'vi',
        referer: 'https://korean.dict.naver.com/kovidict/',
        'x-requested-with': 'XMLHttpRequest',
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
      },
    });

    if (!upstream.ok) {
      return Response.json(
        { error: `Naver returned ${upstream.status}`, entries: [] },
        { status: 502, headers: CORS_HEADERS }
      );
    }

    const raw = await upstream.json();
    const entries = parseNaverPayload(raw);
    return Response.json({ query, source: 'naver', entries }, { headers: CORS_HEADERS });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : 'Naver proxy error', entries: [] },
      { status: 502, headers: CORS_HEADERS }
    );
  }
}
