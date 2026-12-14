import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  FileCheck2,
  Play,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { TOPIK_MOCK_EXAMS, type TopikMockExam } from '../data/topikMockExams';
import type { TopikLevel } from '../types/learning';
import { speakKorean } from '../utils/speech';

export interface TopikMockExamViewProps {
  targetTopik: TopikLevel;
}

const MOCK_SCORES_KEY = 'hangul_studio_topik_mock_scores_v1';

function loadBestScores(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(MOCK_SCORES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && Number.isFinite(v)) clean[k] = v;
    }
    return clean;
  } catch {
    return {};
  }
}

function saveBestScore(examId: string, pct: number): Record<string, number> {
  const current = loadBestScores();
  const next = { ...current, [examId]: Math.max(current[examId] ?? 0, pct) };
  try {
    window.localStorage.setItem(MOCK_SCORES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function evaluateTopikScore(minLevel: 1 | 3, pct: number): { scaled: string; grade: string; passed: boolean } {
  if (minLevel === 1) {
    const score = Math.round((pct / 100) * 200);
    if (score >= 140) return { scaled: `${score}/200 điểm`, grade: 'Đạt TOPIK I — Cấp 2', passed: true };
    if (score >= 80) return { scaled: `${score}/200 điểm`, grade: 'Đạt TOPIK I — Cấp 1', passed: true };
    return { scaled: `${score}/200 điểm`, grade: 'Chưa đạt cấp 1 (cần ≥ 80đ)', passed: false };
  }
  const score = Math.round((pct / 100) * 300);
  if (score >= 230) return { scaled: `${score}/300 điểm`, grade: 'Đạt TOPIK II — Cấp 6', passed: true };
  if (score >= 190) return { scaled: `${score}/300 điểm`, grade: 'Đạt TOPIK II — Cấp 5', passed: true };
  if (score >= 150) return { scaled: `${score}/300 điểm`, grade: 'Đạt TOPIK II — Cấp 4', passed: true };
  if (score >= 120) return { scaled: `${score}/300 điểm`, grade: 'Đạt TOPIK II — Cấp 3', passed: true };
  return { scaled: `${score}/300 điểm`, grade: 'Chưa đạt cấp 3 (cần ≥ 120đ)', passed: false };
}

export function TopikMockExamView({ targetTopik }: TopikMockExamViewProps) {
  const [bestScores, setBestScores] = useState<Record<string, number>>(() => loadBestScores());
  const [activeExam, setActiveExam] = useState<TopikMockExam | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [qIndex, setQIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!activeExam || submitted) return;
    if (secondsLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeExam, submitted, secondsLeft]);

  const startExam = (exam: TopikMockExam) => {
    setActiveExam(exam);
    setAnswers({});
    setQIndex(0);
    setSecondsLeft(exam.durationMinutes * 60);
    setSubmitted(false);
  };

  const handleSubmit = () => {
    if (!activeExam || submitted) return;
    const correctCount = activeExam.questions.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;
    const pct = Math.round((correctCount / activeExam.questions.length) * 100);
    setBestScores(saveBestScore(activeExam.id, pct));
    setSubmitted(true);
  };

  // RESULT SCREEN
  if (activeExam && submitted) {
    const total = activeExam.questions.length;
    const correctCount = activeExam.questions.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;
    const pct = Math.round((correctCount / total) * 100);
    const evaluation = evaluateTopikScore(activeExam.minLevel, pct);

    return (
      <section aria-label="Kết quả thi thử TOPIK" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'center', alignItems: 'center' }}>
          <Award size={36} style={{ color: evaluation.passed ? 'var(--color-success)' : 'var(--color-primary)' }} aria-hidden="true" />
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{activeExam.title}</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <span className="badge badge-primary">Đúng {correctCount} / {total} câu ({pct}%)</span>
            <span className="badge badge-hint">Quy đổi: {evaluation.scaled}</span>
            <span className={`badge ${evaluation.passed ? 'badge-success' : 'badge-danger'}`}>
              {evaluation.grade}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={() => startExam(activeExam)}>
              <RotateCcw size={16} aria-hidden="true" />
              <span>Thi lại đề này</span>
            </button>
            <button type="button" className="btn" onClick={() => setActiveExam(null)}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Chọn đề khác</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {activeExam.questions.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div
                key={q.id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  borderColor: isCorrect ? 'var(--color-success)' : 'var(--color-danger-text)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong>Câu {idx + 1}: {q.prompt}</strong>
                  <span className={`badge ${isCorrect ? 'badge-success' : 'badge-danger'}`}>
                    {isCorrect ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                    <span>{isCorrect ? 'Đúng' : 'Sai'}</span>
                  </span>
                </div>
                {q.audioText && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" className="btn" style={{ minHeight: 34, padding: '4px 10px' }} onClick={() => speakKorean(q.audioText!)}>
                      <Volume2 size={14} aria-hidden="true" />
                      <span>Nghe lại</span>
                    </button>
                    <span className="kr-text" style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
                      {q.audioText}
                    </span>
                  </div>
                )}
                {q.passage && (
                  <div className="kr-text" style={{ padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: 'var(--color-surface-subtle)', whiteSpace: 'pre-line', fontSize: '0.95rem' }}>
                    {q.passage}
                  </div>
                )}
                <div style={{ fontSize: '0.9rem' }}>
                  <div>
                    <strong>Đáp án đúng:</strong>{' '}
                    <span className="kr-text" style={{ color: 'var(--color-success-dark)', fontWeight: 700 }}>
                      {q.options[q.correctIndex]}
                    </span>
                    {chosen !== undefined && chosen !== q.correctIndex && (
                      <span style={{ marginLeft: 10, color: 'var(--color-danger-text)' }}>
                        (Bạn chọn: <span className="kr-text">{q.options[chosen]}</span>)
                      </span>
                    )}
                  </div>
                  <div style={{ color: 'var(--color-text-muted)', marginTop: 4 }}>
                    {q.explanation}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // ACTIVE EXAM RUNNER
  if (activeExam) {
    const q = activeExam.questions[qIndex];
    const answeredCount = Object.keys(answers).length;
    const isLast = qIndex + 1 >= activeExam.questions.length;

    return (
      <section aria-label="Đang làm đề thi thử TOPIK" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" className="btn" onClick={() => setActiveExam(null)} style={{ minHeight: 38, padding: '6px 12px' }}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Thoát</span>
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-hint">
                <Clock size={14} aria-hidden="true" />
                <span>{formatTime(secondsLeft)}</span>
              </span>
              <span className="badge badge-primary">
                Đã làm {answeredCount}/{activeExam.questions.length}
              </span>
              <button type="button" className="btn btn-primary" onClick={handleSubmit} style={{ minHeight: 38, padding: '6px 14px' }}>
                Nộp bài
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {activeExam.questions.map((item, i) => {
              const isCurrent = i === qIndex;
              const isDone = answers[item.id] !== undefined;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setQIndex(i)}
                  className={`btn ${isCurrent ? 'btn-primary' : isDone ? 'btn-success' : ''}`}
                  style={{ minWidth: 36, minHeight: 36, padding: '4px 8px', fontSize: '0.82rem' }}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--color-primary-soft)' }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-primary-dark)' }}>
              Câu {qIndex + 1}: {q.prompt}
            </div>

            {q.audioText && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" onClick={() => speakKorean(q.audioText!)}>
                  <Volume2 size={17} aria-hidden="true" />
                  <span>Nghe đoạn thoại</span>
                </button>
                <button type="button" className="btn" onClick={() => speakKorean(q.audioText!, { rate: 0.65 })}>
                  <span>Nghe chậm</span>
                </button>
              </div>
            )}

            {q.passage && (
              <div
                className="kr-text"
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border-strong)',
                  whiteSpace: 'pre-line',
                  fontSize: '1.05rem',
                  lineHeight: 1.55,
                }}
              >
                {q.passage}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {q.options.map((opt, idx) => {
              const selected = answers[q.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`btn ${selected ? 'btn-primary' : ''}`}
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                  style={{ justifyContent: 'flex-start', textAlign: 'left', minHeight: 48, padding: '10px 14px' }}
                >
                  <span style={{ fontWeight: 800, marginRight: 8 }}>{idx + 1}.</span>
                  <span className="kr-text">{opt}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <button
              type="button"
              className="btn"
              disabled={qIndex === 0}
              onClick={() => setQIndex((prev) => Math.max(0, prev - 1))}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Câu trước</span>
            </button>
            {isLast ? (
              <button type="button" className="btn btn-primary" onClick={handleSubmit}>
                <span>Nộp bài thi</span>
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => setQIndex((prev) => prev + 1)}>
                <span>Câu tiếp</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // EXAM SELECTION OVERVIEW
  return (
    <section aria-label="Thi thử TOPIK" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 'var(--radius-sm)',
            background: 'var(--color-primary-soft)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <FileCheck2 size={22} aria-hidden="true" />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Thi thử TOPIK (Mô phỏng đề thi cũ)</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
            Luyện đề Đọc hiểu & Nghe hiểu tính giờ theo cấu trúc đề thi TOPIK I & II (Mục tiêu hiện tại: TOPIK {targetTopik}).
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
        {TOPIK_MOCK_EXAMS.map((exam) => {
          const best = bestScores[exam.id];
          const recommended = targetTopik >= exam.minLevel;
          return (
            <div key={exam.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="badge badge-primary">{exam.levelLabel}</span>
                  <span className="badge badge-hint">{exam.questions.length} câu · {exam.durationMinutes} phút</span>
                  {best !== undefined && <span className="badge badge-success">Cao nhất: {best}%</span>}
                  {!recommended && <span className="badge">Nâng cao</span>}
                </div>
                <h3 style={{ margin: 0, fontSize: '1rem' }}>{exam.title}</h3>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>{exam.subtitle}</p>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => startExam(exam)}>
                <Play size={16} aria-hidden="true" />
                <span>Bắt đầu thi thử</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
