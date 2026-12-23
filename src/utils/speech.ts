import { getFunctionsUrl } from './aiClient';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultEventLike {
  results?: ArrayLike<ArrayLike<SpeechRecognitionAlternativeLike>>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives?: number;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface SpeechWindow extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

const SPEECH_ERROR_MESSAGES: Record<string, string> = {
  'not-allowed': 'Trình duyệt chưa được cấp quyền micro. Vui lòng cho phép micro hoặc dùng nút tự xác nhận.',
  'service-not-allowed': 'Dịch vụ nhận diện giọng nói bị chặn trên trình duyệt này.',
  'audio-capture': 'Không tìm thấy micro trên thiết bị.',
  'no-speech': 'Chưa nghe thấy giọng nói. Hãy thử đọc to và rõ hơn.',
  network: 'Lỗi kết nối mạng khi nhận diện giọng nói.',
};

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as SpeechWindow;
  const ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return typeof ctor === 'function' ? ctor : null;
}

let currentFallbackAudio: HTMLAudioElement | null = null;

const JAMO_SPEECH_MAP: Record<string, string> = {
  ㄱ: '기역, 가',
  ㄴ: '니은, 나',
  ㄷ: '디귿, 다',
  ㄹ: '리을, 라',
  ㅁ: '미음, 마',
  ㅂ: '비읍, 바',
  ㅅ: '시옷, 사',
  ㅇ: '이응, 아',
  ㅈ: '지읒, 자, 자동차',
  ㅊ: '치읓, 차, 기차',
  ㅋ: '키읔, 카, 카메라',
  ㅌ: '티읕, 타, 타다',
  ㅍ: '피읖, 파, 파도',
  ㅎ: '히읗, 하, 하늘',
  ㄲ: '쌍기역, 까, 까마귀',
  ㄸ: '쌍디귿, 따, 딸기',
  ㅃ: '쌍비읍, 빠, 빵',
  ㅆ: '쌍시옷, 싸, 싸다',
  ㅉ: '쌍지읒, 짜, 짜장면',
  ㅏ: '아',
  ㅑ: '야',
  ㅓ: '어',
  ㅕ: '여',
  ㅗ: '오',
  ㅛ: '요',
  ㅜ: '우',
  ㅠ: '유',
  ㅡ: '으',
  ㅣ: '이',
  ㅐ: '애',
  ㅒ: '얘',
  ㅔ: '에',
  ㅖ: '예',
  ㅘ: '와',
  ㅙ: '왜',
  ㅚ: '외',
  ㅝ: '워',
  ㅞ: '웨',
  ㅟ: '위',
  ㅢ: '의',
};

export function normalizeTextForSpeech(text: string): string {
  const trimmed = text.trim();
  return JAMO_SPEECH_MAP[trimmed] ?? trimmed;
}

export function formatWordWithExampleForSpeech(word: string, example?: string): string {
  const spokenWord = normalizeTextForSpeech(word);
  const trimmedExample = example?.trim();
  if (!trimmedExample || trimmedExample === word.trim()) {
    return spokenWord;
  }
  return `${spokenWord}. ${trimmedExample}`;
}

function playAudioUrl(url: string, rate = 1, onFail?: () => void): void {
  if (typeof Audio === 'undefined') {
    onFail?.();
    return;
  }
  try {
    if (currentFallbackAudio) {
      currentFallbackAudio.pause();
      currentFallbackAudio = null;
    }
    const audio = new Audio(url);
    audio.volume = 1;
    audio.playbackRate = rate;
    audio.setAttribute('referrerpolicy', 'no-referrer');
    let failed = false;
    const handleFail = () => {
      if (failed) return;
      failed = true;
      if (currentFallbackAudio === audio) currentFallbackAudio = null;
      onFail?.();
    };
    audio.onerror = handleFail;
    currentFallbackAudio = audio;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(handleFail);
    }
  } catch {
    onFail?.();
  }
}

