import type { GrammarPoint } from '../types/learning';

export const GRAMMAR_POINTS: GrammarPoint[] = [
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
    id: 'grammar-buteo-kkaji',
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
];
