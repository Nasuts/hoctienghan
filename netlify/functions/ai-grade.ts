interface GradeRequest {
  questionNumber: number;
  prompt: string;
  modelAnswer?: string;
  userText: string;
  maxScore: number;
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405, headers: CORS_HEADERS });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: 'Missing GEMINI_API_KEY on server' },
      { status: 500, headers: CORS_HEADERS }
    );
  }

  let body: GradeRequest;
  try {
    body = (await req.json()) as GradeRequest;
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400, headers: CORS_HEADERS });
  }

  if (!body.userText?.trim()) {
    return Response.json({ error: 'Bài viết đang trống' }, { status: 400, headers: CORS_HEADERS });
  }

  const systemPrompt = `Bạn là giám khảo chấm thi TOPIK II phần Viết (쓰기). Hãy chấm bài viết của thí sinh cho Câu ${body.questionNumber} (thang điểm tối đa ${body.maxScore} điểm).
Đề bài: ${body.prompt}
${body.modelAnswer ? `Bài tham khảo: ${body.modelAnswer}` : ''}
Bài làm của thí sinh:
"""
${body.userText}
"""

Trả về DUY NHẤT một JSON hợp lệ (không markdown, không giải thích ngoài JSON) theo đúng schema:
{
  "totalScore": <số nguyên từ 0 đến ${body.maxScore}>,
  "maxScore": ${body.maxScore},
  "breakdown": {
    "content": "<điểm/nhận xét ngắn về nội dung & bố cục>",
    "grammar": "<điểm/nhận xét ngắn về ngữ pháp>",
    "vocabulary": "<điểm/nhận xét ngắn về từ vựng & chính tả>"
  },
  "feedback": "<nhận xét tổng quan 2-3 câu bằng tiếng Việt>",
  "corrections": ["<lỗi cụ thể -> cách sửa tự nhiên hơn (tối đa 3 ý)>"],
  "improvedSample": "<1-2 câu gợi ý nâng cấp bằng tiếng Hàn>"
}`;

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: systemPrompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.3,
          },
        }),
      }
    );

    if (!upstream.ok) {
      const errText = await upstream.text();
      return Response.json(
        { error: `Gemini error ${upstream.status}: ${errText}` },
        { status: 502, headers: CORS_HEADERS }
      );
    }

    const data = (await upstream.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    return Response.json(parsed, { headers: CORS_HEADERS });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : 'AI grading failed' },
      { status: 502, headers: CORS_HEADERS }
    );
  }
}
