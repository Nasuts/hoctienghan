import { describe, expect, it } from 'vitest';
import { TOPIK_MOCK_EXAMS } from '../../data/topikMockExams';

describe('TOPIK Full Mock Exams', () => {
  it('provides a full 70-question TOPIK I exam (30 listening + 40 reading)', () => {
    const topik1 = TOPIK_MOCK_EXAMS.find((e) => e.id === 'topik1-full');
    expect(topik1).toBeDefined();
    expect(topik1!.sections).toHaveLength(2);
    expect(topik1!.sections[0].kind).toBe('listening');
    expect(topik1!.sections[0].questions).toHaveLength(30);
    expect(topik1!.sections[1].kind).toBe('reading');
    expect(topik1!.sections[1].questions).toHaveLength(40);
  });

  it('provides a full 104-question TOPIK II exam (50 listening + 4 writing + 50 reading)', () => {
    const topik2 = TOPIK_MOCK_EXAMS.find((e) => e.id === 'topik2-full');
    expect(topik2).toBeDefined();
    expect(topik2!.sections).toHaveLength(3);
    expect(topik2!.sections[0].kind).toBe('listening');
    expect(topik2!.sections[0].questions).toHaveLength(50);
    expect(topik2!.sections[1].kind).toBe('writing');
    expect(topik2!.sections[1].questions).toHaveLength(4);
    expect(topik2!.sections[2].kind).toBe('reading');
    expect(topik2!.sections[2].questions).toHaveLength(50);
  });
});
