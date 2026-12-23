import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const MALE_VOICE = 'ko-KR-InJoonNeural';
const FEMALE_VOICE = 'ko-KR-SunHiNeural';
const MAX_TEXT_LENGTH = 300;

function formatRate(raw: string | null): string {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return '+0%';
  const clamped = Math.min(1.5, Math.max(0.5, num));
  const pct = Math.round((clamped - 1) * 100);
  return `${pct >= 0 ? '+' : ''}${pct}%`;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(req.url);
  const text = (url.searchParams.get('text') ?? '').trim();
  if (!text) {
    return Response.json({ error: 'Missing text' }, { status: 400, headers: CORS_HEADERS });
  }
  if (text.length > MAX_TEXT_LENGTH) {
    return Response.json({ error: 'Text too long' }, { status: 400, headers: CORS_HEADERS });
  }

  const rate = formatRate(url.searchParams.get('rate'));
  const voice = url.searchParams.get('voice') === 'female' ? FEMALE_VOICE : MALE_VOICE;
  const tts = new MsEdgeTTS();

  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text, { rate });
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      audioStream.on('data', (chunk: Buffer | Uint8Array) => chunks.push(Buffer.from(chunk)));
      audioStream.on('end', () => resolve());
      audioStream.on('error', (err: Error) => reject(err));
    });

    const audio = Buffer.concat(chunks);
    return new Response(audio, {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=86400, s-maxage=604800',
      },
    });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : 'TTS failed' },
      { status: 502, headers: CORS_HEADERS }
    );
  } finally {
    try {
      tts.close();
    } catch {
      // Ignore cleanup errors.
    }
  }
}
