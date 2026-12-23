import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Volume2 } from 'lucide-react';
import { HANGUL_CHARS } from '../data/hangul';
import { VOCAB_ITEMS } from '../data/vocab';
import { preloadKoreanAudio, speakKorean } from '../utils/speech';
import { WritingCanvas } from './WritingCanvas';

export interface WriteViewProps {
  initialTarget?: string;
  onGoToAlphabet?: () => void;
}

type PickerMode = 'hangul' | 'vocab';

export function WriteView({ initialTarget, onGoToAlphabet }: WriteViewProps) {
  const [selectedText, setSelectedText] = useState<string>(
    () => initialTarget?.trim() || HANGUL_CHARS[0]?.char || '가'
  );
  const [showGuide, setShowGuide] = useState(true);
  const [pickerMode, setPickerMode] = useState<PickerMode>('hangul');

  useEffect(() => {
    const trimmed = initialTarget?.trim();
    if (trimmed) {
      setSelectedText(trimmed);
    }
  }, [initialTarget]);

  useEffect(() => {
    if (selectedText) preloadKoreanAudio(selectedText);
  }, [selectedText]);

  const targetMeta = useMemo(() => {
    const hangul = HANGUL_CHARS.find((c) => c.char === selectedText);
    if (hangul) {
      return hangul.name || 'Chữ cái Hangul';
    }
    const vocab = VOCAB_ITEMS.find((v) => v.korean === selectedText);
    if (vocab) {
      return vocab.meaning;
    }
    return 'Chữ ghép Hangul';
  }, [selectedText]);

  return (
    <section aria-label="Luyện viết Hangul" className="split-layout">
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
              Mẫu đang viết
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span className="kr-text" style={{ fontSize: '2.2rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
                {selectedText}
              </span>
              <span style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
                {targetMeta}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn"
              onClick={() => speakKorean(selectedText)}
              aria-label={`Nghe phát âm ${selectedText}`}
            >
              <Volume2 size={18} aria-hidden="true" />
              <span>Nghe</span>
            </button>

            <button
              type="button"
              className="btn"
              onClick={() => speakKorean(selectedText, { rate: 0.6 })}
              aria-label={`Nghe chậm ${selectedText}`}
              title="Nghe chậm (0.6x)"
            >
              <span>Nghe chậm</span>
            </button>

            <button
              type="button"
              className="btn"
              onClick={() => setShowGuide((prev) => !prev)}
              aria-pressed={showGuide}
            >
              {showGuide ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              <span>{showGuide ? 'Ẩn nét mẫu' : 'Hiện nét mẫu'}</span>
            </button>

            {onGoToAlphabet && (
              <button type="button" className="btn" onClick={onGoToAlphabet}>
                <ArrowLeft size={18} aria-hidden="true" />
                <span>Bảng chữ cái</span>
              </button>
            )}
          </div>
        </div>

        <WritingCanvas
          targetText={selectedText}
          showGuide={showGuide}
          normalizeBounds={true}
        />
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} role="group" aria-label="Chọn nguồn mẫu viết">
          <button
            type="button"
            className={`btn btn-pill ${pickerMode === 'hangul' ? 'is-active' : ''}`}
            aria-pressed={pickerMode === 'hangul'}
            onClick={() => setPickerMode('hangul')}
          >
            Chữ cái Hangul
          </button>
          <button
            type="button"
            className={`btn btn-pill ${pickerMode === 'vocab' ? 'is-active' : ''}`}
            aria-pressed={pickerMode === 'vocab'}
            onClick={() => setPickerMode('vocab')}
          >
            Từ vựng cơ bản
          </button>
        </div>

        {pickerMode === 'hangul' ? (
          <div className="grid-chars picker-scroll">
            {HANGUL_CHARS.map((item) => {
              const active = selectedText === item.char;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`btn ${active ? 'btn-primary' : ''}`}
                  aria-pressed={active}
                  onClick={() => setSelectedText(item.char)}
                  style={{ flexDirection: 'column', gap: 2, padding: '8px 6px', minHeight: 64 }}
                >
                  <span className="kr-text" style={{ fontSize: '1.35rem', lineHeight: 1.1 }}>
                    {item.char}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="picker-scroll" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {VOCAB_ITEMS.map((item) => {
              const active = selectedText === item.korean;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`btn ${active ? 'btn-primary' : ''}`}
                  aria-pressed={active}
                  onClick={() => setSelectedText(item.korean)}
                  style={{ padding: '8px 12px', justifyContent: 'flex-start' }}
                >
                  <span className="kr-text" style={{ fontWeight: 700 }}>{item.korean}</span>
                  <span style={{ fontSize: '0.82rem', opacity: active ? 0.9 : 0.75 }}>
                    ({item.meaning})
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default WriteView;
