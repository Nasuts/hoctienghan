import { GRAMMAR_POINTS } from './grammar';
import { VOCAB_ITEMS } from './vocab';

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

function buildVocabMcqPool(
  prefix: string,
  section: 'listening' | 'reading',
  minLevel: number,
  maxLevel: number,
  count: number,
  startNumber: number,
  pointsEach: number
): TopikMcqQuestion[] {
  const pool = VOCAB_ITEMS.filter((v) => v.level >= minLevel && v.level <= maxLevel && v.example);
  const questions: TopikMcqQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const item = pool[i % pool.length];
    const distractors = VOCAB_ITEMS.filter((v) => v.id !== item.id && v.level <= maxLevel)
      .slice((i * 3) % Math.max(1, VOCAB_ITEMS.length - 4), ((i * 3) % Math.max(1, VOCAB_ITEMS.length - 4)) + 3);

    const rawOptions = [
      item.korean,
      distractors[0]?.korean ?? '시간',
      distractors[1]?.korean ?? '사람',
      distractors[2]?.korean ?? '마음',
    ];
    const correctIndex = (i % 4) as 0 | 1 | 2 | 3;
    const options = [...rawOptions] as [string, string, string, string];
    // Swap correct answer into deterministic slot
    const temp = options[correctIndex];
    options[correctIndex] = options[0];
    options[0] = temp;

    const blanked = item.example!.includes(item.korean)
      ? item.example!.replace(item.korean, '(     )')
      : `${item.example!} — [${item.meaning}]`;

    if (section === 'listening') {
      questions.push({
        id: `${prefix}-l-${i + 1}`,
        number: startNumber + i,
        kind: 'mcq',
        section: 'listening',
        audioText: item.example!,
        prompt: '다음을 듣고 가장 알맞은 단어 또는 이어질 말을 고르십시오.',
        options,
        correctIndex,
        points: pointsEach,
        explanation: `Câu nghe: "${item.example}" (${item.exampleMeaning ?? item.meaning}). Từ trọng tâm: ${item.korean} (${item.meaning}).`,
      });
    } else {
      questions.push({
        id: `${prefix}-r-${i + 1}`,
        number: startNumber + i,
        kind: 'mcq',
        section: 'reading',
        passage: blanked,
        prompt: `다음을 읽고 빈칸에 들어갈 가장 알맞은 것을 고르십시오. (${item.meaning})`,
        options,
        correctIndex,
        points: pointsEach,
        explanation: `Đáp án đúng là "${item.korean}" (${item.meaning}). Câu đầy đủ: ${item.example}`,
      });
    }
  }

  return questions;
}

function buildGrammarMcqPool(
  prefix: string,
  minLevel: number,
  maxLevel: number,
  count: number,
  startNumber: number,
  pointsEach: number
): TopikMcqQuestion[] {
  const pool = GRAMMAR_POINTS.filter((g) => g.level >= minLevel && g.level <= maxLevel && g.examples.length > 0);
  const questions: TopikMcqQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const g = pool[i % pool.length];
    const ex = g.examples[0];
    const others = pool.filter((x) => x.id !== g.id).slice(0, 3);
    const rawOptions = [
      g.pattern,
      others[0]?.pattern ?? '-(으)니까',
      others[1]?.pattern ?? '-지만',
      others[2]?.pattern ?? '-기 때문에',
    ];
    const correctIndex = ((i + 1) % 4) as 0 | 1 | 2 | 3;
    const options = [...rawOptions] as [string, string, string, string];
    const temp = options[correctIndex];
    options[correctIndex] = options[0];
    options[0] = temp;

    questions.push({
      id: `${prefix}-gr-${i + 1}`,
      number: startNumber + i,
      kind: 'mcq',
      section: 'reading',
      passage: `${ex.korean}\n(${ex.meaning})`,
      prompt: '밑줄 친 문장의 핵심 문법과 의미가 맞는 것을 고르십시오.',
      options,
      correctIndex,
      points: pointsEach,
      explanation: `Mẫu ngữ pháp ${g.pattern}: ${g.meaning}`,
    });
  }

  return questions;
}

