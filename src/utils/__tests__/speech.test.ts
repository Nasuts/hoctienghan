import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  formatWordWithExampleForSpeech,
  isSpeechRecognitionSupported,
  listenKorean,
  matchesKoreanSpeech,
  normalizeTextForSpeech,
  pickBestKoreanVoice,
  scoreKoreanSpeech,
  speakKorean,
} from '../speech';

describe('matchesKoreanSpeech', () => {
  it('ignores punctuation and whitespace when comparing Korean text', () => {
    expect(matchesKoreanSpeech('안녕하세요.', '안녕하세요')).toBe(true);
    expect(matchesKoreanSpeech('  안녕히  가세요! ', '안녕히 가세요')).toBe(true);
    expect(matchesKoreanSpeech('사랑해요?', '사랑해요')).toBe(true);
  });

  it('returns false for different Korean words or empty inputs', () => {
    expect(matchesKoreanSpeech('감사합니다', '안녕하세요')).toBe(false);
    expect(matchesKoreanSpeech('', '안녕하세요')).toBe(false);
    expect(matchesKoreanSpeech('...', '안녕하세요')).toBe(false);
    expect(matchesKoreanSpeech('안녕하세요', '')).toBe(false);
  });
});

describe('scoreKoreanSpeech', () => {
  it('scores exact and near-exact Korean sentences cleanly', () => {
    expect(scoreKoreanSpeech('오늘 날씨가 좋아요.', '오늘 날씨가 좋아요')).toEqual({
      matched: true,
      score: 100,
    });
    const near = scoreKoreanSpeech('오늘 날씨가 좋아', '오늘 날씨가 좋아요');
    expect(near.score).toBeGreaterThanOrEqual(80);
    expect(near.matched).toBe(true);
    expect(scoreKoreanSpeech('감사합니다', '안녕하세요').matched).toBe(false);
  });

  it('expands lone Hangul Jamo to full pronounceable syllables', () => {
    expect(normalizeTextForSpeech('ㄱ')).toBe('기역, 가');
    expect(normalizeTextForSpeech('ㅏ')).toBe('아');
    expect(normalizeTextForSpeech(' 안녕하세요 ')).toBe('안녕하세요');
  });

  it('speaks focus word before example sentence so the target word stands out', () => {
    expect(formatWordWithExampleForSpeech('안녕하세요', '안녕하세요, 만나서 반갑습니다.')).toBe(
      '안녕하세요. 안녕하세요, 만나서 반갑습니다.'
    );
    expect(formatWordWithExampleForSpeech('ㄱ', '가방')).toBe('기역, 가. 가방');
    expect(formatWordWithExampleForSpeech('네', '네')).toBe('네');
    expect(formatWordWithExampleForSpeech('감사합니다', '   ')).toBe('감사합니다');
  });
});

