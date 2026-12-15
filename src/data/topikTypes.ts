export interface TopikMcqQuestion {
  id: string;
  number: number;
  kind: 'mcq';
  section: 'listening' | 'reading';
  audioText?: string;
  passage?: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  points: number;
  explanation: string;
}

export interface TopikWritingQuestion {
  id: string;
  number: 51 | 52 | 53 | 54;
  kind: 'writing';
  section: 'writing';
  prompt: string;
  passage?: string;
  minChars?: number;
  maxChars?: number;
  points: number;
  modelAnswer: string;
  rubricHint: string;
}

export type TopikQuestion = TopikMcqQuestion | TopikWritingQuestion;

export interface TopikExamSection {
  id: string;
  kind: 'listening' | 'writing' | 'reading';
  title: string;
  durationMinutes: number;
  maxPoints: number;
  questions: TopikQuestion[];
}

export interface TopikMockExam {
  id: string;
  title: string;
  subtitle: string;
  levelLabel: string;
  minLevel: 1 | 3;
  totalPoints: 200 | 300;
  durationMinutes: number;
  sections: TopikExamSection[];
}