const TOPIK1_CURATED_LISTENING: Omit<TopikMcqQuestion, 'number' | 'kind' | 'section' | 'points'>[] = [
  {
    id: 't1l-c1',
    audioText: '지금 몇 시예요? 네 시 삼십 분이에요.',
    prompt: '다음을 듣고 알맞은 대답을 고르십시오.',
    options: ['네, 지금 갑니다.', '네 시 삼십 분이에요.', '학교에 있어요.', '오늘이 월요일이에요.'],
    correctIndex: 1,
    explanation: 'Hỏi giờ (지금 몇 시예요?) → trả lời 4 giờ 30 phút (네 시 삼십 분이에요).',
  },
  {
    id: 't1l-c2',
    audioText: '어제 무엇을 했어요? 도서관에서 책을 읽었어요.',
    prompt: '여자는 어제 무엇을 했습니까?',
    options: ['영화를 봤어요.', '친구를 만났어요.', '책을 읽었어요.', '운동을 했어요.'],
    correctIndex: 2,
    explanation: 'Đoạn nghe nói đã đọc sách ở thư viện (도서관에서 책을 읽었어요).',
  },
  {
    id: 't1l-c3',
    audioText: '이 사과 얼마예요? 한 개에 천 원이에요.',
    prompt: '여기는 어디입니까?',
    options: ['병원', '과일 가게', '우체국', '은행'],
    correctIndex: 1,
    explanation: 'Hỏi giá táo (이 사과 얼마예요?) → ở cửa hàng hoa quả (과일 가게).',
  },
  {
    id: 't1l-c4',
    audioText: '주말에 보통 뭐 해요? 집에서 요리하거나 청소해요.',
    prompt: '남자는 주말에 무엇을 합니까?',
    options: ['등산을 해요.', '요리와 청소를 해요.', '여행을 가요.', '회사에 가요.'],
    correctIndex: 1,
    explanation: 'Cuối tuần thường nấu ăn hoặc dọn dẹp ở nhà.',
  },
  {
    id: 't1l-c5',
    audioText: '손님, 여기서 드실 거예요? 아니요, 포장해 주세요.',
    prompt: '대화의 내용과 같은 것을 고르십시오.',
    options: ['손님은 식당에서 먹습니다.', '손님은 음식을 포장합니다.', '손님은 커피를 주문합니다.', '식당이 문을 닫았습니다.'],
    correctIndex: 1,
    explanation: '포장해 주세요 = gói mang về.',
  },
];

const TOPIK1_CURATED_READING: Omit<TopikMcqQuestion, 'number' | 'kind' | 'section' | 'points'>[] = [
  {
    id: 't1r-c1',
    passage: '저는 매일 아침 공원에서 달립니다. 주말에는 친구와 축구를 합니다.',
    prompt: '무엇에 대한 이야기입니까?',
    options: ['운동', '음식', '날씨', '쇼핑'],
    correctIndex: 0,
    explanation: 'Chạy bộ và đá bóng thuộc chủ đề Thể thao/Vận động (운동).',
  },
  {
    id: 't1r-c2',
    passage: '[박물관 안내]\n• 여는 시간: 09:00 ~ 18:00\n• 쉬는 날: 매주 월요일\n• 입장료: 무료',
    prompt: '다음 안내문의 내용과 같은 것을 고르십시오.',
    options: [
      '월요일에는 박물관에 갈 수 없습니다.',
      '박물관은 밤 9시까지 엽니다.',
      '입장료를 내야 들어갈 수 있습니다.',
      '일요일에는 박물관이 쉽니다.',
    ],
    correctIndex: 0,
    explanation: 'Nghỉ thứ Hai hằng tuần (매주 월요일).',
  },
  {
    id: 't1r-c3',
    passage: '밥을 먹기 ___ 손을 깨끗이 씻으세요.',
    prompt: '빈칸에 들어갈 알맞은 것을 고르십시오.',
    options: ['전에', '후에', '때문에', '동안에'],
    correctIndex: 0,
    explanation: 'Trước khi ăn cơm: 먹기 전에.',
  },
  {
    id: 't1r-c4',
    passage: '[사진 촬영 금지]',
    prompt: '다음 표지판의 뜻으로 알맞은 것을 고르십시오.',
    options: [
      '여기에서 사진을 찍으면 안 됩니다.',
      '여기에서 사진을 찍어 드립니다.',
      '카메라를 여기에 놓으세요.',
      '사진을 무료로 인화해 줍니다.',
    ],
    correctIndex: 0,
    explanation: '사진 촬영 금지 = Cấm chụp ảnh.',
  },
  {
    id: 't1r-c5',
    passage: '약속 시간에 늦어서 친구에게 [미안하다고] 말했습니다.',
    prompt: '밑줄 친 부분과 의미가 비슷한 것을 고르십시오.',
    options: ['죄송하다고', '고맙다고', '반갑다고', '괜찮다고'],
    correctIndex: 0,
    explanation: '미안하다 đồng nghĩa với 죄송하다.',
  },
];

