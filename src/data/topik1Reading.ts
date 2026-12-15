import type { TopikMcqQuestion } from './topikTypes';

export const TOPIK1_READING_QUESTIONS: TopikMcqQuestion[] = [
  {
    id: 't1-r-31',
    number: 31,
    kind: 'mcq',
    section: 'reading',
    passage: '아버지는 회사에 다니십니다. 어머니는 학교에서 학생들을 가르치십니다.',
    prompt: '무엇에 대한 이야기입니까? 알맞은 것을 고르십시오.',
    options: ['취미', '직업', '날씨', '쇼핑'],
    correctIndex: 1,
    points: 2,
    explanation: 'Đoạn văn nói về công việc của bố (đi làm ở công ty) và mẹ (dạy học sinh ở trường), nên chủ đề là nghề nghiệp (직업).'
  },
  {
    id: 't1-r-32',
    number: 32,
    kind: 'mcq',
    section: 'reading',
    passage: '오늘은 아침부터 비가 많이 옵니다. 바람도 많이 불어서 조금 춥습니다.',
    prompt: '무엇에 대한 이야기입니까? 알맞은 것을 고르십시오.',
    options: ['건강', '음식', '장소', '날씨'],
    correctIndex: 3,
    points: 2,
    explanation: 'Đoạn văn miêu tả trời mưa to từ sáng, gió thổi mạnh và hơi lạnh, nên chủ đề là thời tiết (날씨).'
  },
  {
    id: 't1-r-33',
    number: 33,
    kind: 'mcq',
    section: 'reading',
    passage: '저는 주말마다 공원에서 자전거를 탑니다. 저녁에는 집에서 음악도 자주 듣습니다.',
    prompt: '무엇에 대한 이야기입니까? 알맞은 것을 고르십시오.',
    options: ['취미', '여행', '약속', '공부'],
    correctIndex: 0,
    points: 2,
    explanation: 'Đoạn văn kể về các hoạt động yêu thích lúc rảnh rỗi như đạp xe ở công viên và nghe nhạc, nên chủ đề là sở thích (취미).'
  },
  {
    id: 't1-r-34',
    number: 34,
    kind: 'mcq',
    section: 'reading',
    passage: '날씨가 아주 덥습니다. 그래서 시원한 물을 자주 (   ).',
    prompt: '(   )에 들어갈 가장 알맞은 것을 고르십시오.',
    options: ['입습니다', '읽습니다', '마십니다', '신습니다'],
    correctIndex: 2,
    points: 2,
    explanation: 'Trời rất nóng nên thường xuyên uống nước mát; động từ phù hợp với 물 (nước) là 마십니다 (uống).'
  },
  {
    id: 't1-r-35',
    number: 35,
    kind: 'mcq',
    section: 'reading',
    passage: '우리 집에서 지하철역까지 걸어서 오 분 걸립니다. 역이 아주 (   ).',
    prompt: '(   )에 들어갈 가장 알맞은 것을 고르십시오.',
    options: ['가깝습니다', '비쌉니다', '무겁습니다', '어렵습니다'],
    correctIndex: 0,
    points: 2,
    explanation: 'Đi bộ từ nhà đến ga tàu điện ngầm chỉ mất 5 phút nên nhà ga rất gần (가깝습니다).'
  },
  {
    id: 't1-r-36',
    number: 36,
    kind: 'mcq',
    section: 'reading',
    passage: '내일은 친구의 생일입니다. 백화점에 가서 선물을 (   ) 합니다.',
    prompt: '(   )에 들어갈 가장 알맞은 것을 고르십시오.',
    options: ['고르고', '골라도', '고르지만', '고르려고'],
    correctIndex: 3,
    points: 2,
    explanation: 'Cấu trúc -(으)려고 하다 diễn tả dự định hoặc ý định đi trung tâm thương mại để chọn quà sinh nhật cho bạn.'
  },
  {
    id: 't1-r-37',
    number: 37,
    kind: 'mcq',
    section: 'reading',
    passage: '선생님께서 친절하게 가르쳐 주셨습니다. 선생님 (   ) 한국어 실력이 많이 늘었습니다.',
    prompt: '(   )에 들어갈 가장 알맞은 것을 고르십시오.',
    options: ['대신에', '덕분에', '밖에', '전에'],
    correctIndex: 1,
    points: 3,
    explanation: 'Danh từ + 덕분에 mang nghĩa "nhờ có...", phù hợp để bày tỏ kết quả tích cực là năng lực tiếng Hàn tiến bộ nhờ giáo viên dạy tận tình.'
  },
  {
    id: 't1-r-38',
    number: 38,
    kind: 'mcq',
    section: 'reading',
    passage: '(   ) 매운 음식을 잘 못 먹었습니다. 지금은 떡볶이와 김치찌개를 아주 좋아합니다.',
    prompt: '(   )에 들어갈 가장 알맞은 것을 고르십시오.',
    options: ['앞으로는', '나중에는', '전에는', '다음에는'],
    correctIndex: 2,
    points: 3,
    explanation: 'Câu đầu dùng thì quá khứ (못 먹었습니다) đối lập với 지금은 (bây giờ) ở câu sau, nên từ phù hợp là 전에는 (trước đây).'
  },
  {
    id: 't1-r-39',
    number: 39,
    kind: 'mcq',
    section: 'reading',
    passage: '도서관에서는 조용히 해야 합니다. 큰 소리로 이야기하면 (   ).',
    prompt: '(   )에 들어갈 가장 알맞은 것을 고르십시오.',
    options: ['좋습니다', '괜찮습니다', '고맙습니다', '안 됩니다'],
    correctIndex: 3,
    points: 2,
    explanation: 'Ở thư viện phải giữ trật tự nên nói chuyện to tiếng là không được phép (-(으)면 안 됩니다).'
  },
  {
    id: 't1-r-40',
    number: 40,
    kind: 'mcq',
    section: 'reading',
    passage:
      '[외국인 한국 요리 교실 안내]\n• 일시: 5월 16일(토) 오전 10시 ~ 12시\n• 장소: 시민문화센터 3층 요리실\n• 참가비: 무료 (재료비 포함)\n• 신청 방법: 홈페이지에서 미리 신청',
    prompt: '다음을 읽고 맞지 않는 것을 고르십시오.',
    options: [
      '요리 교실은 토요일 오전에 합니다.',
      '재료비는 따로 내야 합니다.',
      '시민문화센터 3층에서 진행합니다.',
      '인터넷으로 먼저 신청해야 합니다.'
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Thông báo ghi phí tham gia là miễn phí bao gồm cả tiền nguyên liệu (무료 - 재료비 포함), nên câu nói phải trả riêng tiền nguyên liệu là sai.'
  },
  {
    id: 't1-r-41',
    number: 41,
    kind: 'mcq',
    section: 'reading',
    passage:
      '[한빛 미술관 입장권]\n• 관람일: 2026년 10월 9일(금)\n• 관람 시간: 09:30 ~ 18:00 (입장 마감 17:00)\n• 인원: 어른 2명 (1인 5,000원)\n• 합계: 10,000원 (카드 결제)\n※ 전시실 안에서는 사진 촬영이 금지됩니다.',
    prompt: '다음을 읽고 맞지 않는 것을 고르십시오.',
    options: [
      '오후 다섯 시 삼십 분에도 입장할 수 있습니다.',
      '어른 두 명이 미술관에 갑니다.',
      '입장료는 카드로 계산했습니다.',
      '전시실 안에서 사진을 찍으면 안 됩니다.'
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Vé ghi hạn chót vào cửa là 17:00 (입장 마감 17:00), nên không thể vào cửa lúc 5 giờ 30 chiều.'
  },
  {
    id: 't1-r-42',
    number: 42,
    kind: 'mcq',
    section: 'reading',
    passage:
      '[제12회 가을 꽃 축제]\n• 기간: 10월 1일(목) ~ 10월 11일(일)\n• 장소: 남산 호수공원 일대\n• 주요 행사: 꽃길 걷기, 전통 음악 공연, 꽃차 만들기\n• 안내 사항: 비가 와도 행사는 그대로 진행됩니다. 주차장이 좁으니 대중교통을 이용해 주십시오.',
    prompt: '다음을 읽고 맞지 않는 것을 고르십시오.',
    options: [
      '축제는 시월 십일일까지 열립니다.',
      '축제에서 꽃차를 만들어 볼 수 있습니다.',
      '비가 오면 축제 행사가 취소됩니다.',
      '버스나 지하철을 타고 가는 것이 좋습니다.'
    ],
    correctIndex: 2,
    points: 3,
    explanation: 'Hướng dẫn ghi rõ dù trời mưa sự kiện vẫn diễn ra bình thường (비가 와도 행사는 그대로 진행됩니다), nên thông tin bị hủy khi trời mưa là sai.'
  },
  {
    id: 't1-r-43',
    number: 43,
    kind: 'mcq',
    section: 'reading',
    passage:
      '수민 씨, 저 민호예요. 오늘 저녁에 같이 영화 보기로 했는데 갑자기 회사에 급한 일이 생겼어요. 정말 미안하지만 우리 약속을 이번 주 토요일 오후로 바꾸면 어떨까요? 답장 기다릴게요.',
    prompt: '다음의 내용과 같은 것을 고르십시오.',
    options: [
      '수민 씨는 회사에 급한 일이 생겼습니다.',
      '두 사람은 오늘 저녁에 영화를 봤습니다.',
      '민호 씨는 약속 날짜를 바꾸고 싶어 합니다.',
      '두 사람은 토요일 오전에 만나기로 했습니다.'
    ],
    correctIndex: 2,
    points: 3,
    explanation: 'Minho có việc gấp ở công ty nên nhắn tin đề nghị đổi lịch hẹn sang chiều thứ Bảy tuần này.'
  },
  {
    id: 't1-r-44',
    number: 44,
    kind: 'mcq',
    section: 'reading',
    passage:
      '오늘은 아침 일찍 가족들과 함께 기차를 타고 부산에 갔습니다. 바닷가 근처 식당에서 맛있는 회를 먹고 사진도 많이 찍었습니다. 저녁에는 야경이 아름다운 다리를 구경한 후에 호텔로 돌아왔습니다.',
    prompt: '다음의 내용과 같은 것을 고르십시오.',
    options: [
      '혼자서 기차를 타고 부산에 갔습니다.',
      '바다 근처에 있는 식당에서 식사했습니다.',
      '아침에 다리의 야경을 구경했습니다.',
      '당일치기로 여행하고 집에 돌아왔습니다.'
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Trong bài ghi rõ tác giả đã ăn gỏi cá ngon tại nhà hàng gần bờ biển (바닷가 근처 식당에서 맛있는 회를 먹고).'
  },
  {
    id: 't1-r-45',
    number: 45,
    kind: 'mcq',
    section: 'reading',
    passage:
      '안녕하세요? 지난주에 인터넷으로 파란색 가방을 주문한 김지영입니다. 오늘 택배를 받았는데 제가 주문한 파란색이 아니라 검은색 가방이 왔습니다. 내일 가방을 다시 보낼 테니 파란색으로 교환해 주시기 바랍니다.',
    prompt: '다음의 내용과 같은 것을 고르십시오.',
    options: [
      '김지영 씨는 가게에 직접 가서 가방을 샀습니다.',
      '김지영 씨는 검은색 가방을 주문했습니다.',
      '김지영 씨는 가방을 환불받고 싶어 합니다.',
      '배달된 가방의 색깔이 주문한 것과 달랐습니다.'
    ],
    correctIndex: 3,
    points: 3,
    explanation: 'Kim Jiyoung đặt túi màu xanh nhưng lại nhận được túi màu đen, tức là màu túi được giao khác với màu đã đặt.'
  },
  {
    id: 't1-r-46',
    number: 46,
    kind: 'mcq',
    section: 'reading',
    passage:
      '사람들은 보통 운동을 하려면 헬스장에 가거나 특별한 도구가 필요하다고 생각합니다. 하지만 일상생활 속에서도 얼마든지 운동을 할 수 있습니다. 엘리베이터 대신 계단을 이용하거나 한 정거장 먼저 내려서 걷는 것도 좋은 방법입니다. 건강을 지키려면 이렇게 작은 습관부터 시작하는 것이 중요합니다.',
    prompt: '다음을 읽고 중심 생각을 고르십시오.',
    options: [
      '생활 속의 작은 습관으로도 건강을 지킬 수 있습니다.',
      '운동을 시작하기 전에 좋은 도구를 사야 합니다.',
      '매일 헬스장에 가야 운동 효과를 볼 수 있습니다.',
      '출퇴근 시간에는 엘리베이터를 타는 것이 편리합니다.'
    ],
    correctIndex: 0,
    points: 3,
    explanation: 'Ý chính của đoạn văn nằm ở câu cuối: có thể rèn luyện và giữ gìn sức khỏe ngay từ những thói quen nhỏ trong sinh hoạt hằng ngày.'
  },
  {
    id: 't1-r-47',
    number: 47,
    kind: 'mcq',
    section: 'reading',
    passage:
      '저는 외국어를 배울 때 단어를 외우는 것보다 드라마를 보는 것을 더 좋아합니다. 드라마를 보면 사람들이 실제로 자주 쓰는 자연스러운 표현을 배울 수 있기 때문입니다. 또한 그 나라의 문화와 생활 모습도 함께 이해할 수 있어서 재미있습니다. 그래서 외국어를 재미있게 배우고 싶은 사람들에게 드라마 시청을 추천합니다.',
    prompt: '다음을 읽고 중심 생각을 고르십시오.',
    options: [
      '외국어를 잘하려면 단어장을 먼저 다 외워야 합니다.',
      '드라마를 보면 외국어와 문화를 효과적으로 배울 수 있습니다.',
      '외국 드라마는 자막 없이 봐야 실력이 빨리 늡니다.',
      '문화를 이해한 다음에 외국어 공부를 시작해야 합니다.'
    ],
    correctIndex: 1,
    points: 3,
    explanation: 'Tác giả khuyên nên xem phim truyền hình vì vừa học được cách diễn đạt ngoại ngữ tự nhiên vừa hiểu thêm văn hóa của nước đó.'
  },
  {
    id: 't1-r-48',
    number: 48,
    kind: 'mcq',
    section: 'reading',
    passage:
      '요즘 물건을 사고 쉽게 버리는 사람들이 많습니다. 하지만 나에게는 필요 없는 물건이 다른 사람에게는 꼭 필요한 것일 수도 있습니다. 중고 시장을 이용하면 안 쓰는 물건을 나누어 쓸 수 있고 환경도 보호할 수 있습니다. 물건을 버리기 전에 다른 사람과 나누어 쓸 방법을 먼저 생각해 보면 좋겠습니다.',
    prompt: '다음을 읽고 중심 생각을 고르십시오.',
    options: [
      '새 물건을 살 때는 가격을 꼼꼼하게 비교해야 합니다.',
      '집 안을 깨끗하게 정리하려면 안 쓰는 물건을 빨리 버려야 합니다.',
      '환경을 보호하기 위해 쇼핑을 전혀 하지 말아야 합니다.',
      '필요 없는 물건은 버리지 말고 다른 사람과 나누어 쓰는 것이 좋습니다.'
    ],
    correctIndex: 3,
    points: 2,
    explanation: 'Đoạn văn khuyên trước khi vứt bỏ đồ không dùng nữa thì nên nghĩ cách chia sẻ lại cho người khác để tránh lãng phí và bảo vệ môi trường.'
  },
  {
    id: 't1-r-49',
    number: 49,
    kind: 'mcq',
    section: 'reading',
    passage:
      '저는 지난달에 회사 근처로 이사를 했습니다. 새 집은 방이 넓고 깨끗해서 마음에 들었습니다. ( ㉠ ) 밤마다 집 앞 도로에서 차 소리가 너무 크게 들려서 잠을 잘 수 없었습니다. 고민 끝에 지난 주말에 두꺼운 커튼을 사서 창문에 달았습니다. 커튼을 단 후에는 소리가 훨씬 줄어들어서 요즘은 밤에 푹 잘 수 있습니다.',
    prompt: '( ㉠ )에 들어갈 알맞은 말을 고르십시오.',
    options: ['그러나', '그래서', '그러면', '그리고'],
    correctIndex: 0,
    points: 2,
    explanation: 'Câu trước khen nhà mới rộng và sạch, câu sau nêu nhược điểm ồn tiếng xe vào ban đêm nên cần liên từ đối lập 그러나 (tuy nhiên).'
  },
  {
    id: 't1-r-50',
    number: 50,
    kind: 'mcq',
    section: 'reading',
    passage:
      '저는 지난달에 회사 근처로 이사를 했습니다. 새 집은 방이 넓고 깨끗해서 마음에 들었습니다. ( ㉠ ) 밤마다 집 앞 도로에서 차 소리가 너무 크게 들려서 잠을 잘 수 없었습니다. 고민 끝에 지난 주말에 두꺼운 커튼을 사서 창문에 달았습니다. 커튼을 단 후에는 소리가 훨씬 줄어들어서 요즘은 밤에 푹 잘 수 있습니다.',
    prompt: '이 글의 내용과 같은 것을 고르십시오.',
    options: [
      '이 사람은 집이 좁아서 다시 이사를 했습니다.',
      '이 사람은 이사하기 전부터 두꺼운 커튼을 썼습니다.',
      '커튼을 단 뒤에 밤에 들리던 차 소리가 작아졌습니다.',
      '이 사람의 새 집은 회사에서 아주 먼 곳에 있습니다.'
    ],
    correctIndex: 2,
    points: 3,
    explanation: 'Câu cuối đoạn văn cho biết sau khi treo rèm dày thì tiếng ồn giảm hẳn (커튼을 단 후에는 소리가 훨씬 줄어들어서).'
  },
  {
    id: 't1-r-51',
    number: 51,
    kind: 'mcq',
    section: 'reading',
    passage:
      '우리 동네에는 오래된 작은 빵집이 하나 있습니다. 이 빵집의 주인아저씨는 매일 새벽 네 시에 일어나서 신선한 재료로 직접 빵을 만듭니다. ( ㉠ ) 아침 여덟 시에 가게 문을 열면 따뜻한 빵을 사려는 손님들이 줄을 섭니다. 오후 늦게 가면 인기 있는 빵은 이미 다 팔려서 살 수 없습니다. 아저씨는 남은 빵이 있으면 저녁마다 동네 어린이집에 무료로 나누어 주십니다.',
    prompt: '( ㉠ )에 들어갈 알맞은 말을 고르십시오.',
    options: ['그래도', '그런데', '그래서', '하지만'],
    correctIndex: 2,
    points: 3,
    explanation: 'Vì chủ tiệm làm bánh trực tiếp từ nguyên liệu tươi mỗi sáng sớm nên khi mở cửa lúc 8 giờ khách xếp hàng mua; liên từ chỉ kết quả là 그래서 (vì vậy).'
  },
  {
    id: 't1-r-52',
    number: 52,
    kind: 'mcq',
    section: 'reading',
    passage:
      '우리 동네에는 오래된 작은 빵집이 하나 있습니다. 이 빵집의 주인아저씨는 매일 새벽 네 시에 일어나서 신선한 재료로 직접 빵을 만듭니다. ( ㉠ ) 아침 여덟 시에 가게 문을 열면 따뜻한 빵을 사려는 손님들이 줄을 섭니다. 오후 늦게 가면 인기 있는 빵은 이미 다 팔려서 살 수 없습니다. 아저씨는 남은 빵이 있으면 저녁마다 동네 어린이집에 무료로 나누어 주십니다.',
    prompt: '이 글의 내용과 같은 것을 고르십시오.',
    options: [
      '빵집 주인은 저녁에 남은 빵을 어린이집에 줍니다.',
      '이 빵집은 새벽 네 시부터 손님들에게 빵을 팝니다.',
      '오후 늦게 가야 인기 있는 빵을 살 수 있습니다.',
      '빵집 주인은 다른 공장에서 만든 빵을 가져와서 팝니다.'
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Câu cuối bài nêu rõ nếu còn bánh thừa thì mỗi buổi tối bác chủ tiệm đều tặng miễn phí cho nhà trẻ trong khu phố.'
  },
  {
    id: 't1-r-53',
    number: 53,
    kind: 'mcq',
    section: 'reading',
    passage:
      '한국의 지하철역 안에는 책을 빌릴 수 있는 작은 도서관인 스마트 도서관이 있습니다. 이 도서관은 직원이 없지만 기계에 회원 카드를 대면 누구나 쉽게 책을 빌릴 수 있습니다. 아침 일찍부터 밤늦게까지 운영하기 때문에 바쁜 직장인들에게 인기가 많습니다. 빌린 책은 같은 기계에 다시 넣기만 하면 바로 반납이 됩니다. ( ㉠ ) 따로 시간을 내서 큰 도서관까지 가지 않아도 되니까 정말 편리합니다.',
    prompt: '( ㉠ )에 들어갈 알맞은 말을 고르십시오.',
    options: ['반면에', '이처럼', '오히려', '만약에'],
    correctIndex: 1,
    points: 2,
    explanation: '이처럼 (như thế này) dùng để tổng kết các tiện ích vừa nêu ở trên trước khi kết luận rằng không cần tốn thời gian đến thư viện lớn.'
  },
  {
    id: 't1-r-54',
    number: 54,
    kind: 'mcq',
    section: 'reading',
    passage:
      '한국의 지하철역 안에는 책을 빌릴 수 있는 작은 도서관인 스마트 도서관이 있습니다. 이 도서관은 직원이 없지만 기계에 회원 카드를 대면 누구나 쉽게 책을 빌릴 수 있습니다. 아침 일찍부터 밤늦게까지 운영하기 때문에 바쁜 직장인들에게 인기가 많습니다. 빌린 책은 같은 기계에 다시 넣기만 하면 바로 반납이 됩니다. ( ㉠ ) 따로 시간을 내서 큰 도서관까지 가지 않아도 되니까 정말 편리합니다.',
    prompt: '이 글의 내용과 같은 것을 고르십시오.',
    options: [
      '스마트 도서관에서는 직원이 직접 책을 골라 줍니다.',
      '스마트 도서관은 낮 시간에만 이용할 수 있습니다.',
      '책을 반납하려면 큰 도서관으로 직접 가야 합니다.',
      '회원 카드가 있으면 지하철역 기계에서 책을 빌릴 수 있습니다.'
    ],
    correctIndex: 3,
    points: 3,
    explanation: 'Bài viết cho biết dù không có nhân viên nhưng chỉ cần quẹt thẻ hội viên vào máy ở ga tàu điện ngầm là ai cũng dễ dàng mượn được sách.'
  },
  {
    id: 't1-r-55',
    number: 55,
    kind: 'mcq',
    section: 'reading',
    passage:
      '저는 어렸을 때 사람들 앞에서 이야기하는 것이 부끄러워서 발표를 잘 못했습니다. 대학교에 들어간 후에도 발표 시간만 되면 얼굴이 빨개지고 목소리가 떨렸습니다. 이 문제를 고치고 싶어서 학교 말하기 동아리에 들어가 매주 연습을 시작했습니다. 처음에는 실수도 많이 했지만 친구들이 끝까지 박수를 치며 응원해 주었습니다. 꾸준히 노력한 결과 지금은 많은 사람들 앞에서도 ( ㉠ ) 발표할 수 있게 되었습니다.',
    prompt: '( ㉠ )에 들어갈 알맞은 말을 고르십시오.',
    options: ['걱정하면서', '후회하면서', '구경하면서', '자신 있게'],
    correctIndex: 3,
    points: 3,
    explanation: 'Nhờ kiên trì luyện tập và được bạn bè cổ vũ, hiện nay nhân vật đã có thể thuyết trình một cách tự tin (자신 있게) trước đông người.'
  },
  {
    id: 't1-r-56',
    number: 56,
    kind: 'mcq',
    section: 'reading',
    passage:
      '저는 어렸을 때 사람들 앞에서 이야기하는 것이 부끄러워서 발표를 잘 못했습니다. 대학교에 들어간 후에도 발표 시간만 되면 얼굴이 빨개지고 목소리가 떨렸습니다. 이 문제를 고치고 싶어서 학교 말하기 동아리에 들어가 매주 연습을 시작했습니다. 처음에는 실수도 많이 했지만 친구들이 끝까지 박수를 치며 응원해 주었습니다. 꾸준히 노력한 결과 지금은 많은 사람들 앞에서도 ( ㉠ ) 발표할 수 있게 되었습니다.',
    prompt: '이 글의 내용과 같은 것을 고르십시오.',
    options: [
      '이 사람은 어렸을 때부터 발표를 아주 잘했습니다.',
      '이 사람은 말하기 동아리에서 매주 발표 연습을 했습니다.',
      '동아리 친구들은 이 사람이 실수할 때마다 화를 냈습니다.',
      '이 사람은 지금도 사람들 앞에서 말하는 것을 피합니다.'
    ],
    correctIndex: 1,
    points: 2,
    explanation: 'Trong bài nêu rõ để khắc phục điểm yếu, tác giả đã tham gia câu lạc bộ nói của trường và luyện tập hằng tuần.'
  },
  {
    id: 't1-r-57',
    number: 57,
    kind: 'mcq',
    section: 'reading',
    passage:
      '(가) 지난주 일요일에 친구와 함께 북한산에 올라갔습니다.\n(나) 그래서 우리는 중간에 바위에 앉아 물을 마시며 잠시 쉬었습니다.\n(다) 산에 올라가는 길은 생각보다 가파르고 힘들었습니다.\n(라) 조금 쉰 뒤에 다시 걸어서 드디어 산 정상에 도착했습니다.',
    prompt: '다음을 순서대로 맞게 나열한 것을 고르십시오.',
    options: [
      '(가) - (다) - (나) - (라)',
      '(가) - (나) - (라) - (다)',
      '(다) - (가) - (나) - (라)',
      '(다) - (라) - (가) - (나)'
    ],
    correctIndex: 0,
    points: 3,
    explanation: 'Trình tự hợp lý là: (가) đi leo núi Bukhansan -> (다) đường lên dốc và mệt -> (나) vì vậy ngồi nghỉ uống nước giữa đường -> (라) nghỉ một chút rồi đi tiếp tới đỉnh núi.'
  },
  {
    id: 't1-r-58',
    number: 58,
    kind: 'mcq',
    section: 'reading',
    passage:
      '(가) 이런 할인 혜택 덕분에 손님들은 돈을 아낄 수 있어서 좋아합니다.\n(나) 요즘 일회용 컵 사용을 줄이기 위해 개인 컵을 가지고 다니는 사람들이 많습니다.\n(다) 또한 쓰레기양도 크게 줄어들어 환경 보호에도 큰 도움이 됩니다.\n(라) 커피 전문점들도 개인 컵을 가져오는 손님에게 음료 가격을 할인해 주고 있습니다.',
    prompt: '다음을 순서대로 맞게 나열한 것을 고르십시오.',
    options: [
      '(가) - (다) - (나) - (라)',
      '(나) - (가) - (라) - (다)',
      '(나) - (라) - (가) - (다)',
      '(라) - (나) - (다) - (가)'
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Trình tự hợp lý là: (나) nhiều người mang bình cá nhân -> (라) các quán cà phê cũng giảm giá cho khách mang bình -> (가) nhờ ưu đãi giảm giá này khách tiết kiệm được tiền -> (다) ngoài ra còn giảm rác thải giúp bảo vệ môi trường.'
  },
  {
    id: 't1-r-59',
    number: 59,
    kind: 'mcq',
    section: 'reading',
    passage:
      '예전에는 전통 시장이 복잡하고 불편하다고 생각하는 젊은 사람들이 많았습니다. 최근에는 전통 시장들이 손님들을 모으기 위해 다양한 변화를 시도하고 있습니다. ( ㉠ ) 먼저 시장에 지붕을 설치해서 비가 오는 날에도 편하게 장을 볼 수 있게 만들었습니다. ( ㉡ ) 이 가게들에서는 다른 곳에서 맛보기 어려운 특별한 간식과 음료를 팔아서 인기가 많습니다. ( ㉢ ) 게다가 이제는 카드 결제와 배달 서비스까지 가능해져서 쇼핑이 훨씬 편리해졌습니다. ( ㉣ )',
    prompt:
      '다음 문장이 들어갈 곳으로 가장 알맞은 것을 고르십시오.\n「또한 시장 골목 안에 젊은 사람들이 좋아하는 작은 카페와 식당들도 문을 열었습니다.」',
    options: ['( ㉠ )', '( ㉡ )', '( ㉢ )', '( ㉣ )'],
    correctIndex: 1,
    points: 2,
    explanation: 'Câu cần chèn nhắc đến các quán cà phê và nhà hàng nhỏ mới mở, khớp trực tiếp với cụm 이 가게들에서는 (ở những cửa hàng này) ngay sau vị trí ( ㉡ ).'
  },
  {
    id: 't1-r-60',
    number: 60,
    kind: 'mcq',
    section: 'reading',
    passage:
      '예전에는 전통 시장이 복잡하고 불편하다고 생각하는 젊은 사람들이 많았습니다. 최근에는 전통 시장들이 손님들을 모으기 위해 다양한 변화를 시도하고 있습니다. ( ㉠ ) 먼저 시장에 지붕을 설치해서 비가 오는 날에도 편하게 장을 볼 수 있게 만들었습니다. ( ㉡ ) 이 가게들에서는 다른 곳에서 맛보기 어려운 특별한 간식과 음료를 팔아서 인기가 많습니다. ( ㉢ ) 게다가 이제는 카드 결제와 배달 서비스까지 가능해져서 쇼핑이 훨씬 편리해졌습니다. ( ㉣ )',
    prompt: '이 글의 내용과 같은 것을 고르십시오.',
    options: [
      '전통 시장에서는 아직 카드로 계산할 수 없습니다.',
      '비가 오는 날에는 전통 시장에서 장을 보기가 어렵습니다.',
      '전통 시장의 물건은 배달 서비스를 이용할 수 없습니다.',
      '요즘 전통 시장은 손님들을 위해 여러 가지 변화를 하고 있습니다.'
    ],
    correctIndex: 3,
    points: 3,
    explanation: 'Đoạn văn trình bày việc các chợ truyền thống gần đây thực hiện nhiều thay đổi như lắp mái che, thanh toán thẻ và giao hàng để thu hút khách.'
  },
  {
    id: 't1-r-61',
    number: 61,
    kind: 'mcq',
    section: 'reading',
    passage:
      '아주머니, 안녕하세요? 작년에 아주머니 댁에서 하숙했던 유학생 수빈이에요. 고향으로 돌아온 지 벌써 반년이 지났는데 그동안 건강하게 잘 지내셨지요? 한국에서 공부할 때 아주머니께서 매일 아침 따뜻한 국과 밥을 차려 주셔서 타지에서도 외롭지 않았습니다. 특히 제가 감기에 걸려 아팠을 때 밤새 간호해 주신 일은 평생 ( ㉠ ). 다음 달에 회사 출장으로 서울에 가게 되었는데 꼭 찾아뵙고 인사드리고 싶습니다.',
    prompt: '( ㉠ )에 들어갈 가장 알맞은 것을 고르십시오.',
    options: [
      '기다릴 것 같습니다',
      '물어보려고 합니다',
      '잊지 못할 것입니다',
      '고치지 않을 것입니다'
    ],
    correctIndex: 2,
    points: 2,
    explanation: 'Người viết bày tỏ lòng biết ơn vì được bác chủ nhà chăm sóc suốt đêm khi bị ốm, nên việc đó cả đời sẽ không thể nào quên (잊지 못할 것입니다).'
  },
  {
    id: 't1-r-62',
    number: 62,
    kind: 'mcq',
    section: 'reading',
    passage:
      '아주머니, 안녕하세요? 작년에 아주머니 댁에서 하숙했던 유학생 수빈이에요. 고향으로 돌아온 지 벌써 반년이 지났는데 그동안 건강하게 잘 지내셨지요? 한국에서 공부할 때 아주머니께서 매일 아침 따뜻한 국과 밥을 차려 주셔서 타지에서도 외롭지 않았습니다. 특히 제가 감기에 걸려 아팠을 때 밤새 간호해 주신 일은 평생 ( ㉠ ). 다음 달에 회사 출장으로 서울에 가게 되었는데 꼭 찾아뵙고 인사드리고 싶습니다.',
    prompt: '이 글을 쓴 이유로 가장 알맞은 것을 고르십시오.',
    options: [
      '감사한 마음을 전하고 방문 계획을 알리려고',
      '서울에서 새로 지낼 하숙집을 소개받으려고',
      '한국 음식 만드는 방법을 자세히 물어보려고',
      '출장 일정이 취소된 것에 대해 사과하려고'
    ],
    correctIndex: 0,
    points: 3,
    explanation: 'Bức thư được viết nhằm gửi lời cảm ơn tới bác chủ nhà trọ cũ và báo tin tháng sau đi công tác Seoul sẽ ghé thăm.'
  },
  {
    id: 't1-r-63',
    number: 63,
    kind: 'mcq',
    section: 'reading',
    passage:
      '주민 여러분께 안내 말씀드립니다. 최근 아파트 단지 내 자전거 보관소에 오랫동안 주인이 찾아가지 않은 고장 난 자전거들이 많아졌습니다. 이로 인해 자전거를 이용하는 주민들이 보관할 자리가 부족해 큰 불편을 겪고 있습니다. 관리사무소에서는 다음 주 월요일부터 금요일까지 사용하지 않는 자전거에 안내 스티커를 붙일 예정입니다. 한 달 뒤에도 스티커가 그대로 붙어 있는 자전거는 주인이 없는 것으로 보고 따로 모아 정리할 계획이니 주민 여러분의 협조를 부탁드립니다.',
    prompt: '이 글을 쓴 이유로 가장 알맞은 것을 고르십시오.',
    options: [
      '보관소에 방치된 자전거를 정리하는 계획을 알리려고',
      '자전거를 안전하게 타는 방법을 주민들에게 교육하려고',
      '새로 만든 자전거 보관소의 위치를 주민들에게 소개하려고',
      '고장 난 자전거를 무료로 고쳐 주는 행사를 홍보하려고'
    ],
    correctIndex: 0,
    points: 2,
    explanation: 'Ban quản lý viết thông báo này để báo cho cư dân biết kế hoạch dán nhãn và dọn dẹp những xe đạp hỏng bị bỏ quên lâu ngày tại nhà để xe.'
  },
  {
    id: 't1-r-64',
    number: 64,
    kind: 'mcq',
    section: 'reading',
    passage:
      '주민 여러분께 안내 말씀드립니다. 최근 아파트 단지 내 자전거 보관소에 오랫동안 주인이 찾아가지 않은 고장 난 자전거들이 많아졌습니다. 이로 인해 자전거를 이용하는 주민들이 보관할 자리가 부족해 큰 불편을 겪고 있습니다. 관리사무소에서는 다음 주 월요일부터 금요일까지 사용하지 않는 자전거에 안내 스티커를 붙일 예정입니다. 한 달 뒤에도 스티커가 그대로 붙어 있는 자전거는 주인이 없는 것으로 보고 따로 모아 정리할 계획이니 주민 여러분의 협조를 부탁드립니다.',
    prompt: '이 글의 내용과 같은 것을 고르십시오.',
    options: [
      '현재 아파트 자전거 보관소에는 빈자리가 아주 많습니다.',
      '사용하지 않는 자전거에 먼저 안내 스티커를 붙일 것입니다.',
      '스티커를 붙인 다음 날 바로 자전거를 모두 치울 것입니다.',
      '주민들은 관리사무소에 가서 직접 스티커를 받아야 합니다.'
    ],
    correctIndex: 1,
    points: 3,
    explanation: 'Thông báo nêu rõ văn phòng quản lý sẽ dán nhãn thông báo lên các xe đạp không sử dụng từ thứ Hai đến thứ Sáu tuần sau trước khi xử lý sau một tháng.'
  },
  {
    id: 't1-r-65',
    number: 65,
    kind: 'mcq',
    section: 'reading',
    passage:
      '한국에서는 아이가 태어난 지 일 년이 되는 날에 가족과 친척들을 초대해 돌잔치를 엽니다. ( ㉠ ) 이 잔치는 아이가 일 년 동안 아프지 않고 건강하게 자란 것을 축하하는 자리입니다. ( ㉡ ) 돌잔치에서 가장 중요한 순서는 아이 앞에 여러 가지 물건을 놓고 잡게 하는 돌잡이입니다. ( ㉢ ) 상 위에는 보통 실, 책, 돈, 청진기 같은 물건들을 올려놓습니다. ( ㉣ ) 예를 들어 아이가 실을 잡으면 오래 살고 책을 잡으면 공부를 잘할 것이라고 믿습니다.',
    prompt:
      '다음 문장이 들어갈 곳으로 가장 알맞은 것을 고르십시오.\n「사람들은 아이가 고른 물건을 보고 그 아이의 미래와 건강을 짐작해 봅니다.」',
    options: ['( ㉠ )', '( ㉡ )', '( ㉢ )', '( ㉣ )'],
    correctIndex: 3,
    points: 2,
    explanation: 'Câu cần chèn nói mọi người nhìn đồ vật bé chọn để đoán tương lai và sức khỏe, nối liền mạch với câu ví dụ cụ thể (예를 들어...) ngay sau vị trí ( ㉣ ).'
  },
  {
    id: 't1-r-66',
    number: 66,
    kind: 'mcq',
    section: 'reading',
    passage:
      '한국에서는 아이가 태어난 지 일 년이 되는 날에 가족과 친척들을 초대해 돌잔치를 엽니다. ( ㉠ ) 이 잔치는 아이가 일 년 동안 아프지 않고 건강하게 자란 것을 축하하는 자리입니다. ( ㉡ ) 돌잔치에서 가장 중요한 순서는 아이 앞에 여러 가지 물건을 놓고 잡게 하는 돌잡이입니다. ( ㉢ ) 상 위에는 보통 실, 책, 돈, 청진기 같은 물건들을 올려놓습니다. ( ㉣ ) 예를 들어 아이가 실을 잡으면 오래 살고 책을 잡으면 공부를 잘할 것이라고 믿습니다.',
    prompt: '이 글의 내용과 같은 것을 고르십시오.',
    options: [
      '돌잔치는 아이가 학교에 입학하는 날에 하는 행사입니다.',
      '돌잡이는 부모가 아이에게 줄 선물을 직접 고르는 순서입니다.',
      '한국 사람들은 돌잡이에서 실을 잡으면 오래 산다고 생각합니다.',
      '돌잔치에는 가족 외에 다른 친척들은 초대하지 않습니다.'
    ],
    correctIndex: 2,
    points: 3,
    explanation: 'Câu cuối bài giải thích rằng người Hàn Quốc tin nếu đứa trẻ bắt lấy cuộn chỉ (실) trong nghi thức 돌잡이 thì sẽ sống lâu.'
  },
  {
    id: 't1-r-67',
    number: 67,
    kind: 'mcq',
    section: 'reading',
    passage:
      '지난주 수요일 아침에 저는 출근길 버스 안에서 깜빡 잠이 들었습니다. 내릴 정류장을 지나칠 뻔해서 급하게 버스에서 내렸는데 회사 앞에 도착하고 나서야 가방이 없다는 것을 알게 되었습니다. 가방 안에는 그날 오후 회의에서 발표할 중요한 노트북과 서류가 들어 있어서 눈앞이 캄캄했습니다. 저는 당황하지 않고 곧바로 버스 회사 사무실에 전화를 걸어 제가 탔던 버스 번호와 내린 시간을 말씀드렸습니다. 다행히 버스 기사님께서 종점에서 제 가방을 발견하고 ( ㉠ ) 덕분에 오후 회의를 무사히 마칠 수 있었습니다.',
    prompt: '( ㉠ )에 들어갈 가장 알맞은 것을 고르십시오.',
    options: [
      '새 노트북으로 바꾸어 주신',
      '사무실에 잘 보관해 두신',
      '회의 시간을 미루어 주신',
      '정류장 위치를 물어보신'
    ],
    correctIndex: 1,
    points: 3,
    explanation: 'Nhờ tài xế xe buýt phát hiện chiếc túi ở bến cuối và cất giữ cẩn thận tại văn phòng (사무실에 잘 보관해 두신) nên nhân vật lấy lại được túi để họp buổi chiều.'
  },
  {
    id: 't1-r-68',
    number: 68,
    kind: 'mcq',
    section: 'reading',
    passage:
      '지난주 수요일 아침에 저는 출근길 버스 안에서 깜빡 잠이 들었습니다. 내릴 정류장을 지나칠 뻔해서 급하게 버스에서 내렸는데 회사 앞에 도착하고 나서야 가방이 없다는 것을 알게 되었습니다. 가방 안에는 그날 오후 회의에서 발표할 중요한 노트북과 서류가 들어 있어서 눈앞이 캄캄했습니다. 저는 당황하지 않고 곧바로 버스 회사 사무실에 전화를 걸어 제가 탔던 버스 번호와 내린 시간을 말씀드렸습니다. 다행히 버스 기사님께서 종점에서 제 가방을 발견하고 ( ㉠ ) 덕분에 오후 회의를 무사히 마칠 수 있었습니다.',
    prompt: '이 글의 내용과 같은 것을 고르십시오.',
    options: [
      '이 사람은 버스에서 급하게 내리다가 가방을 두고 내렸습니다.',
      '이 사람은 버스 안에서 가방이 없어진 것을 바로 알았습니다.',
      '가방을 찾지 못해서 그날 오후 회의에서 발표를 못 했습니다.',
      '버스 기사가 회사 앞으로 직접 가방을 가져다주었습니다.'
    ],
    correctIndex: 0,
    points: 3,
    explanation: 'Nhân vật ngủ gật trên xe buýt, suýt lỡ trạm nên vội xuống xe và để quên túi trên xe.'
  },
  {
    id: 't1-r-69',
    number: 69,
    kind: 'mcq',
    section: 'reading',
    passage:
      '제가 사는 빌라 사람들은 그동안 엘리베이터에서 만나도 인사만 겨우 나눌 정도로 서로 어색한 사이였습니다. 그런데 올봄에 건물 옥상에 작은 텃밭을 함께 만들면서 분위기가 완전히 달라졌습니다. 주민들은 각자 상추와 방울토마토, 고추 등을 심고 매일 저녁 옥상에 올라가 물을 주었습니다. ( ㉠ ) 자연스럽게 채소 키우는 방법을 이야기하며 서로의 안부도 묻게 되었습니다. 지난 주말에는 우리가 직접 기른 채소를 수확해서 옥상에서 함께 저녁 식사도 했습니다. 작은 텃밭 하나가 이웃 사이에 따뜻하게 정을 나누는 소중한 공간을 만들어 주었습니다.',
    prompt: '( ㉠ )에 들어갈 가장 알맞은 것을 고르십시오.',
    options: [
      '채소 값이 갑자기 비싸져서',
      '옥상 문을 항상 잠가 두어서',
      '자주 마주치고 함께 일하면서',
      '다른 동네로 이사를 가면서'
    ],
    correctIndex: 2,
    points: 3,
    explanation: 'Mỗi tối cư dân đều lên sân thượng tưới cây nên khi thường xuyên chạm mặt và cùng làm việc (자주 마주치고 함께 일하면서), họ tự nhiên trò chuyện và hỏi thăm nhau.'
  },
  {
    id: 't1-r-70',
    number: 70,
    kind: 'mcq',
    section: 'reading',
    passage:
      '제가 사는 빌라 사람들은 그동안 엘리베이터에서 만나도 인사만 겨우 나눌 정도로 서로 어색한 사이였습니다. 그런데 올봄에 건물 옥상에 작은 텃밭을 함께 만들면서 분위기가 완전히 달라졌습니다. 주민들은 각자 상추와 방울토마토, 고추 등을 심고 매일 저녁 옥상에 올라가 물을 주었습니다. ( ㉠ ) 자연스럽게 채소 키우는 방법을 이야기하며 서로의 안부도 묻게 되었습니다. 지난 주말에는 우리가 직접 기른 채소를 수확해서 옥상에서 함께 저녁 식사도 했습니다. 작은 텃밭 하나가 이웃 사이에 따뜻하게 정을 나누는 소중한 공간을 만들어 주었습니다.',
    prompt: '이 글의 내용과 같은 것을 고르십시오.',
    options: [
      '이 빌라 주민들은 예전부터 가족처럼 친하게 지냈습니다.',
      '주민들은 시장에서 산 채소로 지난 주말에 저녁을 먹었습니다.',
      '텃밭을 만든 뒤로 주민들이 옥상에 올라가는 일이 줄었습니다.',
      '옥상 텃밭 덕분에 이웃들과 서로 가까워질 수 있었습니다.'
    ],
    correctIndex: 3,
    points: 3,
    explanation: 'Đoạn văn kể rằng nhờ khu vườn rau nhỏ trên sân thượng mà những người hàng xóm vốn ngại ngùng đã trở nên thân thiết và gắn bó với nhau hơn.'
  }
];