describe('speakKorean', () => {
  const originalSpeechSynthesis = window.speechSynthesis;
  const originalUtterance = globalThis.SpeechSynthesisUtterance;
  const originalAudio = globalThis.Audio;

  afterEach(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: originalSpeechSynthesis,
    });
    globalThis.SpeechSynthesisUtterance = originalUtterance;
    globalThis.Audio = originalAudio;
  });

  it('plays the male neural TTS endpoint when Audio is available', () => {
    const urls: string[] = [];
    const play = vi.fn().mockResolvedValue(undefined);
    globalThis.Audio = class MockAudio {
      volume = 1;
      playbackRate = 1;
      onerror: (() => void) | null = null;
      constructor(url: string) {
        urls.push(url);
      }
      setAttribute() {}
      pause() {}
      play = play;
    } as unknown as typeof Audio;

    speakKorean(' 안녕하세요 ');
    expect(play).toHaveBeenCalledTimes(1);
    expect(urls[0]).toContain('/.netlify/functions/tts?text=');
    expect(urls[0]).toContain(encodeURIComponent('안녕하세요'));
  });

  it('is a safe no-op when speechSynthesis is unavailable', () => {
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    expect(() => speakKorean('안녕하세요')).not.toThrow();
    playSpy.mockRestore();
  });

  it('speaks Korean text with ko-KR lang when speechSynthesis fallback is used', () => {
    globalThis.Audio = undefined as unknown as typeof Audio;
    const cancel = vi.fn();
    const speak = vi.fn();

    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      constructor(text: string) {
        this.text = text;
      }
    }

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: { cancel, speak, speaking: false, pending: false, getVoices: () => [] },
    });
    globalThis.SpeechSynthesisUtterance =
      MockUtterance as unknown as typeof SpeechSynthesisUtterance;

    speakKorean(' 안녕하세요 ');

    expect(cancel).not.toHaveBeenCalled();
    expect(speak).toHaveBeenCalledTimes(1);
    const spokenUtterance = speak.mock.calls[0][0] as MockUtterance;
    expect(spokenUtterance.text).toBe('안녕하세요');
    expect(spokenUtterance.lang).toBe('ko-KR');
  });

  it('cancels prior utterance only when speaking or pending', () => {
    globalThis.Audio = undefined as unknown as typeof Audio;
    const cancel = vi.fn();
    const speak = vi.fn();

    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      constructor(text: string) {
        this.text = text;
      }
    }

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: { cancel, speak, speaking: true, pending: false, getVoices: () => [] },
    });
    globalThis.SpeechSynthesisUtterance =
      MockUtterance as unknown as typeof SpeechSynthesisUtterance;

    speakKorean('가');
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledTimes(1);
  });

  it('prefers natural Korean male voices over female and novelty voices', () => {
    const picked = pickBestKoreanVoice([
      { lang: 'ko-KR', name: 'Eddy (Korean (South Korea))', localService: true },
      { lang: 'ko-KR', name: 'Yuna', localService: true },
      { lang: 'ko-KR', name: 'Microsoft SunHi Online (Natural) - Korean (Korea)', localService: false },
      { lang: 'ko-KR', name: 'Microsoft InJoon Online (Natural) - Korean (Korea)', localService: false },
    ]);
    expect(picked?.name).toBe('Microsoft InJoon Online (Natural) - Korean (Korea)');
  });

  it('prefers Yuna over iOS novelty voices like Eddy when no natural male voice exists', () => {
    const picked = pickBestKoreanVoice([
      { lang: 'ko-KR', name: 'Eddy (Korean (South Korea))', localService: true },
      { lang: 'ko-KR', name: 'Grandpa (Korean (South Korea))', localService: true },
      { lang: 'ko-KR', name: 'Yuna', localService: true },
    ]);
    expect(picked?.name).toBe('Yuna');
  });

  it('uses normal pitch for a matched male voice and lower pitch as fallback', () => {
    globalThis.Audio = undefined as unknown as typeof Audio;
    const cancel = vi.fn();
    const speak = vi.fn();
    const voices = [{ lang: 'ko-KR', name: 'Microsoft InJoon Online (Natural)', localService: false }];

    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      pitch = 1;
      constructor(text: string) {
        this.text = text;
      }
    }

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: { cancel, speak, speaking: false, pending: false, getVoices: () => voices },
    });
    globalThis.SpeechSynthesisUtterance =
      MockUtterance as unknown as typeof SpeechSynthesisUtterance;

    speakKorean('안녕하세요');
    expect((speak.mock.calls[0][0] as MockUtterance).pitch).toBe(1);

    voices[0] = { lang: 'ko-KR', name: 'Yuna', localService: true };
    speakKorean('안녕하세요');
    expect((speak.mock.calls[1][0] as MockUtterance).pitch).toBe(0.72);
  });

  it('does not speak empty or whitespace-only text', () => {
    const cancel = vi.fn();
    const speak = vi.fn();

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: { cancel, speak },
    });

    speakKorean('   ');
    expect(speak).not.toHaveBeenCalled();
  });
});