const TOPIK2_WRITING_QUESTIONS: TopikWritingQuestion[] = [
  {
    id: 't2w-51',
    number: 51,
    kind: 'writing',
    section: 'writing',
    prompt: '다음 글을 읽고 ( ㄱ )과 ( ㄴ )에 들어갈 말을 각각 한 문장으로 쓰십시오. (10점)',
    passage:
      '제목: 동아리 회원 모집 안내\n한국어 회화 동아리에서 새 회원을 모집합니다. 한국어 실력을 (   ㄱ   ) 누구나 신청할 수 있습니다. 매주 수요일 오후 5시에 학생회관 2층에서 모입니다. 관심 있는 분은 이메일로 (   ㄴ   ).',
    minChars: 10,
    maxChars: 80,
    points: 10,
    modelAnswer: 'ㄱ: 키우고 싶은 분이라면 / 늘리고 싶은 학생은\nㄴ: 신청해 주시기 바랍니다 / 연락해 주십시오',
    rubricHint: 'Cần dùng đúng văn phong thông báo -(으)ㅂ시오 / -기 바랍니다 và ngữ pháp điều kiện -(으)면.',
  },
  {
    id: 't2w-52',
    number: 52,
    kind: 'writing',
    section: 'writing',
    prompt: '다음 글을 읽고 ( ㄱ )과 ( ㄴ )에 들어갈 말을 각각 한 문장으로 쓰십시오. (10점)',
    passage:
      '사람들은 스트레스를 받을 때 단 음식을 찾곤 한다. 단 음식을 먹으면 기분이 좋아지기 때문이다. 하지만 단 음식을 너무 많이 먹으면 오히려 건강에 해로울 수 있다. 따라서 스트레스를 풀 때는 음식에만 의존하기보다 운동을 하거나 충분한 휴식을 (   ㄱ   ). 건강한 생활 습관이 결국 스트레스를 (   ㄴ   ).',
    minChars: 10,
    maxChars: 80,
    points: 10,
    modelAnswer: 'ㄱ: 취하는 것이 좋다\nㄴ: 줄이는 데 도움이 된다 / 해소해 준다',
    rubricHint: 'Văn phong viết báo cáo/nghị luận thể -다/-는다, dùng cấu trúc khuyên -(으)ㄴ/는 것이 좋다.',
  },
  {
    id: 't2w-53',
    number: 53,
    kind: 'writing',
    section: 'writing',
    prompt: '다음을 참고하여 "서울시 1인 가구 변화 및 주요 원인"에 대한 글을 200~300자로 쓰십시오. (30점)',
    passage:
      '[자료 요약]\n• 1인 가구 비율: 2015년 27% → 2020년 33% → 2025년 38%\n• 주요 원인: 비혼·만혼 증가(42%), 직장·학업으로 인한 독립(35%), 고령화(23%)\n• 향후 전망: 소형 주택 및 1인 맞춤형 서비스 수요 지속 증가 예상',
    minChars: 180,
    maxChars: 320,
    points: 30,
    modelAnswer:
      '서울시의 1인 가구 비율이 꾸준히 증가하고 있는 것으로 나타났다. 2015년 27%였던 1인 가구 비율은 2020년 33%로 늘었으며, 2025년에는 38%에 달했다. 이러한 변화의 가장 큰 원인은 비혼 및 만혼의 증가(42%)이며, 직장이나 학업으로 인한 독립(35%)과 고령화(23%)가 그 뒤를 이었다. 이에 따라 앞으로 소형 주택과 1인 맞춤형 서비스에 대한 수요가 지속적으로 증가할 것으로 전망된다.',
    rubricHint: 'Nêu đủ số liệu tăng theo năm, xếp hạng nguyên nhân, dự báo xu hướng bằng thể -다/-는 것으로 나타났다.',
  },
  {
    id: 't2w-54',
    number: 54,
    kind: 'writing',
    section: 'writing',
    prompt:
      '현대 사회에서 인공지능(AI) 기술이 빠르게 발전하면서 일상생활과 직업 세계에 큰 변화를 가져오고 있습니다. 아래 내용을 중심으로 "인공지능 시대의 긍정적 영향과 과제"에 대해 600~700자로 자신의 생각을 쓰십시오. (50점)',
    passage:
      '1. 인공지능 기술이 우리 생활에 주는 편리함은 무엇인가?\n2. 인공지능의 확산으로 인해 발생할 수 있는 문제점은 무엇인가?\n3. 인공지능과 공존하기 위해 개인과 사회는 어떤 노력을 해야 하는가?',
    minChars: 550,
    maxChars: 750,
    points: 50,
    modelAnswer:
      '현대 사회에서 인공지능 기술은 산업 전반과 일상생활에 혁신적인 변화를 일으키고 있다. 먼저 인공지능은 반복적인 업무를 자동화하고 방대한 데이터를 신속하게 분석함으로써 업무 효율성을 크게 높여 준다. 또한 번역, 의료 진단, 맞춤형 교육 등 다양한 분야에서 인간에게 높은 편리함을 제공한다. 그러나 이러한 발전의 이면에는 여러 문제점도 존재한다. 단순 노동뿐만 아니라 일부 전문직까지 대체되면서 일자리 감소에 대한 불안이 커지고 있으며, 개인정보 유출이나 알고리즘의 편향성과 같은 윤리적 문제도 심각하게 대두되고 있다. 따라서 인공지능 시대에 성공적으로 적응하기 위해서는 개인과 사회 모두의 노력이 필요하다. 개인은 창의성과 공감 능력처럼 인공지능이 대체하기 어려운 역량을 길러야 하며, 사회는 법적·윤리적 규제를 마련하고 재교육 프로그램을 확대해야 한다. 결국 기술의 발전과 인간의 가치가 조화를 이룰 때 비로소 건강한 미래 사회로 나아갈 수 있을 것이다.',
    rubricHint: 'Đủ 3 luận điểm (lợi ích, vấn đề, giải pháp cá nhân & xã hội), bố cục 3-4 đoạn, văn phong -(으)ㄴ/는다.',
  },
];

