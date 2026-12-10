import { useState } from 'react';
import { CheckCircle2, Eye, PenLine, Printer, SkipForward, Volume2, XCircle } from 'lucide-react';
import type { ReviewCard } from '../../types/learning';
import { speakKorean } from '../../utils/speech';

export interface PaperPracticeStepProps {
  cards: ReviewCard[];
  onFinish: (wrongIds: string[]) => void;
}

export function PaperPracticeStep({ cards, onFinish }: PaperPracticeStepProps) {
  const [revealed, setRevealed] = useState(false);
  const [wrongSet, setWrongSet] = useState<Set<string>>(() => new Set());

  const toggleWrong = (id: string) => {
    setWrongSet((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section aria-label="Chép ra giấy để nhớ sâu" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card no-print" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--color-primary-soft)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <PenLine size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
                Bước cuối: Chép ra giấy ({cards.length} từ)
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                {revealed
                  ? 'So lại với giấy của bạn và đánh dấu từ viết sai để hệ thống cho ôn lại sớm.'
                  : 'Lấy giấy bút ra, nhìn nghĩa tiếng Việt bên dưới và tự viết lại bằng tiếng Hàn.'}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn" onClick={() => window.print()}>
              <Printer size={16} aria-hidden="true" />
              <span>In / Lưu PDF phiếu</span>
            </button>
            {!revealed && (
              <button type="button" className="btn" onClick={() => onFinish([])}>
                <SkipForward size={16} aria-hidden="true" />
                <span>Bỏ qua</span>
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {cards.map((card, idx) => {
            const isWrong = wrongSet.has(card.id);
            return (
              <div
                key={card.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${isWrong ? 'var(--color-danger-text)' : 'var(--color-border)'}`,
                  background: isWrong ? 'var(--color-danger-soft)' : 'var(--color-surface-subtle)',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                    {idx + 1}. {card.promptVi}
                  </div>
                  {revealed ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="kr-text" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-primary-dark)' }}>
                        {card.targetKorean}
                      </span>
                      <button
                        type="button"
                        className="btn"
                        style={{ minHeight: 34, padding: '4px 10px', fontSize: '0.8rem' }}
                        onClick={() => speakKorean(card.targetKorean)}
                        aria-label={`Nghe ${card.targetKorean}`}
                      >
                        <Volume2 size={14} aria-hidden="true" />
                        <span>Nghe</span>
                      </button>
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', letterSpacing: 2 }}>
                      ______________________
                    </div>
                  )}
                </div>

                {revealed && (
                  <button
                    type="button"
                    className={`btn ${isWrong ? '' : 'btn-success'}`}
                    onClick={() => toggleWrong(card.id)}
                    aria-pressed={isWrong}
                    style={{
                      fontSize: '0.84rem',
                      padding: '6px 12px',
                      background: isWrong ? 'var(--color-surface)' : undefined,
                      color: isWrong ? 'var(--color-danger-text)' : undefined,
                      borderColor: isWrong ? 'var(--color-danger-text)' : undefined,
                    }}
                  >
                    {isWrong ? (
                      <>
                        <XCircle size={16} aria-hidden="true" />
                        <span>Viết sai (ôn sớm)</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={16} aria-hidden="true" />
                        <span>Viết đúng</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
          {!revealed ? (
            <button type="button" className="btn btn-primary" onClick={() => setRevealed(true)}>
              <Eye size={17} aria-hidden="true" />
              <span>Hiện đáp án để tự chấm</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-success"
              onClick={() => onFinish(Array.from(wrongSet))}
            >
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>Hoàn tất & Lưu kết quả ({wrongSet.size} từ cần ôn sớm)</span>
            </button>
          )}
        </div>
      </div>

      {/* Printable worksheet (shown only in @media print) */}
      <div className="print-worksheet" aria-hidden="true">
        <h1 style={{ fontSize: '18pt', margin: '0 0 6pt' }}>
          Hangul Studio — Phiếu tập viết ({new Date().toLocaleDateString('vi-VN')})
        </h1>
        <p style={{ fontSize: '10pt', margin: '0 0 12pt', color: '#475569' }}>
          Tô theo ô mẫu mờ rồi chép lại vào các ô trống bên cạnh.
        </p>
        <table className="print-table">
          <thead>
            <tr>
              <th style={{ width: '28%' }}>Nghĩa tiếng Việt</th>
              <th style={{ width: '14%' }}>Mẫu tô</th>
              <th colSpan={5}>Ô tập viết</th>
            </tr>
          </thead>
          <tbody>
            {cards.map((card, idx) => (
              <tr key={card.id}>
                <td>
                  <strong>{idx + 1}. {card.promptVi}</strong>
                </td>
                <td className="kr-text print-trace-cell">{card.targetKorean}</td>
                <td className="print-blank-cell" />
                <td className="print-blank-cell" />
                <td className="print-blank-cell" />
                <td className="print-blank-cell" />
                <td className="print-blank-cell" />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
