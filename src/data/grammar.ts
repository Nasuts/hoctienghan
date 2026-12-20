import type { GrammarPoint } from '../types/learning';
import { GRAMMAR_DETAILS } from './grammarDetails';
import { GRAMMAR_EXTRA_POINTS } from './grammarExtra';

const BASE_GRAMMAR_POINTS: GrammarPoint[] = [
  // ================= TOPIK 1 (Sơ cấp 1) =================
  {
    id: 'grammar-imnida',
    pattern: 'N + 입니다 / 입니까?',
    title: 'Là ... (Trang trọng)',
    level: 1,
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
    level: 1,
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
    level: 1,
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
    level: 1,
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
    level: 1,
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
    level: 1,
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
    level: 1,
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
    id: 'grammar-e',
    pattern: 'N (địa điểm) + 에 가요 / 있어요',
    title: 'Đi đến... / Có ở...',
    level: 1,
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
    level: 1,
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
    id: 'grammar-an',
    pattern: '안 + V/A',
    title: 'Không... (Phủ định ngắn)',
    level: 1,
    meaning: 'Phủ định hành động hoặc trạng thái (không làm / không như thế).',
    usage: 'Đặt 안 ngay trước động từ/tính từ. Với động từ dạng N+하다 (như 공부하다) đặt 안 giữa: 공부 안 해요.',
    examples: [
      {
        korean: '오늘 학교에 안 가요.',
        romanization: 'oneul hakgyoe an gayo',
        meaning: 'Hôm nay tôi không đi học.',
      },
      {
        korean: '김치가 안 매워요.',
        romanization: 'kimchiga an maewoyo',
        meaning: 'Kim chi không cay.',
      },
    ],
  },
  {
    id: 'grammar-mot',
    pattern: '못 + V',
    title: 'Không thể... (Do hoàn cảnh/khả năng)',
    level: 1,
    meaning: 'Muốn làm nhưng không thể làm được vì thiếu khả năng hoặc có lý do khách quan.',
    usage: 'Đặt 못 trước động từ. Với dạng N+하다 thì tách ra: 운동 못 해요.',
    examples: [
      {
        korean: '바빠서 못 가요.',
        romanization: 'bappaseo mot gayo',
        meaning: 'Vì bận nên tôi không đi được.',
      },
      {
        korean: '매운 음식을 못 먹어요.',
        romanization: 'maeun eumsigeul mot meogeoyo',
        meaning: 'Tôi không ăn được đồ cay.',
      },
    ],
  },

  // ================= TOPIK 2 (Sơ cấp 2) =================
  {
    id: 'grammar-go-sipeoyo',
    pattern: 'V + 고 싶어요',
    title: 'Muốn làm gì...',
    level: 2,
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
    id: 'grammar-euseyo',
    pattern: 'V + (으)세요',
    title: 'Xin hãy... (Đề nghị lịch sự)',
    level: 2,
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
    level: 2,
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
  {
    id: 'grammar-future',
    pattern: 'V + (으)ㄹ 거예요',
    title: 'Sẽ... (Thì tương lai)',
    level: 2,
    meaning: 'Diễn tả kế hoạch, dự định hoặc suy đoán trong tương lai.',
    usage: 'Có patchim + 을 거예요; không có patchim + ㄹ 거예요.',
    examples: [
      {
        korean: '내일 친구를 만날 거예요.',
        romanization: 'naeil chingureul mannal geoyeyo',
        meaning: 'Ngày mai tôi sẽ gặp bạn.',
      },
      {
        korean: '집에서 쉴 거예요.',
        romanization: 'jibeseo swil geoyeyo',
        meaning: 'Tôi sẽ nghỉ ngơi ở nhà.',
      },
    ],
  },
  {
    id: 'grammar-go',
    pattern: 'V/A + 고',
    title: 'Và / Rồi... (Nối hành động, tính chất)',
    level: 2,
    meaning: 'Liệt kê hai tính chất hoặc nối hai hành động xảy ra tuần tự.',
    usage: 'Bỏ 다 rồi gắn thẳng + 고 vào gốc động từ/tính từ.',
    examples: [
      {
        korean: '이 방은 넓고 깨끗해요.',
        romanization: 'i bangeun neolpgo kkaekkeuthaeyo',
        meaning: 'Căn phòng này rộng và sạch sẽ.',
      },
      {
        korean: '밥을 먹고 커피를 마셔요.',
        romanization: 'babeul meokgo keopireul masyeoyo',
        meaning: 'Tôi ăn cơm rồi uống cà phê.',
      },
    ],
  },
  {
    id: 'grammar-aseo',
    pattern: 'V/A + 아서 / 어서 / 해서',
    title: 'Vì... nên... (Nguyên nhân - Kết quả)',
    level: 2,
    meaning: 'Nêu lý do dẫn đến kết quả ở vế sau (vế sau không dùng câu mệnh lệnh).',
    usage: 'Chia giống 아요/어요 rồi đổi 요 thành 서.',
    examples: [
      {
        korean: '피곤해서 일찍 자요.',
        romanization: 'pigonhaeseo iljjik jayo',
        meaning: 'Vì mệt nên tôi đi ngủ sớm.',
      },
      {
        korean: '비가 와서 집에 있어요.',
        romanization: 'biga waseo jibe isseoyo',
        meaning: 'Vì trời mưa nên tôi ở nhà.',
      },
    ],
  },
  {
    id: 'grammar-hago',
    pattern: 'N + 하고 / (이)랑',
    title: 'Và / Cùng với...',
    level: 2,
    meaning: 'Nối hai danh từ ("A và B") hoặc chỉ người làm cùng ("cùng với ai").',
    usage: '하고 dùng cho mọi danh từ; (이)랑 có patchim + 이랑, không patchim + 랑.',
    examples: [
      {
        korean: '빵하고 우유를 샀어요.',
        romanization: 'ppanghago uyureul sasseoyo',
        meaning: 'Tôi đã mua bánh mì và sữa.',
      },
      {
        korean: '언니랑 같이 가요.',
        romanization: 'eonnirang gachi gayo',
        meaning: 'Tôi đi cùng với chị gái.',
      },
    ],
  },
  {
    id: 'grammar-buteo-kkaji-time',
    pattern: 'N + 부터 ~ N + 까지',
    title: 'Từ ... đến ... (Thời gian)',
    level: 2,
    meaning: 'Chỉ khoảng thời gian bắt đầu từ mốc nào đến mốc nào.',
    usage: 'Mốc đầu + 부터, mốc cuối + 까지. (Với địa điểm dùng 에서 ~ 까지).',
    examples: [
      {
        korean: '아침부터 저녁까지 일해요.',
        romanization: 'achimbuteo jeonyeokkkaji ilhaeyo',
        meaning: 'Tôi làm việc từ sáng đến tối.',
      },
      {
        korean: '9시부터 수업이 있어요.',
        romanization: 'ahopsibuteo sueobi isseoyo',
        meaning: 'Tôi có tiết học từ 9 giờ.',
      },
    ],
  },
  {
    id: 'grammar-eureo',
    pattern: 'V + (으)러 가요 / 와요',
    title: 'Đi / Đến để làm gì...',
    level: 2,
    meaning: 'Chỉ mục đích của việc di chuyển (đi ăn, đi học, đi mua...).',
    usage: 'Có patchim + 으러; không patchim + 러; đi với động từ di chuyển 가다/오다.',
    examples: [
      {
        korean: '밥을 먹으러 식당에 가요.',
        romanization: 'babeul meogeureo sikdange gayo',
        meaning: 'Tôi đến nhà hàng để ăn cơm.',
      },
      {
        korean: '친구를 만나러 카페에 가요.',
        romanization: 'chingureul mannareo kapee gayo',
        meaning: 'Tôi đến quán cà phê để gặp bạn.',
      },
    ],
  },

  // ================= TOPIK 3 (Trung cấp 1) =================
  {
    id: 'grammar-neunde',
    pattern: 'V + 는데 / A + (으)ㄴ데',
    title: 'Nhưng / Mà / Dẫn nhập ngữ cảnh',
    level: 3,
    meaning: 'Đưa ra bối cảnh cho vế sau hoặc nối hai ý tương phản nhẹ ("...mà...").',
    usage: 'Động từ + 는데; Tính từ có patchim + 은데, không patchim + ㄴ데.',
    examples: [
      {
        korean: '한국어는 재미있는데 조금 어려워요.',
        romanization: 'hangugeoneun jaemiissneunde jogeum eoryeowoyo',
        meaning: 'Tiếng Hàn thú vị nhưng hơi khó một chút.',
      },
      {
        korean: '지금 밖에 비가 오는데 우산이 없어요.',
        romanization: 'jigeum bakke biga oneunde usani eopseoyo',
        meaning: 'Bây giờ ngoài trời đang mưa mà tôi không có ô.',
      },
    ],
  },
  {
    id: 'grammar-eul-ttae',
    pattern: 'V/A + (으)ㄹ 때',
    title: 'Khi... / Lúc...',
    level: 3,
    meaning: 'Chỉ thời điểm xảy ra một hành động hoặc trạng thái.',
    usage: 'Có patchim + 을 때; không patchim + ㄹ 때; danh từ + 때.',
    examples: [
      {
        korean: '시간이 있을 때 영화를 봐요.',
        romanization: 'sigani isseul ttae yeonghwareul bwayo',
        meaning: 'Khi có thời gian tôi xem phim.',
      },
      {
        korean: '피곤할 때 커피를 마셔요.',
        romanization: 'pigonhal ttae keopireul masyeoyo',
        meaning: 'Lúc mệt tôi uống cà phê.',
      },
    ],
  },
  {
    id: 'grammar-eumyeonseo',
    pattern: 'V + (으)면서',
    title: 'Vừa ... vừa ...',
    level: 3,
    meaning: 'Hai hành động diễn ra đồng thời bởi cùng một chủ ngữ.',
    usage: 'Có patchim + 으면서; không patchim + 면서.',
    examples: [
      {
        korean: '음악을 들으면서 공부해요.',
        romanization: 'eumageul deureumyeonseo gongbuhaeyo',
        meaning: 'Tôi vừa nghe nhạc vừa học bài.',
      },
      {
        korean: '밥을 먹으면서 이야기해요.',
        romanization: 'babeul meogeumyeonseo iyagihaeyo',
        meaning: 'Vừa ăn cơm vừa nói chuyện.',
      },
    ],
  },
  {
    id: 'grammar-eo-juda',
    pattern: 'V + 아 / 어 / 해 주다',
    title: 'Làm giúp / Làm cho ai đó',
    level: 3,
    meaning: 'Thể hiện hành động làm vì lợi ích hoặc giúp đỡ người khác.',
    usage: 'Chia động từ theo 아/어 rồi thêm 주다 (kính ngữ: 드리다).',
    examples: [
      {
        korean: '친구가 숙제를 도와주었어요.',
        romanization: 'chinguga sukjereul dowajueosseoyo',
        meaning: 'Bạn tôi đã giúp tôi làm bài tập.',
      },
      {
        korean: '천천히 말해 주세요.',
        romanization: 'cheoncheonhi malhae juseyo',
        meaning: 'Xin hãy nói chậm lại giúp tôi.',
      },
    ],
  },
  {
    id: 'grammar-geot-gatda',
    pattern: 'V + 는 것 같다 / A + (으)ㄴ 것 같다',
    title: 'Có vẻ như / Hình như...',
    level: 3,
    meaning: 'Diễn tả phỏng đoán nhẹ nhàng hoặc nêu ý kiến cá nhân không áp đặt.',
    usage: 'Động từ hiện tại + 는 것 같다; tính từ + (으)ㄴ 것 같다; tương lai + (으)ㄹ 것 같다.',
    examples: [
      {
        korean: '내일 비가 올 것 같아요.',
        romanization: 'naeil biga ol geot gatayo',
        meaning: 'Hình như ngày mai trời sẽ mưa.',
      },
      {
        korean: '이 옷이 잘 어울리는 것 같아요.',
        romanization: 'i osi jal eoullineun geot gatayo',
        meaning: 'Có vẻ như bộ đồ này rất hợp đấy.',
      },
    ],
  },

  // ================= TOPIK 4 (Trung cấp 2) =================
  {
    id: 'grammar-gi-ttaemune',
    pattern: 'V/A + 기 때문에 / N + 때문에',
    title: 'Bởi vì ... nên ...',
    level: 4,
    meaning: 'Nêu nguyên nhân rõ ràng, mang tính giải thích trang trọng hơn 아서/어서.',
    usage: 'Động/tính từ + 기 때문에; Danh từ + 때문에.',
    examples: [
      {
        korean: '눈이 많이 왔기 때문에 길이 막혀요.',
        romanization: 'nuni mani watgi ttaemune giri makhyeoyo',
        meaning: 'Vì tuyết rơi nhiều nên đường bị tắc.',
      },
      {
        korean: '감기 때문에 회사에 못 갔어요.',
        romanization: 'gamgi ttaemune hoesae mot gasseoyo',
        meaning: 'Vì bị cảm nên tôi không đi làm được.',
      },
    ],
  },
  {
    id: 'grammar-ppunman-anira',
    pattern: 'V/A + (으)ㄹ 뿐만 아니라',
    title: 'Không những ... mà còn ...',
    level: 4,
    meaning: 'Bổ sung thêm thông tin theo chiều hướng tăng tiến.',
    usage: 'Gốc động/tính từ + (으)ㄹ 뿐만 아니라; danh từ + 뿐만 아니라.',
    examples: [
      {
        korean: '그 식당은 맛있을 뿐만 아니라 가격도 싸요.',
        romanization: 'geu sikdangeun masisseul ppunman anira gagyeokdo ssayo',
        meaning: 'Quán đó không những ngon mà giá còn rẻ.',
      },
      {
        korean: '한국어뿐만 아니라 영어도 잘해요.',
        romanization: 'hangugeoppunman anira yeongeodo jalhaeyo',
        meaning: 'Không chỉ tiếng Hàn mà tiếng Anh cũng giỏi.',
      },
    ],
  },
  {
    id: 'grammar-eo-bonikka',
    pattern: 'V + 아 / 어 보니까',
    title: 'Thử làm ... rồi mới nhận ra',
    level: 4,
    meaning: 'Diễn tả sự phát hiện hoặc cảm nhận mới sau khi trực tiếp trải nghiệm.',
    usage: 'Chia V theo 아/어 rồi gắn + 보니까.',
    examples: [
      {
        korean: '한국에 살아 보니까 정말 편리해요.',
        romanization: 'hanguge sara bonikka jeongmal pyeollihaeyo',
        meaning: 'Sống thử ở Hàn Quốc rồi mới thấy thật sự tiện lợi.',
      },
      {
        korean: '직접 해 보니까 생각보다 쉬워요.',
        romanization: 'jikjeop hae bonikka saenggakboda swiwoyo',
        meaning: 'Tự làm thử rồi mới thấy dễ hơn tưởng tượng.',
      },
    ],
  },
  {
    id: 'grammar-pyeonida',
    pattern: 'V + 는 편이다 / A + (으)ㄴ 편이다',
    title: 'Thuộc diện / Khá là...',
    level: 4,
    meaning: 'Đánh giá khuynh hướng chung một cách uyển chuyển, không tuyệt đối.',
    usage: 'Động từ + 는 편이다; tính từ + (으)ㄴ 편이다.',
    examples: [
      {
        korean: '저는 매운 음식을 잘 먹는 편이에요.',
        romanization: 'jeoneun maeun eumsigeul jal meokneun pyeonieyo',
        meaning: 'Tôi thuộc diện ăn đồ cay khá tốt.',
      },
      {
        korean: '우리 동네는 조용한 편이에요.',
        romanization: 'uri dongneneun joyonghan pyeonieyo',
        meaning: 'Khu phố của tôi khá là yên tĩnh.',
      },
    ],
  },

  // ================= TOPIK 5 (Cao cấp 1) =================
  {
    id: 'grammar-euro-inhae',
    pattern: 'N + (으)로 인해(서)',
    title: 'Do / Bởi vì ... (Văn viết, tin tức)',
    level: 5,
    meaning: 'Chỉ nguyên nhân dẫn đến kết quả thường mang tính xã hội, trang trọng.',
    usage: 'Danh từ có patchim + 으로 인해; không patchim + 로 인해.',
    examples: [
      {
        korean: '태풍으로 인해 비행기가 결항되었어요.',
        romanization: 'taepungeuro inhae bihaenggiga gyeolhangdoeeosseoyo',
        meaning: 'Do bão nên chuyến bay đã bị hủy.',
      },
      {
        korean: '환경 오염으로 인해 기온이 올라가요.',
        romanization: 'hwangyeong oyeomeuro inhae gioni ollagayo',
        meaning: 'Do ô nhiễm môi trường nên nhiệt độ tăng lên.',
      },
    ],
  },
  {
    id: 'grammar-banmyeone',
    pattern: 'V + 는 반면에 / A + (으)ㄴ 반면에',
    title: 'Ngược lại / Trong khi đó...',
    level: 5,
    meaning: 'So sánh hai mặt đối lập hoặc ưu/nhược điểm của cùng một vấn đề.',
    usage: 'Động từ + 는 반면에; tính từ + (으)ㄴ 반면에.',
    examples: [
      {
        korean: '도시는 편리한 반면에 생활비가 비싸요.',
        romanization: 'dosineun pyeollihan banmyeone saenghwalbiga bissayo',
        meaning: 'Thành phố tiện lợi nhưng ngược lại chi phí sinh hoạt đắt đỏ.',
      },
      {
        korean: '여름은 더운 반면에 겨울은 추워요.',
        romanization: 'yeoreumeun deoun banmyeone gyeoureun chuwoyo',
        meaning: 'Mùa hè thì nóng trong khi mùa đông lại lạnh.',
      },
    ],
  },
  {
    id: 'grammar-daboni',
    pattern: 'V + 다 보니(까)',
    title: 'Cứ làm mãi ... thì nhận ra / dẫn đến...',
    level: 5,
    meaning: 'Quá trình lặp đi lặp lại một hành động dẫn đến trạng thái hay phát hiện mới.',
    usage: 'Gắn thẳng + 다 보니(까) vào gốc động từ.',
    examples: [
      {
        korean: '매일 연습하다 보니까 실력이 늘었어요.',
        romanization: 'maeil yeonseuphada bonikka sillyeogi neureosseoyo',
        meaning: 'Cứ luyện tập mỗi ngày nên trình độ đã tăng lên.',
      },
      {
        korean: '일하다 보니 어느새 밤이 되었어요.',
        romanization: 'ilhada boni eoneusae bami doeeosseoyo',
        meaning: 'Mải làm việc nên chẳng mấy chốc đã tới đêm.',
      },
    ],
  },

  // ================= TOPIK 6 (Cao cấp 2) =================
  {
    id: 'grammar-gi-maryeonida',
    pattern: 'V/A + 기 마련이다',
    title: 'Ắt hẳn là / Đương nhiên sẽ...',
    level: 6,
    meaning: 'Khẳng định quy luật tự nhiên hoặc kết quả tất yếu sẽ xảy ra.',
    usage: 'Gốc động từ/tính từ + 기 마련이다.',
    examples: [
      {
        korean: '노력하면 성공하기 마련이에요.',
        romanization: 'noryeokhamyeon seonggonghagi maryeonieyo',
        meaning: 'Hễ nỗ lực thì ắt sẽ thành công.',
      },
      {
        korean: '시간이 지나면 잊히기 마련입니다.',
        romanization: 'sigani jinamyeon ichigi maryeon-imnida',
        meaning: 'Thời gian trôi qua thì tự nhiên sẽ phai mờ.',
      },
    ],
  },
  {
    id: 'grammar-jeongdoro',
    pattern: 'V/A + (으)ㄹ 정도로',
    title: 'Đến mức độ...',
    level: 6,
    meaning: 'Nhấn mạnh mức độ cao của hành động hay trạng thái thông qua ví dụ cụ thể.',
    usage: 'Có patchim + 을 정도로; không patchim + ㄹ 정도로.',
    examples: [
      {
        korean: '목소리가 안 나올 정도로 목이 아파요.',
        romanization: 'moksoriga an naol jeongdoro mogi apayo',
        meaning: 'Đau họng đến mức không ra tiếng được.',
      },
      {
        korean: '눈물을 흘릴 정도로 감동적이었어요.',
        romanization: 'nunmureul heullil jeongdoro gamdongjeogieosseoyo',
        meaning: 'Cảm động đến mức rơi nước mắt.',
      },
    ],
  },
  {
    id: 'grammar-ttareumida',
    pattern: 'V + (으)ㄹ 따름이다',
    title: 'Chỉ còn biết ... mà thôi',
    level: 6,
    meaning: 'Biểu thị cảm giác không có lựa chọn nào khác ngoài hành động đó (văn trang trọng).',
    usage: 'Có patchim + 을 따름이다; không patchim + ㄹ 따름이다.',
    examples: [
      {
        korean: '도와주신 분들께 감사할 따름입니다.',
        romanization: 'dowajusin bundeulkke gamsahal ttareum-imnida',
        meaning: 'Tôi chỉ biết hết lòng cảm ơn những người đã giúp đỡ.',
      },
      {
        korean: '좋은 결과를 기다릴 따름이에요.',
        romanization: 'joeun gyeolgwareul gidaril ttareum-ieyo',
        meaning: 'Chỉ còn biết chờ đợi kết quả tốt đẹp thôi.',
      },
    ],
  },
  // ================= BỔ SUNG TOPIK 1 =================
  {
    id: 'grammar-do',
    pattern: 'N + 도',
    title: 'Cũng ...',
    level: 1,
    meaning: 'Biểu thị sự bổ sung, tương đồng ("cũng"). Thay thế cho 은/는, 이/가, 을/를.',
    usage: 'Gắn trực tiếp sau danh từ, không phân biệt patchim.',
    examples: [
      {
        korean: '저도 한국어를 공부해요.',
        romanization: 'jeodo hangugeoreul gongbuhaeyo',
        meaning: 'Tôi cũng học tiếng Hàn.',
      },
      {
        korean: '사과도 사고 바나나도 샀어요.',
        romanization: 'sagwado sago bananado sasseoyo',
        meaning: 'Tôi đã mua cả táo và chuối.',
      },
    ],
  },
  {
    id: 'grammar-man',
    pattern: 'N + 만',
    title: 'Chỉ ...',
    level: 1,
    meaning: 'Biểu thị giới hạn duy nhất ("chỉ", "mỗi").',
    usage: 'Gắn trực tiếp sau danh từ.',
    examples: [
      {
        korean: '오늘만 일하고 내일은 쉬어요.',
        romanization: 'oneulman ilhago naeireun swieoyo',
        meaning: 'Chỉ làm việc hôm nay thôi, ngày mai nghỉ.',
      },
      {
        korean: '물만 마시고 싶어요.',
        romanization: 'mulman masigo sipeoyo',
        meaning: 'Tôi chỉ muốn uống nước thôi.',
      },
    ],
  },
  {
    id: 'grammar-euro',
    pattern: 'N + (으)로',
    title: 'Bằng (phương tiện) / Về phía (hướng)',
    level: 1,
    meaning: 'Chỉ phương tiện, công cụ, nguyên liệu hoặc phương hướng di chuyển.',
    usage: 'Không patchim hoặc patchim ㄹ + 로; có patchim khác + 으로.',
    examples: [
      {
        korean: '지하철로 회사에 가요.',
        romanization: 'jihacheollo hoesae gayo',
        meaning: 'Tôi đi đến công ty bằng tàu điện ngầm.',
      },
      {
        korean: '오른쪽으로 가세요.',
        romanization: 'oreunjjogeuro gaseyo',
        meaning: 'Hãy đi về phía bên phải.',
      },
    ],
  },
  {
    id: 'grammar-ji-anta',
    pattern: 'V/A + 지 않다',
    title: 'Không ... (phủ định dài)',
    level: 1,
    meaning: 'Phủ định hành động hoặc trạng thái một cách trung tính, trang trọng hơn 안.',
    usage: 'Gắn trực tiếp sau gốc động từ/tính từ: 먹지 않아요, 예쁘지 않아요.',
    examples: [
      {
        korean: '오늘은 춥지 않아요.',
        romanization: 'oneureun chupji anayo',
        meaning: 'Hôm nay trời không lạnh.',
      },
      {
        korean: '저는 커피를 마시지 않아요.',
        romanization: 'jeoneun keopireul masiji anayo',
        meaning: 'Tôi không uống cà phê.',
      },
    ],
  },
  {
    id: 'grammar-buteo-kkaji-time',
    pattern: 'N + 부터 ~ N + 까지',
    title: 'Từ ... đến ... (thời gian / thứ tự)',
    level: 1,
    meaning: 'Chỉ điểm bắt đầu và kết thúc của thời gian hoặc thứ tự.',
    usage: '부터 chỉ điểm bắt đầu (thời gian), 까지 chỉ điểm kết thúc.',
    examples: [
      {
        korean: '아홉 시부터 여섯 시까지 일해요.',
        romanization: 'ahop sibuteo yeoseot sikkaji ilhaeyo',
        meaning: 'Tôi làm việc từ 9 giờ đến 6 giờ.',
      },
      {
        korean: '월요일부터 금요일까지 학교에 가요.',
        romanization: 'woryoilbuteo geumyoilkkaji hakgyoe gayo',
        meaning: 'Tôi đi học từ thứ Hai đến thứ Sáu.',
      },
    ],
  },
  // ================= BỔ SUNG TOPIK 2 =================
  {
    id: 'grammar-eul-su-itda',
    pattern: 'V + (으)ㄹ 수 있다 / 없다',
    title: 'Có thể / Không thể làm gì',
    level: 2,
    meaning: 'Diễn tả khả năng hoặc điều kiện thực hiện hành động.',
    usage: 'Có patchim + 을 수 있다/없다; không patchim hoặc ㄹ + ㄹ 수 있다/없다.',
    examples: [
      {
        korean: '한국어를 읽을 수 있어요.',
        romanization: 'hangugeoreul ilgeul su isseoyo',
        meaning: 'Tôi có thể đọc được tiếng Hàn.',
      },
      {
        korean: '내일은 바빠서 갈 수 없어요.',
        romanization: 'naeireun bappaseo gal su eopseoyo',
        meaning: 'Ngày mai bận nên tôi không thể đi được.',
      },
    ],
  },
  {
    id: 'grammar-eoya-hada',
    pattern: 'V/A + 아/어야 하다',
    title: 'Phải ...',
    level: 2,
    meaning: 'Diễn tả nghĩa vụ hoặc sự cần thiết phải làm việc gì.',
    usage: 'Gốc có ㅏ/ㅗ + 아야 하다; khác + 어야 하다; 하다 → 해야 하다.',
    examples: [
      {
        korean: '내일 일찍 일어나야 해요.',
        romanization: 'naeil iljjik ireonaya haeyo',
        meaning: 'Ngày mai tôi phải dậy sớm.',
      },
      {
        korean: '시험 전에 열심히 공부해야 해요.',
        romanization: 'siheom jeone yeolsimhi gongbuhaeya haeyo',
        meaning: 'Trước kỳ thi phải học hành chăm chỉ.',
      },
    ],
  },
  {
    id: 'grammar-geona',
    pattern: 'V/A + 거나',
    title: 'Hoặc là ...',
    level: 2,
    meaning: 'Liệt kê hai hay nhiều lựa chọn hành động/trạng thái.',
    usage: 'Gắn trực tiếp sau gốc động từ/tính từ.',
    examples: [
      {
        korean: '주말에 영화를 보거나 책을 읽어요.',
        romanization: 'jumare yeonghwareul bogeona chaegeul ilgeoyo',
        meaning: 'Cuối tuần tôi xem phim hoặc đọc sách.',
      },
      {
        korean: '시간이 없으면 택시를 타거나 뛰어 가세요.',
        romanization: 'sigani eopseumyeon taeksireul tageona ttwieo gaseyo',
        meaning: 'Nếu không có thời gian thì hãy đi taxi hoặc chạy đi.',
      },
    ],
  },
  {
    id: 'grammar-euryeogo-hada',
    pattern: 'V + (으)려고 하다',
    title: 'Định / Dự định làm gì',
    level: 2,
    meaning: 'Diễn tả ý định, kế hoạch của người nói (hoặc chủ ngữ).',
    usage: 'Có patchim + 으려고 하다; không patchim hoặc ㄹ + 려고 하다.',
    examples: [
      {
        korean: '다음 달에 한국에 가려고 해요.',
        romanization: 'daeum dare hanguge garyeogo haeyo',
        meaning: 'Tháng sau tôi định đi Hàn Quốc.',
      },
      {
        korean: '저녁에 불고기를 만들려고 해요.',
        romanization: 'jeonyeoge bulgogireul mandeullyeogo haeyo',
        meaning: 'Buổi tối tôi định làm món Bulgogi.',
      },
    ],
  },
  {
    id: 'grammar-gi-jeone',
    pattern: 'V + 기 전에 / (으)ㄴ 후에',
    title: 'Trước khi / Sau khi làm gì',
    level: 2,
    meaning: 'Diễn tả trình tự thời gian giữa hai hành động.',
    usage: '기 전에 dùng cho mọi động từ; (으)ㄴ 후에 gắn sau động từ đã hoàn thành.',
    examples: [
      {
        korean: '밥을 먹기 전에 손을 씻어요.',
        romanization: 'babeul meokgi jeone soneul ssiseoyo',
        meaning: 'Trước khi ăn cơm tôi rửa tay.',
      },
      {
        korean: '수업이 끝난 후에 카페에 갔어요.',
        romanization: 'sueobi kkeutnan hue kapee gasseoyo',
        meaning: 'Sau khi tan học tôi đã đến quán cà phê.',
      },
    ],
  },
  {
    id: 'grammar-eo-boda',
    pattern: 'V + 아/어 보다',
    title: 'Thử làm gì',
    level: 2,
    meaning: 'Diễn tả việc thử trải nghiệm một hành động nào đó.',
    usage: 'Gốc ㅏ/ㅗ + 아 보다; khác + 어 보다; 하다 → 해 보다.',
    examples: [
      {
        korean: '한복을 한번 입어 보세요.',
        romanization: 'hanbogeul hanbeon ibeo boseyo',
        meaning: 'Hãy thử mặc Hanbok một lần xem sao.',
      },
      {
        korean: '김치를 직접 만들어 봤어요.',
        romanization: 'kimchireul jikjeop mandeureo bwasseoyo',
        meaning: 'Tôi đã thử tự tay làm kim chi.',
      },
    ],
  },
  // ================= BỔ SUNG TOPIK 3 =================
  {
    id: 'grammar-geodeunyo',
    pattern: 'V/A + 거든요',
    title: 'Vì ... mà / Tại vì ... đấy',
    level: 3,
    meaning: 'Giải thích lý do hoặc thông tin mới cho người nghe trong hội thoại.',
    usage: 'Gắn trực tiếp sau gốc động/tính từ (quá khứ: 았/었거든요).',
    examples: [
      {
        korean: '오늘은 못 가요. 일이 많거든요.',
        romanization: 'oneureun mot gayo. iri mankeodeunyo',
        meaning: 'Hôm nay tôi không đi được đâu. Tại vì nhiều việc lắm.',
      },
      {
        korean: '그 식당은 음식이 맛있어서 자주 가거든요.',
        romanization: 'geu sikdangeun eumsigi masisseoseo jaju gageodeunyo',
        meaning: 'Quán đó đồ ăn ngon nên tôi hay ghé lắm đấy.',
      },
    ],
  },
  {
    id: 'grammar-janayo',
    pattern: 'V/A + 잖아요',
    title: 'Chẳng phải ... sao / Như bạn biết đấy',
    level: 3,
    meaning: 'Nhắc lại điều cả người nói và người nghe đều biết để giải thích/nhấn mạnh.',
    usage: 'Gắn trực tiếp sau gốc động/tính từ hoặc danh từ + (이)잖아요.',
    examples: [
      {
        korean: '내일은 일요일이잖아요. 좀 쉬세요.',
        romanization: 'naeireun iryoirijanayo. jom swiseyo',
        meaning: 'Mai là Chủ nhật mà. Bạn nghỉ ngơi chút đi.',
      },
      {
        korean: '제가 어제 미리 말씀드렸잖아요.',
        romanization: 'jega eoje miri malsseumdeuryeotjanayo',
        meaning: 'Hôm qua tôi đã nói trước với anh rồi còn gì.',
      },
    ],
  },
  {
    id: 'grammar-ge-doeda',
    pattern: 'V + 게 되다',
    title: 'Trở nên / Được / Phải (do hoàn cảnh)',
    level: 3,
    meaning: 'Diễn tả sự thay đổi trạng thái hoặc kết quả xảy ra do tình huống bên ngoài.',
    usage: 'Gắn trực tiếp sau gốc động từ.',
    examples: [
      {
        korean: '다음 달부터 서울에서 일하게 되었어요.',
        romanization: 'daeum dalbuteo seoureseo ilhage doeeosseoyo',
        meaning: 'Từ tháng sau tôi sẽ làm việc ở Seoul.',
      },
      {
        korean: '매일 연습하니까 한국어를 잘하게 됐어요.',
        romanization: 'maeil yeonseuphanikka hangugeoreul jalhage dwaesseoyo',
        meaning: 'Nhờ luyện tập mỗi ngày nên tôi đã giỏi tiếng Hàn hơn.',
      },
    ],
  },
  {
    id: 'grammar-eul-ppeonhada',
    pattern: 'V + (으)ㄹ 뻔하다',
    title: 'Suýt nữa thì ...',
    level: 3,
    meaning: 'Diễn tả việc nguy hiểm hoặc không mong muốn suýt xảy ra nhưng may mắn không xảy ra.',
    usage: 'Luôn chia ở thì quá khứ: (으)ㄹ 뻔했어요.',
    examples: [
      {
        korean: '늦잠을 자서 지각할 뻔했어요.',
        romanization: 'neutjameul jaseo jigakhal ppeonhaesseoyo',
        meaning: 'Ngủ quên nên suýt nữa thì bị đi muộn.',
      },
      {
        korean: '길이 미끄러워서 넘어질 뻔했어요.',
        romanization: 'giri mikkeureowoseo neomeojil ppeonhaesseoyo',
        meaning: 'Đường trơn nên suýt nữa thì ngã.',
      },
    ],
  },
  {
    id: 'grammar-nayo',
    pattern: 'V + 나요 / A + (으)ㄴ가요',
    title: 'Câu hỏi mềm mại, lịch sự',
    level: 3,
    meaning: 'Dùng để hỏi một cách nhẹ nhàng, tự nhiên thay cho -아/어요?.',
    usage: 'Động từ + 나요; Tính từ có patchim + 은가요, không patchim + ㄴ가요.',
    examples: [
      {
        korean: '한국 생활이 많이 힘드신가요?',
        romanization: 'hanguk saenghwari mani himdeusingayo',
        meaning: 'Cuộc sống ở Hàn Quốc có vất vả lắm không ạ?',
      },
      {
        korean: '이 버스는 시청에 가나요?',
        romanization: 'i beoseuneun sicheonge ganayo',
        meaning: 'Xe buýt này có đi đến Tòa thị chính không ạ?',
      },
    ],
  },
  // ================= BỔ SUNG TOPIK 4 =================
  {
    id: 'grammar-giro-hada',
    pattern: 'V + 기로 하다',
    title: 'Quyết định làm gì',
    level: 4,
    meaning: 'Biểu thị quyết định hoặc lời hứa thực hiện một hành động.',
    usage: 'Thường dùng ở quá khứ: 기로 했어요 (đã quyết định).',
    examples: [
      {
        korean: '건강을 위해 매일 운동하기로 했어요.',
        romanization: 'geongangeul wihae maeil undonghagiro haesseoyo',
        meaning: 'Vì sức khỏe tôi đã quyết định tập thể dục mỗi ngày.',
      },
      {
        korean: '친구와 주말에 만나기로 약속했어요.',
        romanization: 'chinguwa jumare mannagiro yaksokhaesseoyo',
        meaning: 'Tôi đã hẹn với bạn là sẽ gặp nhau vào cuối tuần.',
      },
    ],
  },
  {
    id: 'grammar-neun-barame',
    pattern: 'V + 는 바람에',
    title: 'Tại vì ... nên (kết quả ngoài ý muốn)',
    level: 4,
    meaning: 'Chỉ nguyên nhân bất ngờ dẫn đến kết quả tiêu cực hoặc ngoài dự kiến.',
    usage: 'Gắn sau gốc động từ: 가는 바람에, 늦는 바람에.',
    examples: [
      {
        korean: '갑자기 비가 오는 바람에 옷이 다 젖었어요.',
        romanization: 'gapjagi biga oneun barame osi da jeojeosseoyo',
        meaning: 'Tại trời đột nhiên mưa nên quần áo ướt hết cả.',
      },
      {
        korean: '알람이 안 울리는 바람에 늦게 일어났어요.',
        romanization: 'allami an ullineun barame neutge ireonasseoyo',
        meaning: 'Vì báo thức không kêu nên tôi đã dậy muộn.',
      },
    ],
  },
  {
    id: 'grammar-deorado',
    pattern: 'V/A + 더라도',
    title: 'Dù cho ... đi nữa',
    level: 4,
    meaning: 'Giả định một tình huống nhượng bộ ("cho dù có... thì vẫn...").',
    usage: 'Gắn trực tiếp sau gốc động/tính từ.',
    examples: [
      {
        korean: '아무리 바쁘더라도 밥은 꼭 챙겨 드세요.',
        romanization: 'amuri bappeudeorado babeun kkok chaenggyeo deuseyo',
        meaning: 'Cho dù bận đến mấy cũng nhất định phải ăn cơm đầy đủ nhé.',
      },
      {
        korean: '실패하더라도 다시 도전할 거예요.',
        romanization: 'silpaehadeorado dasi dojeonhal geoyeyo',
        meaning: 'Dù có thất bại đi nữa tôi vẫn sẽ thử thách lại.',
      },
    ],
  },
  {
    id: 'grammar-da-bomyeon',
    pattern: 'V + 다 보면',
    title: 'Làm mãi ... rồi sẽ ...',
    level: 4,
    meaning: 'Diễn tả việc lặp đi lặp lại một hành động thì tự nhiên sẽ dẫn đến kết quả sau đó.',
    usage: 'Gắn sau gốc động từ.',
    examples: [
      {
        korean: '자꾸 연습하다 보면 발음이 좋아질 거예요.',
        romanization: 'jakku yeonseuphada bomyeon bareumi joajil geoyeyo',
        meaning: 'Cứ luyện tập mãi rồi phát âm sẽ tốt lên thôi.',
      },
      {
        korean: '살다 보면 힘든 날도 있고 좋은 날도 있어요.',
        romanization: 'salda bomyeon himdeun naldo itgo joeun naldo isseoyo',
        meaning: 'Sống lâu rồi sẽ thấy có ngày vất vả cũng có ngày vui.',
      },
    ],
  },
  {
    id: 'grammar-eul-surok',
    pattern: 'V/A + (으)ㄹ수록',
    title: 'Càng ... càng ...',
    level: 4,
    meaning: 'Biểu thị mức độ tăng tiến tỷ lệ thuận giữa hai vế.',
    usage: 'Có patchim + 을수록; không patchim hoặc ㄹ + ㄹ수록.',
    examples: [
      {
        korean: '한국어는 공부할수록 재미있어요.',
        romanization: 'hangugeoneun gongbuhalsurok jaemiisseoyo',
        meaning: 'Tiếng Hàn càng học càng thấy thú vị.',
      },
      {
        korean: '날씨가 추울수록 따뜻한 국물이 생각나요.',
        romanization: 'nalssiga chuulsurok ttatteutan gungmuri saenggangnayo',
        meaning: 'Trời càng lạnh càng thèm canh nóng.',
      },
    ],
  },
  // ================= BỔ SUNG TOPIK 5 =================
  {
    id: 'grammar-cheokhada',
    pattern: 'V + (으)ㄴ/는 척하다',
    title: 'Giả vờ ...',
    level: 5,
    meaning: 'Diễn tả hành động giả bộ như đang ở trạng thái hoặc đang làm việc gì.',
    usage: 'Động từ hiện tại + 는 척하다; quá khứ/tính từ + (으)ㄴ 척하다.',
    examples: [
      {
        korean: '모르면서 아는 척하지 마세요.',
        romanization: 'moreumyeonseo aneun cheokhaji maseyo',
        meaning: 'Đừng không biết mà giả vờ như biết.',
      },
      {
        korean: '피곤하지 않은 척하고 계속 일했어요.',
        romanization: 'pigonhaji aneun cheokhago gyesok ilhaesseoyo',
        meaning: 'Tôi giả vờ không mệt và tiếp tục làm việc.',
      },
    ],
  },
  {
    id: 'grammar-eul-manhada',
    pattern: 'V + (으)ㄹ 만하다',
    title: 'Đáng để ...',
    level: 5,
    meaning: 'Nhận xét rằng một sự vật/hành động có giá trị để trải nghiệm.',
    usage: 'Có patchim + 을 만하다; không patchim hoặc ㄹ + ㄹ 만하다.',
    examples: [
      {
        korean: '경주는 한 번쯤 가 볼 만한 곳이에요.',
        romanization: 'gyeongjuneun han beonjjeum ga bol manhan gosieyo',
        meaning: 'Gyeongju là nơi đáng để đi thử một lần.',
      },
      {
        korean: '이 책은 내용이 깊어서 읽을 만해요.',
        romanization: 'i chaegeun naeyongi gipeoseo ilgeul manhaeyo',
        meaning: 'Cuốn sách này nội dung sâu sắc nên rất đáng đọc.',
      },
    ],
  },
  {
    id: 'grammar-neun-tase',
    pattern: 'V/A + (으)ㄴ/는 탓에',
    title: 'Tại vì / Do lỗi của ...',
    level: 5,
    meaning: 'Quy nguyên nhân gây ra kết quả tiêu cực, không tốt.',
    usage: 'Danh từ + 탓에; Động từ + 는 탓에; Quá khứ/Tính từ + (으)ㄴ 탓에.',
    examples: [
      {
        korean: '충분히 자지 못한 탓에 하루 종일 졸렸어요.',
        romanization: 'chungbunhi jaji mothan tase haru jongil jollyeosseoyo',
        meaning: 'Tại vì không ngủ đủ nên cả ngày cứ buồn ngủ.',
      },
      {
        korean: '경기 침체 탓에 실업률이 높아졌어요.',
        romanization: 'gyeonggi chimche tase sireomnyuri nopajyeosseoyo',
        meaning: 'Do suy thoái kinh tế nên tỷ lệ thất nghiệp tăng cao.',
      },
    ],
  },
  {
    id: 'grammar-e-bulgwahada',
    pattern: 'N + 에 불과하다',
    title: 'Chỉ là ... mà thôi',
    level: 5,
    meaning: 'Nhấn mạnh mức độ nhỏ bé, không đáng kể hoặc chỉ mang tính hình thức.',
    usage: 'Gắn sau danh từ hoặc (으)ㄹ 뿐에 불과하다.',
    examples: [
      {
        korean: '그것은 근거 없는 소문에 불과합니다.',
        romanization: 'geugeoseun geungeo eomneun somune bulgwahamnida',
        meaning: 'Đó chỉ là tin đồn vô căn cứ mà thôi.',
      },
      {
        korean: '지금의 성과는 시작에 불과해요.',
        romanization: 'jigeumui seonggwaneun sijage bulgwahaeyo',
        meaning: 'Thành quả hiện tại chỉ mới là sự khởi đầu thôi.',
      },
    ],
  },
  {
    id: 'grammar-jamaja',
    pattern: 'V + 자마자',
    title: 'Ngay sau khi ... thì ...',
    level: 5,
    meaning: 'Diễn tả hành động sau xảy ra nối tiếp ngay lập tức sau hành động trước.',
    usage: 'Gắn trực tiếp sau gốc động từ.',
    examples: [
      {
        korean: '집에 도착하자마자 샤워를 했어요.',
        romanization: 'jibe dochakhajamaja syaworeul haesseoyo',
        meaning: 'Ngay sau khi về đến nhà tôi đã đi tắm.',
      },
      {
        korean: '수업 종이 울리자마자 학생들이 교실로 들어갔어요.',
        romanization: 'sueop jongi ullijamaja haksaengdeuri gyosillo deureogasseoyo',
        meaning: 'Ngay khi chuông vào lớp reo, học sinh đã vào phòng học.',
      },
    ],
  },
  // ================= BỔ SUNG TOPIK 6 =================
  {
    id: 'grammar-neun-beobida',
    pattern: 'V/A + (으)ㄴ/는 법이다',
    title: 'Lẽ dĩ nhiên là / Quy luật là ...',
    level: 6,
    meaning: 'Khẳng định một chân lý, quy luật tự nhiên hoặc lẽ thường tình trong cuộc sống.',
    usage: 'Động từ + 는 법이다; Tính từ + (으)ㄴ 법이다.',
    examples: [
      {
        korean: '세월이 흐르면 기억도 희미해지는 법이다.',
        romanization: 'sewori heureumyeon gieokdo huimihaejineun beobida',
        meaning: 'Thời gian trôi qua thì ký ức cũng phai nhòa, đó là lẽ tự nhiên.',
      },
      {
        korean: '누구나 처음에는 서툰 법이에요.',
        romanization: 'nuguna cheoeumeneun seotun beobieyo',
        meaning: 'Ai mới bắt đầu cũng vụng về cả thôi.',
      },
    ],
  },
  {
    id: 'grammar-gi-sipsangida',
    pattern: 'V + 기 십상이다',
    title: 'Rất dễ bị / Hay có xu hướng ... (tiêu cực)',
    level: 6,
    meaning: 'Diễn tả một kết quả không mong muốn rất dễ xảy ra nếu không cẩn thận.',
    usage: 'Gắn trực tiếp sau gốc động từ.',
    examples: [
      {
        korean: '방심하면 큰 실수를 저지르기 십상이다.',
        romanization: 'bangsimhamyeon keun silsureul jeojireugi sipsangida',
        meaning: 'Nếu chủ quan thì rất dễ mắc phải sai lầm lớn.',
      },
      {
        korean: '준비 없이 시작하면 실패하기 십상이에요.',
        romanization: 'junbi eopsi sijakhamyeon silpaehagi sipsangieyo',
        meaning: 'Bắt đầu mà không chuẩn bị thì rất dễ thất bại.',
      },
    ],
  },
  {
    id: 'grammar-makronhago',
    pattern: 'N + 을/를 막론하고',
    title: 'Bất kể / Không phân biệt ...',
    level: 6,
    meaning: 'Bao hàm tất cả mọi đối tượng, không loại trừ trường hợp nào (văn viết/trang trọng).',
    usage: 'Có patchim + 을 막론하고; không patchim + 를 막론하고.',
    examples: [
      {
        korean: '남녀노소를 막론하고 누구나 참여할 수 있습니다.',
        romanization: 'namnyeonosoreul makronhago nuguna chamyeohal su itseumnida',
        meaning: 'Không phân biệt già trẻ gái trai, ai cũng có thể tham gia.',
      },
      {
        korean: '이유 여하를 막론하고 약속은 지켜야 합니다.',
        romanization: 'iyu yeohareul makronhago yaksogeun jikyeoya hamnida',
        meaning: 'Bất kể lý do gì cũng phải giữ lời hứa.',
      },
    ],
  },
  {
    id: 'grammar-euljieonjeong',
    pattern: 'V/A + (으)ㄹ지언정',
    title: 'Thà ... / Dù có ... đi nữa thì vẫn ...',
    level: 6,
    meaning: 'Nhấn mạnh ý chí kiên quyết chấp nhận vế trước chứ nhất định không nhượng bộ ở vế sau.',
    usage: 'Có patchim + 을지언정; không patchim hoặc ㄹ + ㄹ지언정.',
    examples: [
      {
        korean: '굶을지언정 남의 돈을 훔치지는 않겠다.',
        romanization: 'gulmeuljieonjeong namui doneul humchijineun anketda',
        meaning: 'Thà chịu đói chứ nhất quyết không ăn cắp tiền của người khác.',
      },
      {
        korean: '시간이 오래 걸릴지언정 완벽하게 마무리합시다.',
        romanization: 'sigani orae geolliljieonjeong wanbyeokhage mamurihapsida',
        meaning: 'Dù có tốn nhiều thời gian đi nữa cũng hãy hoàn thành thật trọn vẹn.',
      },
    ],
  },
];

const seenGrammarIds = new Set<string>();
export const GRAMMAR_POINTS: GrammarPoint[] = [
  ...BASE_GRAMMAR_POINTS,
  ...GRAMMAR_EXTRA_POINTS,
]
  .filter((item) => {
    if (seenGrammarIds.has(item.id)) return false;
    seenGrammarIds.add(item.id);
    return true;
  })
  .map((item) => ({ ...item, ...GRAMMAR_DETAILS[item.id] }));
