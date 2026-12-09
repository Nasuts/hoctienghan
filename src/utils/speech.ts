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

function playKoreanAudioFallback(text: string): void {
  if (typeof Audio === 'undefined') return;
  try {
    if (currentFallbackAudio) {
      currentFallbackAudio.pause();
      currentFallbackAudio = null;
    }
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=ko&client=tw-ob&q=${encodeURIComponent(text)}`;
    const audio = new Audio(url);
    audio.volume = 1;
    audio.playbackRate = 0.9;
    audio.setAttribute('referrerpolicy', 'no-referrer');
    currentFallbackAudio = audio;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore autoplay or network errors cleanly.
      });
    }
  } catch {
    // Ignore audio fallback errors.
  }
}

const NOVELTY_VOICE_PATTERN = /\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;

export function pickBestKoreanVoice<T extends { lang: string; name?: string; localService?: boolean }>(
  voices: T[]
): T | undefined {
  const koVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ko'));
  if (koVoices.length === 0) return undefined;

  const natural = koVoices.filter((v) => !NOVELTY_VOICE_PATTERN.test(v.name ?? ''));
  const pool = natural.length > 0 ? natural : koVoices;

  return (
    pool.find((v) => /yuna/i.test(v.name ?? '') && /enhanced|premium/i.test(v.name ?? '')) ??
    pool.find((v) => /yuna/i.test(v.name ?? '')) ??
    pool.find((v) => /sora/i.test(v.name ?? '')) ??
    pool.find((v) => /sunhi|heami|google/i.test(v.name ?? '')) ??
    pool.find((v) => v.lang.toLowerCase() === 'ko-kr' && v.localService) ??
    pool.find((v) => v.lang.toLowerCase() === 'ko-kr') ??
    pool[0]
  );
}

/**
 * Pronounces Korean text using the browser Web Speech API (`ko-KR`),
 * with mobile-safe voice selection and audio fallback when no Korean voice is installed.
 */
export function speakKorean(text: string): void {
  const trimmed = text.trim();
  if (!trimmed || typeof window === 'undefined') return;

  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    playKoreanAudioFallback(trimmed);
    return;
  }

  try {
    const voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
    const koVoice = pickBestKoreanVoice(voices);

    // If the device has loaded its voice list and has zero Korean voices, use audio fallback synchronously
    // inside the user click gesture so mobile browsers do not block playback.
    if (voices.length > 0 && !koVoice) {
      playKoreanAudioFallback(trimmed);
      return;
    }

    if (synth.speaking || synth.pending) {
      synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(trimmed);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.8;
    utterance.pitch = 1;
    utterance.volume = 1;
    if (koVoice) {
      utterance.voice = koVoice;
    }
    utterance.onerror = () => {
      playKoreanAudioFallback(trimmed);
    };
    synth.speak(utterance);
  } catch {
    playKoreanAudioFallback(trimmed);
  }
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