function buildTopik1Exam(): TopikMockExam {
  const curatedListen: TopikMcqQuestion[] = TOPIK1_CURATED_LISTENING.map((q, idx) => ({
    ...q,
    number: idx + 1,
    kind: 'mcq',
    section: 'listening',
    points: 3,
  }));
  const generatedListen = buildVocabMcqPool('t1-gen', 'listening', 1, 2, 25, 6, 3);
  const listeningQuestions: TopikMcqQuestion[] = [...curatedListen, ...generatedListen].map((q, idx) => ({
    ...q,
    number: idx + 1,
    points: idx < 20 ? 3 : 4, // 20*3 + 10*4 = 100 điểm
  }));

  const curatedRead: TopikMcqQuestion[] = TOPIK1_CURATED_READING.map((q, idx) => ({
    ...q,
    number: idx + 31,
    kind: 'mcq',
    section: 'reading',
    points: 2,
  }));
  const genReadVocab = buildVocabMcqPool('t1-gen', 'reading', 1, 2, 20, 36, 2);
  const genReadGrammar = buildGrammarMcqPool('t1-gen', 1, 2, 15, 56, 3);
  const readingQuestions: TopikMcqQuestion[] = [...curatedRead, ...genReadVocab, ...genReadGrammar].map((q, idx) => ({
    ...q,
    number: 31 + idx,
    points: idx < 20 ? 2 : 3, // 20*2 + 20*3 = 100 điểm
  }));

  return {
    id: 'topik1-full',
    title: 'TOPIK I — Đề thi hoàn chỉnh (70 câu)',
    subtitle: 'Mô phỏng chuẩn kỳ thi thật: Tiết 1 Nghe (30 câu) → Tiết 2 Đọc (40 câu)',
    levelLabel: 'TOPIK 1–2',
    minLevel: 1,
    totalPoints: 200,
    durationMinutes: 100,
    sections: [
      {
        id: 't1-listening',
        kind: 'listening',
        title: 'Tiết 1 · Nghe hiểu (듣기)',
        durationMinutes: 40,
        maxPoints: 100,
        questions: listeningQuestions,
      },
      {
        id: 't1-reading',
        kind: 'reading',
        title: 'Tiết 2 · Đọc hiểu (읽기)',
        durationMinutes: 60,
        maxPoints: 100,
        questions: readingQuestions,
      },
    ],
  };
}

