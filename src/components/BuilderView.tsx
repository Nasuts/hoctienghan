import { useState } from 'react';
import { PenLine, RotateCcw, Volume2 } from 'lucide-react';
import {
  FINAL_CONSONANTS,
  INITIAL_CONSONANTS,
  MEDIAL_VOWELS,
  type JamoOption,
} from '../data/hangul';
import { composeHangul, getSyllableReading } from '../utils/hangulComposer';
import { speakKorean } from '../utils/speech';

export interface BuilderViewProps {
  onGoToWrite: (text: string) => void;
}

interface JamoPickerProps {
  title: string;
  options: JamoOption[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

function JamoPicker({ title, options, selectedIndex, onSelect }: JamoPickerProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <h3 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--color-text-muted)' }}>
        {title}
      </h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {options.map((option) => {
          const active = option.index === selectedIndex;
          return (
            <button
              key={option.index}
              type="button"
              className={`btn ${active ? 'btn-primary' : ''}`}
              aria-pressed={active}
              onClick={() => onSelect(option.index)}
              style={{
                padding: '8px 12px',
                minWidth: option.jamo ? 56 : 112,
                flexDirection: 'column',
                gap: 2,
              }}
            >
              {option.jamo ? (
                <>
                  <span className="kr-text" style={{ fontSize: '1.25rem', lineHeight: 1.1 }}>
                    {option.jamo}
                  </span>
                  <span style={{ fontSize: '0.72rem', opacity: active ? 0.9 : 0.75 }}>
                    {option.romanization || 'câm'}
                  </span>
                </>
              ) : (
                <span style={{ fontSize: '0.85rem' }}>{option.label}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function BuilderView({ onGoToWrite }: BuilderViewProps) {
  const [initialIdx, setInitialIdx] = useState(0);
  const [medialIdx, setMedialIdx] = useState(0);
  const [finalIdx, setFinalIdx] = useState(0);

  const initial = INITIAL_CONSONANTS[initialIdx] ?? INITIAL_CONSONANTS[0];
  const medial = MEDIAL_VOWELS[medialIdx] ?? MEDIAL_VOWELS[0];
  const final = FINAL_CONSONANTS[finalIdx] ?? FINAL_CONSONANTS[0];

  const syllable = composeHangul(initial.index, medial.index, final.index);
  const romanReading = getSyllableReading(
    initial.romanization,
    medial.romanization,
    final.romanization
  );
  const viReading = getSyllableReading(
    initial.viReading,
    medial.viReading,
    final.viReading
  );

  const handleReset = () => {
    setInitialIdx(0);
    setMedialIdx(0);
    setFinalIdx(0);
  };

  return (
    <section aria-label="Ghép âm tiết Hangul" className="split-layout">
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <JamoPicker
          title="1. Phụ âm đầu (Choseong)"
          options={INITIAL_CONSONANTS}
          selectedIndex={initialIdx}
          onSelect={setInitialIdx}
        />
        <JamoPicker
          title="2. Nguyên âm giữa (Jungseong)"
          options={MEDIAL_VOWELS}
          selectedIndex={medialIdx}
          onSelect={setMedialIdx}
        />
        <JamoPicker
          title="3. Phụ âm cuối / Patchim (Tùy chọn)"
          options={FINAL_CONSONANTS}
          selectedIndex={finalIdx}
          onSelect={setFinalIdx}
        />
      </div>

      <div className="card mobile-order-first" style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center', textAlign: 'center' }}>
        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
          Âm tiết ghép được
        </div>

        <div
          className="kr-text"
          style={{
            width: 140,
            height: 140,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--color-primary-soft)',
            color: 'var(--color-primary-dark)',
            fontSize: '4.5rem',
            fontWeight: 700,
          }}
        >
          {syllable}
        </div>

        <div className="badge badge-primary" style={{ fontSize: '0.92rem', padding: '6px 14px' }}>
          <span className="kr-text">{initial.jamo}</span>
          <span>+</span>
          <span className="kr-text">{medial.jamo}</span>
          {final.jamo && (
            <>
              <span>+</span>
              <span className="kr-text">{final.jamo}</span>
            </>
          )}
          <span>=</span>
          <span className="kr-text">{syllable}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>
            Phiên âm: {romanReading}
          </div>
          <div style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)' }}>
            Đọc gần giống: <strong style={{ color: 'var(--color-text)' }}>{viReading}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', width: '100%' }}>
          <button
            type="button"
            className="btn"
            onClick={() => speakKorean(syllable)}
            disabled={!syllable}
          >
            <Volume2 size={18} aria-hidden="true" />
            <span>Nghe âm tiết</span>
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onGoToWrite(syllable)}
            disabled={!syllable}
          >
            <PenLine size={18} aria-hidden="true" />
            <span>Tập viết âm này</span>
          </button>

          <button
            type="button"
            className="btn"
            onClick={handleReset}
            aria-label="Đặt lại về 가"
          >
            <RotateCcw size={18} aria-hidden="true" />
            <span>Đặt lại</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default BuilderView;
