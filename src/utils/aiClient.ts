export interface AiGradeResult {
  totalScore: number;
  maxScore: number;
  breakdown: {
    content: string;
    grammar: string;
    vocabulary: string;
  };
  feedback: string;
  corrections?: string[];
  improvedSample?: string;
}

const AI_KEY_STORAGE = 'hangul_studio_gemini_key_v1';
export const NETLIFY_FUNCTIONS_ORIGIN = 'https://minhhoctienghan.netlify.app';

export function getFunctionsUrl(fnName: string): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.netlify.app')) {
      return `/.netlify/functions/${fnName}`;
    }
  }
  return `${NETLIFY_FUNCTIONS_ORIGIN}/.netlify/functions/${fnName}`;
}

export function getSavedGeminiKey(): string {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(AI_KEY_STORAGE)?.trim();
      if (saved) return saved;
    } catch {
      // Ignore storage errors
    }
  }
  return (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim() ?? '';
}

export function saveGeminiKey(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = key.trim();
    if (trimmed) {
      window.localStorage.setItem(AI_KEY_STORAGE, trimmed);
    } else {
      window.localStorage.removeItem(AI_KEY_STORAGE);
    }
  } catch {
    // Ignore storage errors
  }
}

export async function callGeminiJson<T>(prompt: string, temperature = 0.3): Promise<T> {
  const apiKey = getSavedGeminiKey();
  if (!apiKey) {
    throw new Error('Chưa có Gemini API Key. Bấm "Cài đặt AI Key" để nhập key.');
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature,
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini lỗi ${res.status}: ${errText}`);
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned) as T;
}

export async function gradeTopikWriting(params: {
  questionNumber: number;
  prompt: string;
  modelAnswer?: string;
  userText: string;
  maxScore: number;
}): Promise<AiGradeResult> {
  // 1. Try Netlify / Dev server function first (works from GitHub Pages via CORS too!)
  try {
    const res = await fetch(getFunctionsUrl('ai-grade'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (res.ok) {
      return (await res.json()) as AiGradeResult;
    }
    if (res.status !== 404 && res.status !== 405) {
      const errData = (await res.json().catch(() => ({}))) as { error?: string };
      if (errData.error && !getSavedGeminiKey()) {
        throw new Error(errData.error);
      }
    }
  } catch (err) {
    if (!getSavedGeminiKey()) {
      throw err instanceof Error ? err : new Error('Không kết nối được server chấm bài.');
    }
  }

  // 2. Fallback: direct browser call for GitHub Pages using saved/env Gemini key
  const prompt = `Bạn là giám khảo chấm thi TOPIK II phần Viết (쓰기). Hãy chấm bài viết của thí sinh cho Câu ${params.questionNumber} (thang điểm tối đa ${params.maxScore} điểm).
Đề bài: ${params.prompt}
${params.modelAnswer ? `Bài tham khảo: ${params.modelAnswer}` : ''}
Bài làm của thí sinh:
"""
${params.userText}
"""

Trả về DUY NHẤT một JSON hợp lệ theo đúng schema:
{
  "totalScore": <số nguyên từ 0 đến ${params.maxScore}>,
  "maxScore": ${params.maxScore},
  "breakdown": {
    "content": "<điểm/nhận xét ngắn về nội dung & bố cục>",
    "grammar": "<điểm/nhận xét ngắn về ngữ pháp>",
    "vocabulary": "<điểm/nhận xét ngắn về từ vựng & chính tả>"
  },
  "feedback": "<nhận xét tổng quan 2-3 câu bằng tiếng Việt>",
  "corrections": ["<lỗi cụ thể -> cách sửa tự nhiên hơn (tối đa 3 ý)>"],
  "improvedSample": "<1-2 câu gợi ý nâng cấp bằng tiếng Hàn>"
}`;

  return callGeminiJson<AiGradeResult>(prompt, 0.3);
}