describe('speech recognition helpers', () => {
  const win = window as unknown as Record<string, unknown>;
  const originalSR = win.SpeechRecognition;
  const originalWebkitSR = win.webkitSpeechRecognition;

  afterEach(() => {
    win.SpeechRecognition = originalSR;
    win.webkitSpeechRecognition = originalWebkitSR;
  });

  it('reports unsupported and calls onError gracefully when SpeechRecognition is missing', () => {
    delete win.SpeechRecognition;
    delete win.webkitSpeechRecognition;

    expect(isSpeechRecognitionSupported()).toBe(false);

    const onResult = vi.fn();
    const onError = vi.fn();
    const stop = listenKorean(onResult, onError);

    expect(onResult).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(typeof onError.mock.calls[0][0]).toBe('string');
    expect(onError.mock.calls[0][0].length).toBeGreaterThan(0);
    expect(() => stop()).not.toThrow();
  });

  it('configures ko-KR recognition, forwards transcripts, and stops on cleanup', () => {
    const start = vi.fn();
    const stopFn = vi.fn();
    let instance: {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      onresult: ((event: unknown) => void) | null;
      onerror: ((event: unknown) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    } | null = null;

    class MockSpeechRecognition {
      lang = '';
      interimResults = true;
      continuous = true;
      onresult: ((event: unknown) => void) | null = null;
      onerror: ((event: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      start = start;
      stop = stopFn;
      constructor() {
        instance = this;
      }
    }

    win.webkitSpeechRecognition = MockSpeechRecognition;
    delete win.SpeechRecognition;

    expect(isSpeechRecognitionSupported()).toBe(true);

    const onResult = vi.fn();
    const onError = vi.fn();
    const cleanup = listenKorean(onResult, onError);

    expect(start).toHaveBeenCalledTimes(1);
    expect(instance).not.toBeNull();
    expect(instance!.lang).toBe('ko-KR');
    expect(instance!.interimResults).toBe(false);
    expect(instance!.continuous).toBe(false);

    instance!.onresult?.({
      results: [[{ transcript: '안녕하세요' }]],
    });
    expect(onResult).toHaveBeenCalledWith('안녕하세요');
    expect(onError).not.toHaveBeenCalled();

    cleanup();
    expect(stopFn).toHaveBeenCalledTimes(2);
  });

  it('reports Vietnamese error message when mic permission is denied', () => {
    let instance: {
      onerror: ((event: { error: string }) => void) | null;
      start: () => void;
      stop: () => void;
    } | null = null;

    class MockSpeechRecognition {
      onerror: ((event: { error: string }) => void) | null = null;
      start = vi.fn();
      stop = vi.fn();
      constructor() {
        instance = this;
      }
    }

    win.SpeechRecognition = MockSpeechRecognition;
    const onResult = vi.fn();
    const onError = vi.fn();

    listenKorean(onResult, onError);
    instance!.onerror?.({ error: 'not-allowed' });

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toMatch(/micro|quyền/i);
  });

  it('allows retrying listenKorean cleanly after a prior attempt and aborts lingering session', () => {
    const instances: {
      onresult: ((e: { results: [[{ transcript: string }]] }) => void) | null;
      start: ReturnType<typeof vi.fn>;
      stop: ReturnType<typeof vi.fn>;
      abort: ReturnType<typeof vi.fn>;
    }[] = [];

    class MockSpeechRecognition {
      onresult: ((e: { results: [[{ transcript: string }]] }) => void) | null = null;
      onerror = null;
      onend = null;
      start = vi.fn();
      stop = vi.fn();
      abort = vi.fn();
      constructor() {
        instances.push(this);
      }
    }

    win.SpeechRecognition = MockSpeechRecognition;
    const onResult1 = vi.fn();
    const onResult2 = vi.fn();
    const onError = vi.fn();

    listenKorean(onResult1, onError);
    instances[0].onresult?.({ results: [[{ transcript: '감사합니다' }]] });
    expect(onResult1).toHaveBeenCalledWith('감사합니다');
    expect(instances[0].stop).toHaveBeenCalledTimes(1);

    // Retry a second time
    listenKorean(onResult2, onError);
    expect(instances[1].start).toHaveBeenCalledTimes(1);
    instances[1].onresult?.({ results: [[{ transcript: '안녕하세요' }]] });
    expect(onResult2).toHaveBeenCalledWith('안녕하세요');
  });
});
