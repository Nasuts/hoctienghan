import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Shuffle,
  Volume2,
} from 'lucide-react';
import { GRAMMAR_POINTS } from '../data/grammar';
import { VOCAB_ITEMS } from '../data/vocab';
import type { TopikLevel } from '../types/learning';
import { listenKorean, preloadKoreanAudio, scoreKoreanSpeech, speakKorean } from '../utils/speech';

export interface SpeakingViewProps {
  targetTopik: TopikLevel;
}

interface SpeakingSentence {
  id: string;
  korean: string;
  romanization?: string;
  meaning: string;
  level: TopikLevel;
  sourceLabel: string;
}

export function SpeakingView({ targetTopik }: SpeakingViewProps) {
  const sentences = useMemo<SpeakingSentence[]>(() => {
    const fromGrammar: SpeakingSentence[] = GRAMMAR_POINTS.filter(
      (g) => g.level <= targetTopik
    ).flatMap((g) =>
      g.examples.map((ex, i) => ({
        id: `${g.id}-ex-${i}`,
        korean: ex.korean,
        romanization: ex.romanization,
        meaning: ex.meaning,
        level: g.level,
        sourceLabel: g.pattern,
      }))
    );

    const fromVocab: SpeakingSentence[] = VOCAB_ITEMS.filter(
      (v) => v.level <= targetTopik && v.example && v.exampleMeaning
    ).map((v) => ({
      id: `${v.id}-ex`,
      korean: v.example ?? '',
      meaning: v.exampleMeaning ?? '',
      level: v.level,
      sourceLabel: v.topic,
    }));

    return [...fromGrammar, ...fromVocab];
  }, [targetTopik]);

  const [levelFilter, setLevelFilter] = useState<'roadmap' | TopikLevel>('roadmap');
  const [index, setIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const [scoreResult, setScoreResult] = useState<{ matched: boolean; score: number } | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const stopRef = useRef<(() => void) | null>(null);

  const stopListening = useCallback(() => {
    if (stopRef.current) {
      stopRef.current();
      stopRef.current = null;
    }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  const filtered = useMemo(() => {
    if (levelFilter === 'roadmap' || levelFilter > targetTopik) return sentences;
    return sentences.filter((s) => s.level === levelFilter);
  }, [sentences, levelFilter, targetTopik]);

  const safeIndex = filtered.length > 0 ? index % filtered.length : 0;
  const current = filtered[safeIndex];

  useEffect(() => {
    if (current?.korean) preloadKoreanAudio(current.korean);
    const next = filtered.length > 1 ? filtered[(safeIndex + 1) % filtered.length] : undefined;
    if (next?.korean) preloadKoreanAudio(next.korean);
  }, [current?.korean, filtered, safeIndex]);

  const resetAttempt = () => {
    stopListening();
    setSpokenText(null);
    setScoreResult(null);
    setSpeechError(null);
  };

  const handleStep = (delta: number) => {
    if (filtered.length === 0) return;
    resetAttempt();
    setIndex((prev) => (prev + delta + filtered.length) % filtered.length);
  };

  const handleRandom = () => {
    if (filtered.length <= 1) return;
    resetAttempt();
    let next = Math.floor(Math.random() * filtered.length);
    if (next === safeIndex) next = (safeIndex + 1) % filtered.length;
    setIndex(next);
  };

  const handleToggleMic = () => {
    if (!current) return;
    if (isListening) {
      stopListening();
      return;
    }
    setSpeechError(null);
    setSpokenText(null);
    setScoreResult(null);
    setIsListening(true);

    const target = current.korean;
    const stop = listenKorean(
      (transcript) => {
        stopRef.current = null;
        setIsListening(false);
        setSpokenText(transcript);
        setScoreResult(scoreKoreanSpeech(transcript, target));
      },
      (msg) => {
        stopRef.current = null;
        setIsListening(false);
        setSpeechError(msg);
      }
    );
    stopRef.current = stop;
  };

  const levelOptions = useMemo(
    () => Array.from({ length: targetTopik }, (_, i) => (i + 1) as TopikLevel),
    [targetTopik]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="chip-strip" role="group" aria-label="Lọc câu luyện nói theo cấp TOPIK">
        <button
          type="button"
          className={`btn btn-pill ${levelFilter === 'roadmap' ? 'is-active' : ''}`}
          onClick={() => {
            setLevelFilter('roadmap');
            setIndex(0);
            resetAttempt();
          }}
        >
          Lộ trình 1→{targetTopik} ({sentences.length} câu)
        </button>
        {levelOptions.map((lvl) => (
          <button
            key={lvl}
            type="button"
            className={`btn btn-pill ${levelFilter === lvl ? 'is-active' : ''}`}
            onClick={() => {
              setLevelFilter(lvl);
              setIndex(0);
              resetAttempt();
            }}
          >
            TOPIK {lvl}
          </button>
        ))}
      </div>

      {current && (
        <div
          className="card"
          style={{
            maxWidth: 680,
            width: '100%',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="badge badge-hint">TOPIK {current.level}</span>
              <span className="badge badge-primary kr-text">{current.sourceLabel}</span>
            </div>
            <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
              Câu {safeIndex + 1} / {filtered.length}
            </span>
          </div>

          <div
            style={{
              padding: '22px 18px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-surface-subtle)',
              border: '1px solid var(--color-border)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div className="kr-text" style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--color-text)' }}>
              {current.korean}
            </div>
            <div style={{ fontSize: '1rem', color: 'var(--color-text-muted)' }}>
              {current.meaning}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            <button
              type="button"
              className="btn"
              onClick={() => speakKorean(current.korean)}
            >
              <Volume2 size={18} aria-hidden="true" />
              <span>Nghe mẫu</span>
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => speakKorean(current.korean, { rate: 0.6 })}
              title="Nghe chậm (0.6x)"
            >
              <span>Nghe chậm</span>
            </button>

            <button
              type="button"
              className={`btn ${isListening ? 'btn-success' : 'btn-primary'}`}
              onClick={handleToggleMic}
            >
              {isListening ? <MicOff size={18} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
              <span>{isListening ? 'Đang nghe... (Bấm dừng)' : 'Bấm để nói theo'}</span>
            </button>
          </div>

          {(scoreResult || speechError) && (
            <div
              role="status"
              aria-live="polite"
              className={`badge ${scoreResult?.matched ? 'badge-success' : 'badge-hint'}`}
              style={{
                padding: '10px 14px',
                fontSize: '0.9rem',
                justifyContent: 'center',
                textAlign: 'center',
                whiteSpace: 'normal',
              }}
            >
              {scoreResult?.matched ? (
                <CheckCircle2 size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
              ) : (
                <AlertCircle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
              )}
              <span>
                {scoreResult
                  ? `${scoreResult.score}% — ${
                      scoreResult.matched ? 'Phát âm rất chuẩn!' : 'Gần đúng, thử đọc rõ lại nhé!'
                    } (Nghe được: "${spokenText}")`
                  : speechError}
              </span>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, paddingTop: 6, borderTop: '1px solid var(--color-border)' }}>
            <button type="button" className="btn" onClick={() => handleStep(-1)} style={{ padding: '8px 6px', fontSize: '0.84rem' }}>
              <ChevronLeft size={16} aria-hidden="true" />
              <span>Trước</span>
            </button>
            <button type="button" className="btn" onClick={handleRandom} style={{ padding: '8px 6px', fontSize: '0.84rem' }}>
              <Shuffle size={16} aria-hidden="true" />
              <span>Ngẫu nhiên</span>
            </button>
            <button type="button" className="btn" onClick={() => handleStep(1)} style={{ padding: '8px 6px', fontSize: '0.84rem' }}>
              <span>Sau</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default SpeakingView;
