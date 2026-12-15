import { TOPIK1_LISTENING_QUESTIONS } from './topik1Listening';
import { TOPIK1_READING_QUESTIONS } from './topik1Reading';
import { TOPIK2_LISTENING_QUESTIONS } from './topik2Listening';
import { TOPIK2_READING_QUESTIONS } from './topik2Reading';
import type {
  TopikExamSection,
  TopikMcqQuestion,
  TopikMockExam,
  TopikQuestion,
  TopikWritingQuestion,
} from './topikTypes';

export type {
  TopikExamSection,
  TopikMcqQuestion,
  TopikMockExam,
  TopikQuestion,
  TopikWritingQuestion,
};

const TOPIK2_WRITING_QUESTIONS: TopikWritingQuestion[] = [
  {
    id: 't2-w-51',
    number: 51,
    kind: 'writing',
    section: 'writing',
    prompt: '다음을 읽고 ㉠과 ㉡에 들어갈 말을 각각 한 문장으로 쓰십시오. (각 5점)',
    passage:
      '[동아리 회원 모집 안내]\n한국어 회화 동아리에서 새 회원을 모집합니다. 한국어 실력을 (   ㉠   ) 누구나 신청할 수 있습니다. 모임은 매주 수요일 오후 5시에 학생회관 2층에서 진행됩니다. 관심 있는 분은 이번 주 금요일까지 이메일로 (   ㉡   ).',
    minChars: 10,
    maxChars: 80,
    points: 10,
    modelAnswer: '㉠: 키우고 싶은 분이라면 / 늘리고 싶은 학생은\n㉡: 신청해 주시기 바랍니다 / 연락해 주십시오',
    rubricHint: 'Dùng đúng văn phong thông báo trang trọng -(으)ㅂ시오 / -기 바랍니다 và cấu trúc điều kiện -(으)면.',
  },
  {
    id: 't2-w-52',
    number: 52,
    kind: 'writing',
    section: 'writing',
    prompt: '다음을 읽고 ㉠과 ㉡에 들어갈 말을 각각 한 문장으로 쓰십시오. (각 5점)',
    passage:
      '사람들은 스트레스를 받을 때 단 음식을 찾곤 한다. 단 음식을 먹으면 일시적으로 기분이 좋아지기 때문이다. 하지만 단 음식을 지나치게 많이 섭취하면 오히려 건강에 해로울 수 있다. 따라서 스트레스를 풀 때는 음식에만 의존하기보다 가벼운 운동을 하거나 충분한 휴식을 (   ㉠   ). 규칙적이고 건강한 생활 습관이 결국 스트레스를 (   ㉡   ).',
    minChars: 10,
    maxChars: 80,
    points: 10,
    modelAnswer: '㉠: 취하는 것이 바람직하다 / 취하는 편이 좋다\n㉡: 줄이는 데 도움이 된다 / 해소해 주기 때문이다',
    rubricHint: 'Giữ đúng thể văn viết -(으)ㄴ/는다, dùng cấu trúc khuyên nhủ/kết luận tự nhiên.',
  },
  {
    id: 't2-w-53',
    number: 53,
    kind: 'writing',
    section: 'writing',
    prompt: '다음을 참고하여 ‘1인 가구 비율의 변화와 증가 원인’에 대한 글을 200~300자로 쓰십시오. 단, 글의 제목을 쓰지 마십시오. (30점)',
    passage:
      '[조사 기관: 통계청]\n• 1인 가구 비율 변화: 2015년 27% → 2020년 31% → 2025년 36%\n• 주요 증가 원인: 직장 및 학업으로 인한 독립(41%), 결혼관의 변화 및 만혼(34%), 고령화로 인한 독거노인 증가(25%)\n• 향후 전망: 소형 주택 및 1인 맞춤형 소비 시장의 지속적 확대 예상',
    minChars: 200,
    maxChars: 300,
    points: 30,
    modelAnswer:
      '통계청의 조사에 따르면 1인 가구 비율이 꾸준히 증가하고 있는 것으로 나타났다. 2015년 27%였던 1인 가구 비율은 2020년 31%로 증가했으며, 2025년에는 36%에 이르렀다. 이러한 증가의 주요 원인으로는 직장 및 학업으로 인한 독립이 41%로 가장 높았고, 결혼관의 변화 및 만혼(34%), 고령화로 인한 독거노인 증가(25%)가 그 뒤를 이었다. 이에 따라 앞으로 소형 주택과 1인 맞춤형 소비 시장이 지속적으로 확대될 것으로 전망된다.',
    rubricHint: 'Nêu đủ nguồn khảo sát, số liệu biến động 3 mốc năm, 3 nguyên nhân theo thứ tự tỷ lệ và dự báo xu hướng bằng thể -(으)ㄴ/는다.',
  },
  {
    id: 't2-w-54',
    number: 54,
    kind: 'writing',
    section: 'writing',
    prompt: '다음을 주제로 하여 자신의 생각을 600~700자로 글을 쓰십시오. 단, 문제를 그대로 옮겨 쓰지 마십시오. (50점)',
    passage:
      '최근 인공지능(AI) 기술이 빠르게 발전하면서 산업과 일상생활 전반에 큰 변화를 가져오고 있습니다. 인공지능 기술의 발전이 우리 사회에 미치는 영향을 살펴보고, 앞으로 우리가 갖추어야 할 태도에 대해 아래의 내용을 중심으로 쓰십시오.\n\n• 인공지능 기술의 발전이 가져오는 긍정적인 효과는 무엇인가?\n• 인공지능의 확산으로 인해 발생할 수 있는 문제점은 무엇인가?\n• 인공지능 시대에 개인과 사회는 각각 어떤 노력을 기울여야 하는가?',
    minChars: 600,
    maxChars: 700,
    points: 50,
    modelAnswer:
      '현대 사회에서 인공지능 기술은 산업 전반과 일상생활에 혁신적인 변화를 일으키고 있다. 먼저 인공지능은 단순하고 반복적인 업무를 자동화하고 방대한 데이터를 신속하게 분석함으로써 생산성과 업무 효율성을 크게 높여 준다. 또한 의료 진단, 실시간 번역, 맞춤형 교육 등 다양한 분야에서 인간의 삶의 질을 향상하는 데 기여하고 있다.\n그러나 이러한 기술 발전의 이면에는 여러 가지 부작용도 존재한다. 자동화가 가속화되면서 기존의 일자리가 줄어들어 고용 불안이 심화될 수 있으며, 개인정보 유출이나 알고리즘의 편향성으로 인한 사회적 갈등과 윤리적 문제도 대두되고 있다.\n따라서 인공지능과 조화롭게 공존하기 위해서는 개인과 사회 모두의 노력이 필요하다. 개인은 비판적 사고력과 창의성, 공감 능력처럼 기계가 대체하기 어려운 고유한 역량을 길러야 한다. 동시에 사회와 정부는 기술 악용을 막기 위한 법적·윤리적 기준을 마련하고, 변화하는 노동 시장에 대비한 재교육 제도를 확충해야 한다. 기술의 발전과 인간의 가치가 균형을 이룰 때 비로소 지속 가능한 미래로 나아갈 수 있을 것이다.',
    rubricHint: 'Bố cục 3 đoạn rõ ràng (tác động tích cực, vấn đề phát sinh, giải pháp cá nhân & xã hội), từ vựng Hán-Hàn học thuật, thể văn -(으)ㄴ/는다.',
  },
];

