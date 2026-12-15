import { parseNaverDictResponse } from '../../src/utils/naverDict';

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const query = (url.searchParams.get('q') ?? '').trim();

  if (!query) {
    return Response.json({ query: '', source: 'naver', entries: [] });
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
        { status: 502 }
      );
    }

    const raw = await upstream.json();
    const entries = parseNaverDictResponse(raw);
    return Response.json({ query, source: 'naver', entries });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : 'Naver proxy error', entries: [] },
      { status: 502 }
    );
  }
}