function buildTopik2Exam(): TopikMockExam {
  const listeningQuestions: TopikMcqQuestion[] = buildVocabMcqPool(
    't2-gen',
    'listening',
    3,
    6,
    50,
    1,
    2
  ).map((q, idx) => ({
    ...q,
    number: idx + 1,
    points: 2, // 50 * 2 = 100 điểm
  }));

  const genReadVocab = buildVocabMcqPool('t2-gen', 'reading', 3, 6, 25, 1, 2);
  const genReadGrammar = buildGrammarMcqPool('t2-gen', 3, 6, 25, 26, 2);
  const readingQuestions: TopikMcqQuestion[] = [...genReadVocab, ...genReadGrammar].map((q, idx) => ({
    ...q,
    number: idx + 1,
    points: 2, // 50 * 2 = 100 điểm
  }));

  return {
    id: 'topik2-full',
    title: 'TOPIK II — Đề thi hoàn chỉnh (104 câu)',
    subtitle: 'Chuẩn 3 kỹ năng: Nghe (50 câu) → Viết (51–54, AI chấm) → Đọc (50 câu)',
    levelLabel: 'TOPIK 3–6',
    minLevel: 3,
    totalPoints: 300,
    durationMinutes: 180,
    sections: [
      {
        id: 't2-listening',
        kind: 'listening',
        title: 'Tiết 1 · Nghe hiểu (듣기)',
        durationMinutes: 60,
        maxPoints: 100,
        questions: listeningQuestions,
      },
      {
        id: 't2-writing',
        kind: 'writing',
        title: 'Tiết 1 · Viết (쓰기 51–54)',
        durationMinutes: 50,
        maxPoints: 100,
        questions: TOPIK2_WRITING_QUESTIONS,
      },
      {
        id: 't2-reading',
        kind: 'reading',
        title: 'Tiết 2 · Đọc hiểu (읽기)',
        durationMinutes: 70,
        maxPoints: 100,
        questions: readingQuestions,
      },
    ],
  };
}

export const TOPIK_MOCK_EXAMS: TopikMockExam[] = [buildTopik1Exam(), buildTopik2Exam()];
