import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  FileCheck2,
  Flag,
  Grid3X3,
  KeyRound,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  TOPIK_MOCK_EXAMS,
  type TopikExamSection,
  type TopikMcqQuestion,
  type TopikMockExam,
  type TopikWritingQuestion,
} from '../data/topikMockExams';
import type { ReviewItemPatch, TopikLevel } from '../types/learning';
import {
  getSavedGeminiKey,
  gradeTopikWriting,
  saveGeminiKey,
  type AiGradeResult,
} from '../utils/aiClient';
import { speakKorean } from '../utils/speech';

export interface TopikMockExamViewProps {
  targetTopik: TopikLevel;
  onAddCustomWord?: (input: ReviewItemPatch) => void;
}

const MOCK_SCORES_KEY = 'hangul_studio_topik_mock_scores_v2';
const MOCK_DRAFT_KEY = 'hangul_studio_topik_mock_draft_v1';

interface ExamDraft {
  examId: string;
  sectionIdx: number;
  qIdx: number;
  mcqAnswers: Record<string, number>;
  writingAnswers: Record<string, string>;
  flagged: Record<string, boolean>;
  playCounts: Record<string, number>;
  secondsLeft: number;
}

function loadDraft(): ExamDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(MOCK_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ExamDraft>;
    if (!parsed.examId || typeof parsed.sectionIdx !== 'number' || typeof parsed.secondsLeft !== 'number') {
      return null;
    }
    return {
      examId: parsed.examId,
      sectionIdx: parsed.sectionIdx,
      qIdx: typeof parsed.qIdx === 'number' ? parsed.qIdx : 0,
      mcqAnswers: parsed.mcqAnswers ?? {},
      writingAnswers: parsed.writingAnswers ?? {},
      flagged: parsed.flagged ?? {},
      playCounts: parsed.playCounts ?? {},
      secondsLeft: parsed.secondsLeft,
    };
  } catch {
    return null;
  }
}

function saveDraft(draft: ExamDraft | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!draft) {
      window.localStorage.removeItem(MOCK_DRAFT_KEY);
    } else {
      window.localStorage.setItem(MOCK_DRAFT_KEY, JSON.stringify(draft));
    }
  } catch {
    // Ignore storage errors
  }
}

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