function playKoreanAudioFallback(text: string, rate = 0.92, onFail?: () => void): void {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=ko&client=tw-ob&q=${encodeURIComponent(text)}`;
  playAudioUrl(url, rate, onFail);
}

export type VoiceGender = 'male' | 'female';

const VOICE_PREF_KEY = 'hangul_studio_voice_v1';

export function getPreferredVoice(): VoiceGender {
  if (typeof window === 'undefined') return 'male';
  try {
    return window.localStorage.getItem(VOICE_PREF_KEY) === 'female' ? 'female' : 'male';
  } catch {
    return 'male';
  }
}

export function setPreferredVoice(voice: VoiceGender): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VOICE_PREF_KEY, voice);
  } catch {
    // Ignore storage errors
  }
}

const NOVELTY_VOICE_PATTERN = /\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
const MALE_VOICE_PATTERN = /\b(injoon|hyunsu|bongjin|gookmin|jinho|minho|male|남성)\b/i;
const FEMALE_VOICE_PATTERN = /\b(sunhi|yuna|sora|heami|female|여성)\b/i;

export function pickBestKoreanVoice<T extends { lang: string; name?: string; localService?: boolean }>(
  voices: T[],
  gender: VoiceGender = getPreferredVoice()
): T | undefined {
  const koVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ko'));
  if (koVoices.length === 0) return undefined;

  const natural = koVoices.filter((v) => !NOVELTY_VOICE_PATTERN.test(v.name ?? ''));
  const pool = natural.length > 0 ? natural : koVoices;

  if (gender === 'female') {
    return (
      pool.find(
        (v) =>
          FEMALE_VOICE_PATTERN.test(v.name ?? '') &&
          /enhanced|premium|natural|online/i.test(v.name ?? '')
      ) ??
      pool.find((v) => /sunhi/i.test(v.name ?? '')) ??
      pool.find((v) => /yuna/i.test(v.name ?? '')) ??
      pool.find((v) => /sora|heami|google/i.test(v.name ?? '')) ??
      pool.find((v) => v.lang.toLowerCase() === 'ko-kr' && v.localService) ??
      pool.find((v) => v.lang.toLowerCase() === 'ko-kr') ??
      pool[0]
    );
  }

  return (
    pool.find(
      (v) =>
        MALE_VOICE_PATTERN.test(v.name ?? '') &&
        /enhanced|premium|natural|online/i.test(v.name ?? '')
    ) ??
    pool.find((v) => MALE_VOICE_PATTERN.test(v.name ?? '')) ??
    pool.find((v) => /yuna/i.test(v.name ?? '') && /enhanced|premium/i.test(v.name ?? '')) ??
    pool.find((v) => /yuna/i.test(v.name ?? '')) ??
    pool.find((v) => /sora/i.test(v.name ?? '')) ??
    pool.find((v) => /sunhi|heami|google/i.test(v.name ?? '')) ??
    pool.find((v) => v.lang.toLowerCase() === 'ko-kr' && v.localService) ??
    pool.find((v) => v.lang.toLowerCase() === 'ko-kr') ??
    pool[0]
  );
}

function speakViaSynthesis(spokenText: string, rate = 0.85): void {
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    playKoreanAudioFallback(spokenText, rate);
    return;
  }

  try {
    const voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
    const koVoice = pickBestKoreanVoice(voices);

    if (voices.length > 0 && !koVoice) {
      playKoreanAudioFallback(spokenText, rate);
      return;
    }

    if (synth.speaking || synth.pending) {
      synth.cancel();
    }

    const gender = getPreferredVoice();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = 'ko-KR';
    utterance.rate = rate;
    utterance.pitch =
      gender === 'female'
        ? 1.12
        : koVoice && MALE_VOICE_PATTERN.test(koVoice.name ?? '')
          ? 1
          : 0.72;
    utterance.volume = 1;
    if (koVoice) {
      utterance.voice = koVoice;
    }
    utterance.onerror = () => {
      playKoreanAudioFallback(spokenText, rate);
    };
    synth.speak(utterance);
  } catch {
    playKoreanAudioFallback(spokenText, rate);
  }
}

const preloadedTtsUrls = new Set<string>();

function buildKoreanTtsUrl(spokenText: string, rate: number): string {
  const voice = getPreferredVoice();
  return `${getFunctionsUrl('tts')}?text=${encodeURIComponent(spokenText)}&rate=${rate}&voice=${voice}`;
}

/**
 * Warms browser & CDN cache for a Korean TTS utterance so clicking plays immediately.
 */
export function preloadKoreanAudio(
  text: string,
  options?: { rate?: number; example?: string }
): void {
  const trimmed = text.trim();
  if (!trimmed || typeof window === 'undefined' || typeof fetch !== 'function') return;

  const rate = options?.rate ?? 0.85;
  const spokenText = formatWordWithExampleForSpeech(trimmed, options?.example);
  const url = buildKoreanTtsUrl(spokenText, rate);
  if (preloadedTtsUrls.has(url)) return;
  if (preloadedTtsUrls.size > 200) preloadedTtsUrls.clear();
  preloadedTtsUrls.add(url);

  void fetch(url).catch(() => {
    preloadedTtsUrls.delete(url);
  });
}

/**
 * Pronounces Korean text using our male neural TTS proxy (`ko-KR-InJoonNeural`)
 * directly inside the user gesture (Safari iOS friendly), falling back to Web Speech API.
 */
export function speakKorean(
  text: string,
  options?: { rate?: number; example?: string }
): void {
  const trimmed = text.trim();
  if (!trimmed || typeof window === 'undefined') return;

  const rate = options?.rate ?? 0.85;
  const spokenText = formatWordWithExampleForSpeech(trimmed, options?.example);
  const url = buildKoreanTtsUrl(spokenText, rate);
  playAudioUrl(url, 1, () => {
    speakViaSynthesis(spokenText, rate);
  });
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

let activeRecognition: SpeechRecognitionInstance | null = null;

/**
 * Starts one-shot Korean (`ko-KR`) speech recognition and returns a stop cleanup function.
 */
export function listenKorean(
  onResult: (transcript: string) => void,
  onError: (msg: string) => void
): () => void {
  const Recognition = getSpeechRecognitionCtor();
  if (!Recognition) {
    onError(
      'Trình duyệt chưa hỗ trợ nhận diện giọng nói tiếng Hàn. Bạn có thể bấm "Nghe mẫu" và tự xác nhận.'
    );
    return () => {};
  }

  // Ensure any previous recognition session or TTS is cleanly closed before starting a new one.
  if (activeRecognition) {
    try {
      activeRecognition.abort?.();
    } catch {
      try {
        activeRecognition.stop();
      } catch {
        // Ignore cleanup errors.
      }
    }
    activeRecognition = null;
  }

  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore TTS cancel errors.
    }
  }

  let stoppedManually = false;
  let settled = false;
  let recognition: SpeechRecognitionInstance;

  try {
    recognition = new Recognition();
  } catch {
    onError('Không thể khởi động micro. Vui lòng thử lại hoặc dùng nút tự xác nhận.');
    return () => {};
  }

  activeRecognition = recognition;
  recognition.lang = 'ko-KR';
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  const clearIfActive = () => {
    if (activeRecognition === recognition) {
      activeRecognition = null;
    }
  };

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
    if (!transcript) return;
    settled = true;
    clearIfActive();
    try {
      recognition.stop();
    } catch {
      // Ignore stop errors after result.
    }
    onResult(transcript);
  };

  recognition.onerror = (event) => {
    const code = event.error ?? '';
    clearIfActive();
    if (stoppedManually && code === 'aborted') return;
    settled = true;
    onError(
      SPEECH_ERROR_MESSAGES[code] ??
        'Không thể nhận diện giọng nói lúc này. Bạn có thể thử lại hoặc tự xác nhận.'
    );
  };

  recognition.onend = () => {
    clearIfActive();
    if (!stoppedManually && !settled) {
      onError(SPEECH_ERROR_MESSAGES['no-speech']);
    }
  };

  try {
    recognition.start();
  } catch {
    clearIfActive();
    onError('Không thể khởi động micro. Vui lòng thử lại hoặc dùng nút tự xác nhận.');
    return () => {};
  }

  return () => {
    stoppedManually = true;
    clearIfActive();
    try {
      recognition.stop();
    } catch {
      try {
        recognition.abort?.();
      } catch {
        // Ignore cleanup errors.
      }
    }
  };
}

function normalizeKoreanSpeech(text: string): string {
  return text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

/**
 * Compares spoken transcript against target Korean text, ignoring punctuation and whitespace.
 */
export function matchesKoreanSpeech(spoken: string, target: string): boolean {
  const normSpoken = normalizeKoreanSpeech(spoken);
  const normTarget = normalizeKoreanSpeech(target);
  if (!normSpoken || !normTarget) return false;
  return normSpoken === normTarget;
}

export function scoreKoreanSpeech(
  spoken: string,
  target: string
): { matched: boolean; score: number } {
  const a = normalizeKoreanSpeech(spoken);
  const b = normalizeKoreanSpeech(target);
  if (!a || !b) return { matched: false, score: 0 };
  if (a === b) return { matched: true, score: 100 };

  const m = a.length;
  const n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const curr = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }

  const dist = prev[n];
  const maxLen = Math.max(m, n);
  const score = Math.max(0, Math.round((1 - dist / maxLen) * 100));
  const matched = maxLen <= 4 ? a === b : score >= 80;
  return { matched, score };
}