export const TOPIK_MOCK_EXAMS: TopikMockExam[] = [
  {
    id: 'topik1-full',
    title: 'TOPIK I — Đề thi chuẩn NIIED (70 câu)',
    subtitle: '100% cấu trúc đề thi thật: Tiết 1 Nghe (Câu 1–30) → Tiết 2 Đọc (Câu 31–70)',
    levelLabel: 'TOPIK 1–2',
    minLevel: 1,
    totalPoints: 200,
    durationMinutes: 100,
    sections: [
      {
        id: 't1-listening',
        kind: 'listening',
        title: '1교시 · 듣기 (Câu 1–30)',
        durationMinutes: 40,
        maxPoints: 100,
        questions: TOPIK1_LISTENING_QUESTIONS,
      },
      {
        id: 't1-reading',
        kind: 'reading',
        title: '1교시 · 읽기 (Câu 31–70)',
        durationMinutes: 60,
        maxPoints: 100,
        questions: TOPIK1_READING_QUESTIONS,
      },
    ],
  },
  {
    id: 'topik2-full',
    title: 'TOPIK II — Đề thi chuẩn NIIED (104 câu)',
    subtitle: '100% cấu trúc đề thi thật: 1교시 Nghe (1–50) + Viết (51–54, AI chấm) → 2교시 Đọc (1–50)',
    levelLabel: 'TOPIK 3–6',
    minLevel: 3,
    totalPoints: 300,
    durationMinutes: 180,
    sections: [
      {
        id: 't2-listening',
        kind: 'listening',
        title: '1교시 · 듣기 (Câu 1–50)',
        durationMinutes: 60,
        maxPoints: 100,
        questions: TOPIK2_LISTENING_QUESTIONS,
      },
      {
        id: 't2-writing',
        kind: 'writing',
        title: '1교시 · 쓰기 (Câu 51–54)',
        durationMinutes: 50,
        maxPoints: 100,
        questions: TOPIK2_WRITING_QUESTIONS,
      },
      {
        id: 't2-reading',
        kind: 'reading',
        title: '2교시 · 읽기 (Câu 1–50)',
        durationMinutes: 70,
        maxPoints: 100,
        questions: TOPIK2_READING_QUESTIONS,
      },
    ],
  },
];