function saveBestScore(examId: string, score: number): Record<string, number> {
  const current = loadBestScores();
  const next = { ...current, [examId]: Math.max(current[examId] ?? 0, score) };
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

function evaluateTopikGrade(minLevel: 1 | 3, totalScore: number): { grade: string; passed: boolean } {
  if (minLevel === 1) {
    if (totalScore >= 140) return { grade: 'Đạt TOPIK I — Cấp 2', passed: true };
    if (totalScore >= 80) return { grade: 'Đạt TOPIK I — Cấp 1', passed: true };
    return { grade: 'Chưa đạt cấp 1 (cần ≥ 80đ)', passed: false };
  }
  if (totalScore >= 230) return { grade: 'Đạt TOPIK II — Cấp 6', passed: true };
  if (totalScore >= 190) return { grade: 'Đạt TOPIK II — Cấp 5', passed: true };
  if (totalScore >= 150) return { grade: 'Đạt TOPIK II — Cấp 4', passed: true };
  if (totalScore >= 120) return { grade: 'Đạt TOPIK II — Cấp 3', passed: true };
  return { grade: 'Chưa đạt cấp 3 (cần ≥ 120đ)', passed: false };
}

export function TopikMockExamView({ targetTopik, onAddCustomWord }: TopikMockExamViewProps) {
  const [bestScores, setBestScores] = useState<Record<string, number>>(() => loadBestScores());
  const [savedDraft, setSavedDraft] = useState<ExamDraft | null>(() => loadDraft());
  const [pushedWrong, setPushedWrong] = useState(false);
  const [activeExam, setActiveExam] = useState<TopikMockExam | null>(null);
  const [sectionIdx, setSectionIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [writingAnswers, setWritingAnswers] = useState<Record<string, string>>({});
  const [aiGrades, setAiGrades] = useState<Record<string, AiGradeResult>>({});
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [gradeErrors, setGradeErrors] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({});
  const [omrOpen, setOmrOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [keyOpen, setKeyOpen] = useState(false);
  const [keyInput, setKeyInput] = useState(() => getSavedGeminiKey());
  const [keySavedMsg, setKeySavedMsg] = useState('');

  const currentSection: TopikExamSection | undefined = activeExam?.sections[sectionIdx];
  const currentQuestion = currentSection?.questions[qIdx];

  useEffect(() => {
    if (!activeExam || submitted || !currentSection) return;
    if (secondsLeft <= 0) {
      if (sectionIdx + 1 < activeExam.sections.length) {
        const nextSec = activeExam.sections[sectionIdx + 1];
        setSectionIdx(sectionIdx + 1);
        setQIdx(0);
        setOmrOpen(false);
        setSecondsLeft(nextSec.durationMinutes * 60);
      } else {
        finishExam();
      }
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeExam, submitted, secondsLeft, sectionIdx]);

  useEffect(() => {
    if (!activeExam || submitted) return;
    const draft: ExamDraft = {
      examId: activeExam.id,
      sectionIdx,
      qIdx,
      mcqAnswers,
      writingAnswers,
      flagged,
      playCounts,
      secondsLeft,
    };
    saveDraft(draft);
    setSavedDraft(draft);
  }, [activeExam, submitted, sectionIdx, qIdx, mcqAnswers, writingAnswers, flagged, playCounts, secondsLeft]);

  const startExam = (exam: TopikMockExam, startSecIndex = 0) => {
    const startSec = exam.sections[startSecIndex] ?? exam.sections[0];
    saveDraft(null);
    setSavedDraft(null);
    setPushedWrong(false);
    setActiveExam(exam);
    setSectionIdx(startSecIndex);
    setQIdx(0);
    setMcqAnswers({});
    setWritingAnswers({});
    setAiGrades({});
    setGradeErrors({});
    setFlagged({});
    setPlayCounts({});
    setOmrOpen(false);
    setSecondsLeft(startSec.durationMinutes * 60);
    setSubmitted(false);
  };

  const resumeDraft = () => {
    if (!savedDraft) return;
    const exam = TOPIK_MOCK_EXAMS.find((e) => e.id === savedDraft.examId);
    if (!exam || !exam.sections[savedDraft.sectionIdx]) {
      saveDraft(null);
      setSavedDraft(null);
      return;
    }
    setPushedWrong(false);
    setActiveExam(exam);
    setSectionIdx(savedDraft.sectionIdx);
    setQIdx(savedDraft.qIdx);
    setMcqAnswers(savedDraft.mcqAnswers);
    setWritingAnswers(savedDraft.writingAnswers);
    setAiGrades({});
    setGradeErrors({});
    setFlagged(savedDraft.flagged);
    setPlayCounts(savedDraft.playCounts);
    setOmrOpen(false);
    setSecondsLeft(savedDraft.secondsLeft);
    setSubmitted(false);
  };

  const computeSectionScores = (exam: TopikMockExam) => {
    return exam.sections.map((sec) => {
      let earned = 0;
      for (const q of sec.questions) {
        if (q.kind === 'mcq') {
          if (mcqAnswers[q.id] === q.correctIndex) earned += q.points;
        } else {
          earned += aiGrades[q.id]?.totalScore ?? 0;
        }
      }
      return { id: sec.id, title: sec.title, earned, max: sec.maxPoints };
    });
  };

  const finishExam = () => {
    if (!activeExam || submitted) return;
    const secScores = computeSectionScores(activeExam);
    const totalEarned = secScores.reduce((sum, s) => sum + s.earned, 0);
    setBestScores(saveBestScore(activeExam.id, totalEarned));
    saveDraft(null);
    setSavedDraft(null);
    setSubmitted(true);
    setOmrOpen(false);
  };

  const handleNextSectionOrSubmit = () => {
    if (!activeExam) return;
    if (sectionIdx + 1 < activeExam.sections.length) {
      const nextSec = activeExam.sections[sectionIdx + 1];
      setSectionIdx(sectionIdx + 1);
      setQIdx(0);
      setOmrOpen(false);
      setSecondsLeft(nextSec.durationMinutes * 60);
    } else {
      finishExam();
    }
  };

  const handleAiGrade = async (q: TopikWritingQuestion) => {
    const userText = (writingAnswers[q.id] ?? '').trim();
    if (!userText) {
      setGradeErrors((prev) => ({ ...prev, [q.id]: 'Vui lòng nhập bài viết trước khi chấm.' }));
      return;
    }
    setGradingId(q.id);
    setGradeErrors((prev) => ({ ...prev, [q.id]: '' }));
    try {
      const data = await gradeTopikWriting({
        questionNumber: q.number,
        prompt: `${q.prompt}\n${q.passage ?? ''}`,
        modelAnswer: q.modelAnswer,
        userText,
        maxScore: q.points,
      });
      setAiGrades((prev) => ({ ...prev, [q.id]: data }));
    } catch (err) {
      setGradeErrors((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : 'Lỗi kết nối AI chấm bài.',
      }));
    } finally {
      setGradingId(null);
    }
  };

  // RESULT SCREEN
  if (activeExam && submitted) {
    const secScores = computeSectionScores(activeExam);
    const totalEarned = secScores.reduce((sum, s) => sum + s.earned, 0);
    const evaluation = evaluateTopikGrade(activeExam.minLevel, totalEarned);
    const allQuestions = activeExam.sections.flatMap((s) => s.questions);
    const wrongMcqs = allQuestions.filter(
      (q): q is TopikMcqQuestion => q.kind === 'mcq' && mcqAnswers[q.id] !== q.correctIndex
    );

    const handlePushWrongToReview = () => {
      if (!onAddCustomWord || wrongMcqs.length === 0 || pushedWrong) return;
      for (const q of wrongMcqs) {
        onAddCustomWord({
          targetKorean: q.options[q.correctIndex] ?? q.prompt,
          promptVi: q.explanation || q.prompt,
          reading: '',
          hint: `TOPIK Câu ${q.number}`,
        });
      }
      setPushedWrong(true);
    };

    return (
      <section aria-label="Kết quả thi thử TOPIK" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'center', alignItems: 'center' }}>
          <Award size={38} style={{ color: evaluation.passed ? 'var(--color-success)' : 'var(--color-primary)' }} aria-hidden="true" />
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{activeExam.title}</h2>
          <div style={{ fontSize: '1.7rem', fontWeight: 900, color: 'var(--color-primary)' }}>
            {totalEarned} / {activeExam.totalPoints} điểm
          </div>
          <span className={`badge ${evaluation.passed ? 'badge-success' : 'badge-danger'}`}>
            {evaluation.grade}
          </span>

          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${secScores.length}, minmax(0, 1fr))`, gap: 8, width: '100%' }}>
            {secScores.map((s) => (
              <div
                key={s.id}
                style={{
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--color-surface-subtle)',
                  border: '1px solid var(--color-border)',
                  fontSize: '0.82rem',
                }}
              >
                <div style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>{s.title.split('·')[1]?.trim() ?? s.title}</div>
                <div style={{ fontWeight: 800, fontSize: '1rem' }}>
                  {s.earned}/{s.max}đ
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            {onAddCustomWord && wrongMcqs.length > 0 && (
              <button
                type="button"
                className="btn btn-primary"
                disabled={pushedWrong}
                onClick={handlePushWrongToReview}
              >
                <RotateCcw size={16} aria-hidden="true" />
                <span>
                  {pushedWrong
                    ? `Đã thêm ${wrongMcqs.length} câu vào Ôn tập`
                    : `Đưa ${wrongMcqs.length} câu sai vào Ôn tập`}
                </span>
              </button>
            )}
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
          {allQuestions.map((q) => {
            if (q.kind === 'writing') {
              const grade = aiGrades[q.id];
              return (
                <div key={q.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>Câu {q.number} (Viết)</strong>
                    <span className="badge badge-primary">
                      {grade ? `${grade.totalScore}/${q.points}đ (AI)` : `Chưa chấm AI (/${q.points}đ)`}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                    <strong>Bài làm:</strong> {writingAnswers[q.id]?.trim() || '(Bỏ trống)'}
                  </div>
                  {grade ? (
                    <div style={{ fontSize: '0.86rem' }}>
                      <strong>Nhận xét AI:</strong> {grade.feedback}
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ alignSelf: 'flex-start', minHeight: 36, fontSize: '0.82rem' }}
                      disabled={gradingId === q.id}
                      onClick={() => void handleAiGrade(q)}
                    >
                      {gradingId === q.id ? <Loader2 size={14} aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
                      <span>Chấm câu {q.number} bằng AI</span>
                    </button>
                  )}
                </div>
              );
            }

            const chosen = mcqAnswers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div
                key={q.id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  borderColor: isCorrect ? 'var(--color-success)' : 'var(--color-danger)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>Câu {q.number} ({q.points}đ)</strong>
                  {isCorrect ? (
                    <span className="badge badge-success">
                      <CheckCircle2 size={14} aria-hidden="true" /> Đúng
                    </span>
                  ) : (
                    <span className="badge badge-danger">
                      <XCircle size={14} aria-hidden="true" /> Sai
                    </span>
                  )}
                </div>
                <div className="kr-text" style={{ fontSize: '0.9rem' }}>{q.prompt}</div>
                <div style={{ fontSize: '0.84rem' }}>
                  Đáp án đúng: <strong className="kr-text">{q.options[q.correctIndex]}</strong>
                  {chosen !== undefined && !isCorrect && (
                    <span style={{ color: 'var(--color-danger-text)' }}> · Bạn chọn: {q.options[chosen]}</span>
                  )}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>{q.explanation}</div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // ACTIVE EXAM SCREEN
  if (activeExam && currentSection && currentQuestion) {
    const answeredCount = currentSection.questions.filter((q) =>
      q.kind === 'mcq' ? mcqAnswers[q.id] !== undefined : Boolean(writingAnswers[q.id]?.trim())
    ).length;

    return (
      <section aria-label="Phòng thi thử TOPIK" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Sticky Section Header */}
        <div
          className="card"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            padding: '10px 12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn"
              style={{ minHeight: 36, padding: '4px 10px', fontSize: '0.8rem' }}
              onClick={() => setActiveExam(null)}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Thoát</span>
            </button>
            <span style={{ fontWeight: 800, fontSize: '0.88rem' }}>{currentSection.title}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              className={`badge ${secondsLeft < 180 ? 'badge-danger' : 'badge-hint'}`}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              <Clock size={14} aria-hidden="true" />
              {formatTime(secondsLeft)}
            </span>
            <button
              type="button"
              className={`btn ${omrOpen ? 'btn-primary' : ''}`}
              style={{ minHeight: 36, padding: '4px 10px', fontSize: '0.8rem' }}
              onClick={() => setOmrOpen((p) => !p)}
              aria-expanded={omrOpen}
            >
              <Grid3X3 size={15} aria-hidden="true" />
              <span>OMR ({answeredCount}/{currentSection.questions.length})</span>
            </button>
          </div>
        </div>

        {/* OMR Sheet Grid */}
        {omrOpen && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem' }}>
              <strong>Phiếu trả lời OMR · {currentSection.title}</strong>
              <span style={{ color: 'var(--color-text-muted)' }}>Đã làm {answeredCount}/{currentSection.questions.length}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(42px, 1fr))', gap: 6 }}>
              {currentSection.questions.map((q, idx) => {
                const isDone =
                  q.kind === 'mcq' ? mcqAnswers[q.id] !== undefined : Boolean(writingAnswers[q.id]?.trim());
                const isFlagged = Boolean(flagged[q.id]);
                const isCurrent = idx === qIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setQIdx(idx);
                      setOmrOpen(false);
                    }}
                    style={{
                      minHeight: 38,
                      borderRadius: 'var(--radius-sm)',
                      border: isCurrent
                        ? '2px solid var(--color-primary)'
                        : isFlagged
                          ? '2px solid var(--color-hint-text)'
                          : '1px solid var(--color-border-strong)',
                      background: isDone ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                      color: isDone ? 'var(--color-primary-dark)' : 'var(--color-text)',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                    }}
                  >
                    {q.number}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Question Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="badge badge-primary">
              Câu {currentQuestion.number} · {currentQuestion.points} điểm
            </span>
            <button
              type="button"
              className={`btn ${flagged[currentQuestion.id] ? 'btn-primary' : ''}`}
              style={{ minHeight: 34, padding: '4px 10px', fontSize: '0.78rem' }}
              onClick={() =>
                setFlagged((prev) => ({ ...prev, [currentQuestion.id]: !prev[currentQuestion.id] }))
              }
            >
              <Flag size={13} aria-hidden="true" />
              <span>{flagged[currentQuestion.id] ? 'Đã đánh dấu' : 'Đánh dấu'}</span>
            </button>
          </div>

          {currentQuestion.kind === 'mcq' ? (
            <McqQuestionBody
              question={currentQuestion}
              chosen={mcqAnswers[currentQuestion.id]}
              playsUsed={playCounts[currentQuestion.id] ?? 0}
              onSelect={(optIdx) =>
                setMcqAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }))
              }
              onPlayAudio={() => {
                const used = playCounts[currentQuestion.id] ?? 0;
                if (used >= 2 || !currentQuestion.audioText) return;
                setPlayCounts((prev) => ({ ...prev, [currentQuestion.id]: used + 1 }));
                void speakKorean(currentQuestion.audioText, { rate: 0.92 });
              }}
            />
          ) : (
            <WritingQuestionBody
              question={currentQuestion}
              value={writingAnswers[currentQuestion.id] ?? ''}
              aiGrade={aiGrades[currentQuestion.id]}
              grading={gradingId === currentQuestion.id}
              error={gradeErrors[currentQuestion.id]}
              onChange={(val) =>
                setWritingAnswers((prev) => ({ ...prev, [currentQuestion.id]: val }))
              }
              onGrade={() => void handleAiGrade(currentQuestion)}
            />
          )}

          {/* Bottom Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 4 }}>
            <button
              type="button"
              className="btn"
              disabled={qIdx === 0}
              onClick={() => setQIdx((p) => p - 1)}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Trước</span>
            </button>

            {qIdx + 1 < currentSection.questions.length ? (
              <button type="button" className="btn btn-primary" onClick={() => setQIdx((p) => p + 1)}>
                <span>Tiếp</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleNextSectionOrSubmit}>
                <FileCheck2 size={16} aria-hidden="true" />
                <span>
                  {sectionIdx + 1 < activeExam.sections.length ? 'Sang tiết tiếp theo' : 'Nộp bài thi'}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // LOBBY SCREEN
  return (
    <section aria-label="Thi thử TOPIK hoàn chỉnh" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileCheck2 size={20} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Phòng thi mô phỏng TOPIK chuẩn</h2>
          </div>
          <button
            type="button"
            className="btn"
            style={{ minHeight: 36, padding: '4px 10px', fontSize: '0.78rem' }}
            onClick={() => setKeyOpen((p) => !p)}
          >
            <KeyRound size={14} aria-hidden="true" />
            <span>{keyInput ? 'Đã cài AI Key' : 'Cài đặt AI Key'}</span>
          </button>
        </div>
        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
          Mục tiêu hiện tại: <strong>TOPIK {targetTopik}</strong>. Đề thi mô phỏng đủ tiết Nghe → Viết (AI chấm câu 51–54) → Đọc kèm phiếu OMR.
        </p>

        {keyOpen && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', paddingTop: 4 }}>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => {
                setKeyInput(e.target.value);
                setKeySavedMsg('');
              }}
              placeholder="Dán Gemini API Key (lưu trên trình duyệt)..."
              aria-label="Gemini API Key"
              style={{
                flex: '1 1 200px',
                minHeight: 38,
                padding: '6px 10px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border-strong)',
                background: 'var(--color-surface)',
                fontSize: '0.84rem',
              }}
            />
            <button
              type="button"
              className="btn btn-primary"
              style={{ minHeight: 38, padding: '6px 12px', fontSize: '0.82rem' }}
              onClick={() => {
                saveGeminiKey(keyInput);
                setKeySavedMsg('Đã lưu!');
              }}
            >
              Lưu Key
            </button>
            {keySavedMsg && <span className="badge badge-success">{keySavedMsg}</span>}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {savedDraft && (() => {
          const draftExam = TOPIK_MOCK_EXAMS.find((e) => e.id === savedDraft.examId);
          if (!draftExam) return null;
          return (
            <div
              className="card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
                borderColor: 'var(--color-primary)',
                background: 'var(--color-primary-soft)',
              }}
            >
              <div style={{ fontSize: '0.86rem' }}>
                <strong>Bài thi đang làm dở:</strong> {draftExam.title} (Tiết {savedDraft.sectionIdx + 1} · còn {formatTime(savedDraft.secondsLeft)})
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-primary" style={{ minHeight: 36, fontSize: '0.82rem' }} onClick={resumeDraft}>
                  Tiếp tục làm
                </button>
                <button
                  type="button"
                  className="btn"
                  style={{ minHeight: 36, fontSize: '0.82rem' }}
                  onClick={() => {
                    saveDraft(null);
                    setSavedDraft(null);
                  }}
                >
                  Bỏ nháp
                </button>
              </div>
            </div>
          );
        })()}
        {TOPIK_MOCK_EXAMS.map((exam) => {
          const best = bestScores[exam.id];
          const isRecommended =
            (targetTopik <= 2 && exam.minLevel === 1) || (targetTopik >= 3 && exam.minLevel === 3);
          return (
            <article
              key={exam.id}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                borderColor: isRecommended ? 'var(--color-primary)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                    <span className="badge badge-primary">{exam.levelLabel}</span>
                    <span className="badge badge-hint">{exam.durationMinutes} phút · {exam.totalPoints}đ</span>
                    {best !== undefined && (
                      <span className="badge badge-success">Cao nhất: {best}/{exam.totalPoints}đ</span>
                    )}
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.04rem' }}>{exam.title}</h3>
                  <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                    {exam.subtitle}
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${exam.sections.length}, minmax(0, 1fr))`, gap: 8 }}>
                {exam.sections.map((sec, idx) => (
                  <button
                    key={sec.id}
                    type="button"
                    className="btn"
                    style={{
                      flexDirection: 'column',
                      padding: '8px 6px',
                      fontSize: '0.78rem',
                      gap: 2,
                      minHeight: 54,
                    }}
                    onClick={() => startExam(exam, idx)}
                    title={`Bắt đầu từ ${sec.title}`}
                  >
                    <span style={{ fontWeight: 800 }}>{sec.title.split('·')[1]?.trim() ?? sec.title}</span>
                    <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>
                      {sec.questions.length} câu · {sec.durationMinutes}p
                    </span>
                  </button>
                ))}
              </div>

              <button type="button" className="btn btn-primary" onClick={() => startExam(exam, 0)}>
                <Play size={16} aria-hidden="true" />
                <span>Thi Full từ đầu ({exam.sections.reduce((s, sec) => s + sec.questions.length, 0)} câu)</span>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function McqQuestionBody({
  question,
  chosen,
  playsUsed,
  onSelect,
  onPlayAudio,
}: {
  question: TopikMcqQuestion;
  chosen?: number;
  playsUsed: number;
  onSelect: (idx: number) => void;
  onPlayAudio: () => void;
}) {
  return (
    <>
      {question.section === 'listening' && question.audioText && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            disabled={playsUsed >= 2}
            onClick={onPlayAudio}
          >
            <Volume2 size={18} aria-hidden="true" />
            <span>{playsUsed >= 2 ? 'Đã hết 2 lần nghe' : `Nghe đoạn hội thoại (${2 - playsUsed}/2)`}</span>
          </button>
        </div>
      )}

      {question.passage && (
        <div
          className="kr-text"
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--color-surface-subtle)',
            border: '1px solid var(--color-border)',
            whiteSpace: 'pre-line',
            fontSize: '0.98rem',
            lineHeight: 1.65,
          }}
        >
          {question.passage}
        </div>
      )}

      <div className="kr-text" style={{ fontWeight: 700, fontSize: '0.98rem' }}>
        {question.prompt}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {question.options.map((opt, idx) => {
          const isSelected = chosen === idx;
          return (
            <button
              key={idx}
              type="button"
              className={`btn ${isSelected ? 'btn-primary' : ''}`}
              style={{
                justifyContent: 'flex-start',
                textAlign: 'left',
                padding: '10px 14px',
                fontWeight: isSelected ? 700 : 500,
              }}
              onClick={() => onSelect(idx)}
            >
              <span style={{ opacity: 0.75, marginRight: 6 }}>{idx + 1}.</span>
              <span className="kr-text">{opt}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

function WritingQuestionBody({
  question,
  value,
  aiGrade,
  grading,
  error,
  onChange,
  onGrade,
}: {
  question: TopikWritingQuestion;
  value: string;
  aiGrade?: AiGradeResult;
  grading: boolean;
  error?: string;
  onChange: (val: string) => void;
  onGrade: () => void;
}) {
  const [showSample, setShowSample] = useState(false);
  const charCount = value.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{question.prompt}</div>

      {question.passage && (
        <div
          className="kr-text"
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--color-surface-subtle)',
            border: '1px solid var(--color-border)',
            whiteSpace: 'pre-line',
            fontSize: '0.92rem',
            lineHeight: 1.65,
          }}
        >
          {question.passage}
        </div>
      )}

      <textarea
        rows={question.number === 54 ? 7 : 4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Nhập bài viết tiếng Hàn của bạn..."
        aria-label={`Bài viết câu ${question.number}`}
        style={{
          width: '100%',
          padding: '10px 12px',
          borderRadius: 'var(--radius-sm)',
          border: '1.5px solid var(--color-border-strong)',
          background: 'var(--color-surface)',
          fontSize: '0.95rem',
          lineHeight: 1.6,
          resize: 'vertical',
        }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
          Số ký tự: <strong>{charCount}자</strong>
          {question.minChars && question.maxChars ? ` (khuyến nghị ${question.minChars}~${question.maxChars}자)` : ''}
        </span>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn"
            style={{ minHeight: 38, padding: '6px 12px', fontSize: '0.82rem' }}
            onClick={() => setShowSample((p) => !p)}
          >
            {showSample ? 'Ẩn bài mẫu' : 'Xem bài mẫu'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ minHeight: 38, padding: '6px 12px', fontSize: '0.84rem' }}
            disabled={grading || !value.trim()}
            onClick={onGrade}
          >
            {grading ? <Loader2 size={15} aria-hidden="true" /> : <Sparkles size={15} aria-hidden="true" />}
            <span>{grading ? 'AI đang chấm...' : 'Chấm bài bằng AI'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="badge badge-danger" style={{ alignSelf: 'flex-start' }}>
          {error}
        </div>
      )}

      {aiGrade && (
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--color-success-soft)',
            border: '1px solid var(--color-success)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            fontSize: '0.86rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ color: 'var(--color-success-dark)' }}>Kết quả chấm AI (Gemini)</strong>
            <span className="badge badge-success">{aiGrade.totalScore} / {aiGrade.maxScore} điểm</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 6 }}>
            <div><strong>Nội dung:</strong> {aiGrade.breakdown.content}</div>
            <div><strong>Ngữ pháp:</strong> {aiGrade.breakdown.grammar}</div>
            <div><strong>Từ vựng:</strong> {aiGrade.breakdown.vocabulary}</div>
          </div>
          <div><strong>Nhận xét:</strong> {aiGrade.feedback}</div>
          {aiGrade.corrections && aiGrade.corrections.length > 0 && (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {aiGrade.corrections.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          )}
          {aiGrade.improvedSample && (
            <div className="kr-text" style={{ padding: '6px 10px', background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)' }}>
              <strong>Gợi ý viết hay hơn:</strong> {aiGrade.improvedSample}
            </div>
          )}
        </div>
      )}

      {showSample && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--color-surface-subtle)',
            border: '1px solid var(--color-border)',
            fontSize: '0.85rem',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div><strong>Tiêu chí:</strong> {question.rubricHint}</div>
          <div className="kr-text" style={{ whiteSpace: 'pre-line' }}>
            <strong>Bài mẫu:</strong> {'\n'}{question.modelAnswer}
          </div>
        </div>
      )}
    </div>
  );
}
