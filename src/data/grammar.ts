import type { GrammarPoint } from '../types/learning';

export const GRAMMAR_POINTS: GrammarPoint[] = [
  {
    id: 'grammar-imnida',
    pattern: 'N + 입니다 / 입니까?',
    title: 'Là ... (Trang trọng)',
    meaning: 'Giới thiệu bản thân, nghề nghiệp, quốc tịch một cách lịch sự, trang trọng.',
    usage: 'Gắn trực tiếp sau danh từ (không phân biệt có patchim hay không). Câu hỏi đổi thành 입니까?.',
    examples: [
      {
        korean: '저는 베트남 사람입니다.',
        romanization: 'jeoneun beteunam saram-imnida',
        meaning: 'Tôi là người Việt Nam.',
      },
      {
        korean: '학생입니까?',
        romanization: 'haksaeng-imnikka?',
        meaning: 'Bạn là học sinh phải không ạ?',
      },
    ],
  },
  {
    id: 'grammar-ieyo',
    pattern: 'N + 이에요 / 예요',
    title: 'Là ... (Thân mật lịch sự)',
    meaning: 'Dùng phổ biến trong giao tiếp hằng ngày để nói "là cái gì / ai".',
    usage: 'Danh từ có patchim + 이에요; không có patchim + 예요.',
    examples: [
      {
        korean: '이것은 책이에요.',
        romanization: 'igeoseun chaeg-ieyo',
        meaning: 'Cái này là quyển sách.',
      },
      {
        korean: '저는 민지예요.',
        romanization: 'jeoneun minji-yeyo',
        meaning: 'Tôi là Minji.',
      },
    ],
  },
  {
    id: 'grammar-eun-neun',
    pattern: 'N + 은 / 는',
    title: 'Trợ từ chủ đề',
    meaning: 'Đánh dấu chủ đề của câu ("Về phần...", "Thì..."), thường dùng để giới thiệu hoặc so sánh.',
    usage: 'Có patchim + 은; không có patchim + 는.',
    examples: [
      {
        korean: '오늘은 날씨가 좋아요.',
        romanization: 'oneureun nalssiga joayo',
        meaning: 'Hôm nay thời tiết đẹp.',
      },
      {
        korean: '저는 커피를 좋아해요.',
        romanization: 'jeoneun keopireul joahaeyo',
        meaning: 'Tôi thì thích cà phê.',
      },
    ],
  },
  {
    id: 'grammar-i-ga',
    pattern: 'N + 이 / 가',
    title: 'Trợ từ chủ ngữ',
    meaning: 'Xác định chủ thể thực hiện hành động hoặc trạng thái (nhấn mạnh vào chủ ngữ).',
    usage: 'Có patchim + 이; không có patchim + 가.',
    examples: [
      {
        korean: '친구가 와요.',
        romanization: 'chinguga wayo',
        meaning: 'Bạn tôi đang đến.',
      },
      {
        korean: '비가 많이 와요.',
        romanization: 'biga mani wayo',
        meaning: 'Trời mưa rất nhiều.',
      },
    ],
  },
  {
    id: 'grammar-eul-reul',
    pattern: 'N + 을 / 를',
    title: 'Trợ từ tân ngữ',
    meaning: 'Đứng sau danh từ chịu tác động trực tiếp của động từ.',
    usage: 'Có patchim + 을; không có patchim + 를.',
    examples: [
      {
        korean: '밥을 먹어요.',
        romanization: 'babeul meogeoyo',
        meaning: 'Tôi ăn cơm.',
      },
      {
        korean: '한국어를 공부해요.',
        romanization: 'hangugeoreul gongbuhaeyo',
        meaning: 'Tôi học tiếng Hàn.',
      },
    ],
  },
  {
    id: 'grammar-ayo-eoyo',
    pattern: 'V/A + 아요 / 어요 / 해요',
    title: 'Đuôi câu hiện tại lịch sự',
    meaning: 'Chia động từ / tính từ ở thì hiện tại hoặc thói quen hằng ngày.',
    usage: 'Gốc có nguyên âm ㅏ, ㅗ + 아요; gốc kết thúc 하다 -> 해요; các trường hợp còn lại + 어요.',
    examples: [
      {
        korean: '지금 집에 가요.',
        romanization: 'jigeum jibe gayo',
        meaning: 'Bây giờ tôi về nhà.',
      },
      {
        korean: '김치가 맛있어요.',
        romanization: 'kimchiga masisseoyo',
        meaning: 'Kim chi rất ngon.',
      },
    ],
  },
  {
    id: 'grammar-past',
    pattern: 'V/A + 았어요 / 었어요 / 했어요',
    title: 'Thì quá khứ (Đã...)',
    meaning: 'Diễn tả hành động hoặc trạng thái đã xảy ra trong quá khứ.',
    usage: 'Gốc có ㅏ, ㅗ + 았어요; 하다 -> 했어요; còn lại + 었어요.',
    examples: [
      {
        korean: '어제 영화를 봤어요.',
        romanization: 'eoje yeonghwareul bwasseoyo',
        meaning: 'Hôm qua tôi đã xem phim.',
      },
      {
        korean: '점심을 먹었어요.',
        romanization: 'jeomsimeul meogeosseoyo',
        meaning: 'Tôi đã ăn trưa rồi.',
      },
    ],
  },
  {
    id: 'grammar-go-sipeoyo',
    pattern: 'V + 고 싶어요',
    title: 'Muốn làm gì...',
    meaning: 'Diễn tả mong muốn, nguyện vọng của người nói (hoặc hỏi người nghe).',
    usage: 'Bỏ 다 ở động từ nguyên thể rồi gắn + 고 싶어요.',
    examples: [
      {
        korean: '한국에 가고 싶어요.',
        romanization: 'hanguge gago sipeoyo',
        meaning: 'Tôi muốn đi Hàn Quốc.',
      },
      {
        korean: '시원한 물을 마시고 싶어요.',
        romanization: 'siwonhan mureul masigo sipeoyo',
        meaning: 'Tôi muốn uống nước mát.',
      },
    ],
  },
  {
    id: 'grammar-e',
    pattern: 'N (địa điểm) + 에 가요 / 있어요',
    title: 'Đi đến... / Có ở...',
    meaning: 'Chỉ hướng di chuyển tới địa điểm hoặc vị trí tồn tại của người/vật.',
    usage: 'Gắn 에 trực tiếp sau danh từ chỉ nơi chốn hoặc thời gian.',
    examples: [
      {
        korean: '내일 학교에 가요.',
        romanization: 'naeil hakgyoe gayo',
        meaning: 'Ngày mai tôi đi đến trường.',
      },
      {
        korean: '집 앞에 편의점이 있어요.',
        romanization: 'jip ape pyeonuijeomi isseoyo',
        meaning: 'Trước nhà có cửa hàng tiện lợi.',
      },
    ],
  },
  {
    id: 'grammar-eseo',
    pattern: 'N (địa điểm) + 에서',
    title: 'Ở tại... (nơi diễn ra hành động)',
    meaning: 'Chỉ địa điểm nơi một hành động cụ thể đang diễn ra (ăn, học, mua, làm việc...).',
    usage: 'Phân biệt với 에: dùng 에서 khi đi cùng động từ hành động.',
    examples: [
      {
        korean: '카페에서 공부해요.',
        romanization: 'kape-eseo gongbuhaeyo',
        meaning: 'Tôi học bài ở quán cà phê.',
      },
      {
        korean: '시장에서 과일을 샀어요.',
        romanization: 'sijang-eseo gwaireul sasseoyo',
        meaning: 'Tôi đã mua trái cây ở chợ.',
      },
    ],
  },
  {
    id: 'grammar-euseyo',
    pattern: 'V + (으)세요',
    title: 'Xin hãy... (Đề nghị lịch sự)',
    meaning: 'Yêu cầu, mời hoặc khuyên ai đó làm gì một cách lịch sự.',
    usage: 'Gốc động từ có patchim + 으세요; không có patchim + 세요.',
    examples: [
      {
        korean: '여기에 앉으세요.',
        romanization: 'yeogie anjeuseyo',
        meaning: 'Xin mời ngồi ở đây ạ.',
      },
      {
        korean: '조심히 가세요.',
        romanization: 'josimhi gaseyo',
        meaning: 'Đi cẩn thận nhé.',
      },
    ],
  },
  {
    id: 'grammar-ji-maseyo',
    pattern: 'V + 지 마세요',
    title: 'Xin đừng...',
    meaning: 'Khuyên nhủ hoặc yêu cầu người nghe không làm việc gì đó.',
    usage: 'Bỏ 다 ở động từ nguyên thể rồi gắn + 지 마세요.',
    examples: [
      {
        korean: '걱정하지 마세요.',
        romanization: 'geokjeonghaji maseyo',
        meaning: 'Xin đừng lo lắng.',
      },
      {
        korean: '늦게 자지 마세요.',
        romanization: 'neutge jaji maseyo',
        meaning: 'Đừng ngủ muộn nhé.',
      },
    ],
  },
];
