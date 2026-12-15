import { describe, expect, it } from 'vitest';
import { TOPIK_MOCK_EXAMS } from '../../data/topikMockExams';

const VIETNAMESE_DIACRITIC_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

const GRAMMAR_FORMULA_RE = /\b[NVA]\s*\+\s*/;

describe('TOPIK Full Mock Exams (Official NIIED Blueprint)', () => {
  it('provides a full 70-question TOPIK I exam summing to 200 points', () => {
    const topik1 = TOPIK_MOCK_EXAMS.find((e) => e.id === 'topik1-full');
    expect(topik1).toBeDefined();
    expect(topik1!.sections).toHaveLength(2);

    const [listen, read] = topik1!.sections;
    expect(listen.kind).toBe('listening');
    expect(listen.questions).toHaveLength(30);
    expect(listen.questions.reduce((s, q) => s + q.points, 0)).toBe(100);
    expect(listen.questions[0].number).toBe(1);
    expect(listen.questions[29].number).toBe(30);

    expect(read.kind).toBe('reading');
    expect(read.questions).toHaveLength(40);
    expect(read.questions.reduce((s, q) => s + q.points, 0)).toBe(100);
    expect(read.questions[0].number).toBe(31);
    expect(read.questions[39].number).toBe(70);
  });

  it('provides a full 104-question TOPIK II exam summing to 300 points', () => {
    const topik2 = TOPIK_MOCK_EXAMS.find((e) => e.id === 'topik2-full');
    expect(topik2).toBeDefined();
    expect(topik2!.sections).toHaveLength(3);

    const [listen, write, read] = topik2!.sections;
    expect(listen.kind).toBe('listening');
    expect(listen.questions).toHaveLength(50);
    expect(listen.questions.reduce((s, q) => s + q.points, 0)).toBe(100);

    expect(write.kind).toBe('writing');
    expect(write.questions).toHaveLength(4);
    expect(write.questions.reduce((s, q) => s + q.points, 0)).toBe(100);

    expect(read.kind).toBe('reading');
    expect(read.questions).toHaveLength(50);
    expect(read.questions.reduce((s, q) => s + q.points, 0)).toBe(100);
  });

  it('contains 100% Korean exam text (no Vietnamese translations or N+grammar formulas inside questions)', () => {
    const seenIds = new Set<string>();

    for (const exam of TOPIK_MOCK_EXAMS) {
      for (const sec of exam.sections) {
        for (const q of sec.questions) {
          expect(seenIds.has(q.id)).toBe(false);
          seenIds.add(q.id);

          expect(VIETNAMESE_DIACRITIC_RE.test(q.prompt)).toBe(false);
          if (q.passage) {
            expect(VIETNAMESE_DIACRITIC_RE.test(q.passage)).toBe(false);
          }

          if (q.kind === 'mcq') {
            if (q.audioText) {
              expect(VIETNAMESE_DIACRITIC_RE.test(q.audioText)).toBe(false);
            }
            expect(q.options).toHaveLength(4);
            expect(new Set(q.options).size).toBe(4);
            for (const opt of q.options) {
              expect(VIETNAMESE_DIACRITIC_RE.test(opt)).toBe(false);
              expect(GRAMMAR_FORMULA_RE.test(opt)).toBe(false);
            }
          }
        }
      }
    }
  });
});
