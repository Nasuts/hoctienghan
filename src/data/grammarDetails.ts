export interface GrammarIrregular {
  jamo: string;
  rule: string;
  example: string;
  exceptions?: string;
}

export const GRAMMAR_IRREGULARS: GrammarIrregular[] = [
  {
    jamo: 'ㅂ',
    rule: 'Gặp nguyên âm → bỏ ㅂ, thêm 우 (riêng 돕다, 곱다 → 오).',
    example: '춥다 → 추워요 · 덥다 → 더워요 · 돕다 → 도와요',
    exceptions: '입다, 잡다, 좁다, 씹다',
  },
  {
    jamo: 'ㄷ',
    rule: 'Gặp nguyên âm → ㄷ đổi thành ㄹ.',
    example: '듣다 → 들어요 · 걷다 (đi bộ) → 걸어요 · 묻다 (hỏi) → 물어요',
    exceptions: '닫다, 받다, 믿다, 얻다',
  },
  {
    jamo: 'ㄹ',
    rule: 'Gặp ㄴ, ㅂ, ㅅ, (으)ㄹ, (으)면 → bỏ ㄹ (với (으)면 không thêm 으).',
    example: '살다 → 사세요 / 삽니다 / 살아요 · 알다 → 아세요 / 알면',
  },
  {
    jamo: 'ㅡ',
    rule: 'Gặp 아/어 → bỏ ㅡ; xem nguyên âm liền trước: ㅏ/ㅗ → 아, còn lại → 어.',
    example: '바쁘다 → 바빠요 · 아프다 → 아파요 · 예쁘다 → 예뻐요 · 쓰다 → 써요',
  },
  {
    jamo: '르',
    rule: 'Gặp 아/어 → bỏ ㅡ, gấp đôi ㄹ (thành ㄹ + 라/러).',
    example: '모르다 → 몰라요 · 빠르다 → 빨라요 · 부르다 → 불러요',
  },
  {
    jamo: 'ㅅ',
    rule: 'Gặp nguyên âm → bỏ ㅅ (không ghép nguyên âm liền lại).',
    example: '낫다 (khỏi bệnh) → 나아요 · 짓다 → 지어요 · 붓다 → 부어요',
    exceptions: '웃다, 씻다, 벗다',
  },
  {
    jamo: 'ㅎ',
    rule: 'Với tính từ màu sắc/trạng thái: gặp 아/어 → bỏ ㅎ, đổi thành 애/얘; gặp (으)ㄴ → bỏ ㅎ + ㄴ.',
    example: '그렇다 → 그래요 / 그런 · 빨갛다 → 빨개요 · 어떻다 → 어때요',
    exceptions: '좋다, 많다, 넣다, 놓다',
  },
];

export const GRAMMAR_DETAILS: Record<string, { note?: string; compare?: string }> = {
  'grammar-imnida': {
    note: 'Câu khẳng định: 입니다 · Câu hỏi: 입니까? (không đổi theo patchim). Dùng trong thuyết trình, phỏng vấn, tin tức.',
    compare: 'N + 이에요/예요: cùng nghĩa "là" nhưng thân mật hơn, dùng trong giao tiếp hằng ngày.',
  },
  'grammar-ieyo': {
    note: 'Tên người có patchim thường thêm 이 trước 이에요 (민수예요 / 지훈이에요). Danh từ kết thúc bằng nguyên âm → 예요.',
    compare: 'N + 입니다/입니까?: trang trọng hơn. Phủ định của "là" dùng N + 이/가 아니에요.',
  },
  'grammar-eun-neun': {
    note: 'Dùng khi đổi chủ đề, giới thiệu sự thật chung hoặc đối chiếu 2 đối tượng (사과는 좋아하지만 배는 안 좋아해요).',
    compare: 'N + 이/가: nhấn mạnh vào chính chủ ngữ (ai/cái gì?) hoặc thông tin mới xuất hiện lần đầu.',
  },
  'grammar-i-ga': {
    note: 'Thường đi với từ để hỏi (누가, 뭐가), tính từ (좋다, 크다) và 있다/없다. Rút gọn: 저+가→제가, 나+가→내가, 누구+가→누가.',
    compare: 'N + 은/는: đánh dấu chủ đề đã biết hoặc so sánh. Lưu ý không dùng 저가/나가.',
  },
  'grammar-eul-reul': {
    note: 'Trong khẩu ngữ có thể lược bỏ 을/를, nhưng bài thi TOPIK và văn viết nên giữ đầy đủ.',
    compare: 'Động từ 자동사 (가다, 오다, 있다, 살다) KHÔNG đi với 을/를.',
  },
  'grammar-ayo-eoyo': {
    note: 'Gộp nguyên âm: 가+아요→가요, 오+아요→와요, 마시+어요→마셔요, 배우+어요→배워요. Rất hay gặp bất quy tắc ㅂ, ㄷ, ㅡ, 르.',
    compare: 'Để hỏi chỉ cần lên giọng cuối câu (?); để rủ/sai bảo thì đổi sang (으)세요 hoặc (으)ㄹ까요?.',
  },
  'grammar-past': {
    note: 'Quy tắc gộp y hệt 아요/어요: 가→갔어요, 오→왔어요, 먹→먹었어요, 공부하→공부했어요, 되→됐어요.',
    compare: 'Quá khứ kép 았/었었어요 diễn tả việc từng xảy ra nhưng hiện tại không còn nữa.',
  },
  'grammar-e': {
    note: 'Ngoài địa điểm đích, 에 còn gắn sau mốc thời gian cụ thể (7시에, 월요일에). KHÔNG gắn 에 sau 어제, 오늘, 내일, 지금.',
    compare: 'N + 에서: dùng khi có hành động diễn ra TẠI đó (카페에서 공부해요). 에 chỉ dùng cho đích đến hoặc tồn tại (집에 있어요).',
  },
  'grammar-eseo': {
    note: 'Với động từ 살다 (sống) có thể dùng cả 에 và 에서 (서울에/서울에서 살아요).',
    compare: 'N + 에: hướng di chuyển (학교에 가요) hoặc vị trí tĩnh (책상에 있어요).',
  },
  'grammar-an': {
    note: 'Động từ dạng N + 하다 phải chèn 안 vào GIỮA: 공부 안 해요, 운동 안 해요 (sai: 안 공부해요).',
    compare: '안 (chủ ý không làm) vs 못 (không thể do hoàn cảnh/khả năng). Phủ định dài là V/A + 지 않다.',
  },
  'grammar-mot': {
    note: 'Chỉ dùng với động từ hành động, KHÔNG dùng với tính từ thông thường. Dạng N + 하다 chèn vào giữa: 수영 못 해요.',
    compare: '못 = V + 지 못하다 (không thể) · 안 = V/A + 지 않다 (không làm / không có tính chất đó).',
  },
  'grammar-do': {
    note: 'Thay thế hoàn toàn 은/는, 이/가, 을/를 (không viết 은도, 을도). Có thể đứng sau 에, 에서, 한테 (집에서도).',
    compare: 'N + 만 (chỉ) mang nghĩa giới hạn ngược lại với 도 (cũng).',
  },
  'grammar-man': {
    note: 'Thay thế 을/를, 이/가, 은/는; đứng sau 에, 에서, (으)로 (아침에만, 물만 마셔요).',
    compare: 'N + 밖에 + phủ định (chỉ... thôi, nhấn mạnh ít hơn kỳ vọng): 천 원밖에 없어요.',
  },
  'grammar-euro': {
    note: 'Danh từ có patchim ㄹ vẫn dùng 로 (지하철로, 서울로), KHÔNG dùng 으로.',
    compare: 'Chỉ phương tiện (버스로 가요), công cụ (펜으로 써요), nguyên liệu hoặc hướng đi (오른쪽으로 가세요).',
  },
  'grammar-ji-anta': {
    note: 'Dùng được cho cả động từ và tính từ; chia thì ở cuối (지 않았어요, 지 않을 거예요). Thường dùng trong văn viết hơn 안.',
    compare: '안 + V/A: ngắn, khẩu ngữ hơn. Phủ định "không được" dùng 지 마세요 (mệnh lệnh) hoặc (으)면 안 돼요.',
  },
  'grammar-ui': {
    note: 'Phát âm tự nhiên thường đọc là [에]. Rút gọn bắt buộc trong khẩu ngữ: 저의→제, 나의→내, 너의→네.',
    compare: 'Khi chỉ sở hữu rõ ràng (cơ quan, người thân) tiếng Hàn thường lược bỏ 의: 우리 집, 한국 음식.',
  },
  'grammar-hante': {
    note: 'Dùng với danh từ chỉ người/động vật (từ vật/nơi chốn dùng 에). Kính ngữ: 드리다 thay cho 주다.',
    compare: '한테 (nói chuyện thân mật) · 에게 (viết/trang trọng) · 께 (với ông bà, bố mẹ, thầy cô).',
  },
  'grammar-hanteseo': {
    note: 'Dạng rút gọn hay dùng: 친구한테(서) 받았어요 (thỉnh thoảng chỉ nói 한테).',
    compare: 'N + 에게서/한테서 (nhận TỪ ai) vs N + 에게/한테 (cho/gửi TỚI ai).',
  },
  'grammar-go-itda': {
    note: 'Có thể chia quá khứ (고 있었어요: lúc đó đang...). Với mặc/đeo/đội (입다, 쓰다, 신다) cũng dùng 고 있다 để chỉ trạng thái đang mặc.',
    compare: 'Khác với V + 아/어 있다 (chỉ trạng thái duy trì của nội động từ như 앉아 있다, 열려 있다).',
  },
  'grammar-eulkkayo': {
    note: 'Chủ ngữ là 우리 → rủ rê ("chúng ta ... nhé?"). Chủ ngữ ngôi 3/tính từ → phỏng đoán ("liệu ... không nhỉ?").',
    compare: 'V + (으)ㄹ래요? (hỏi ý muốn trực tiếp người nghe) · V + (으)ㅂ시다 (rủ rê trang trọng hơn).',
  },
  'grammar-eupsida': {
    note: 'KHÔNG dùng để rủ cấp trên, thầy cô, người lớn tuổi — thay bằng (으)실까요? hoặc 같이 ... 하실래요?.',
    compare: 'Khẩu ngữ thân mật hay dùng V + (으)ㄹ까요? hoặc V + 아/어요 thay vì (으)ㅂ시다.',
  },
  'grammar-neun-geot': {
    note: 'V + 는 것 hay rút gọn trong khẩu ngữ thành 는 거 (먹는 게 좋아요 = 먹는 것이 좋아요).',
    compare: 'V + 기 cũng danh từ hóa động từ, hay đi với cố định (시작하다, 전에, 때문에, 쉽다/어렵다).',
  },
  'grammar-boda': {
    note: 'Cấu trúc chuẩn: A + 이/가 + B + 보다 + (더) + A/V. Lưu ý B mới là vật làm mốc sau 보다.',
    compare: 'Hỏi so sánh thường dùng 중에서 (trong số ...): 커피하고 차 중에서 뭐가 더 좋아요?.',
  },
  'grammar-mada': {
    note: 'Không cần thêm 에 sau thời gian có 마다 (주말마다, sai: 주말마다에).',
    compare: '매년 / 매일 / 매주 là dạng Hán Hàn tương đương với 해마다 / 날마다 / 주마다.',
  },
  'grammar-kkaji-place': {
    note: 'Có thể chỉ dùng một vế (역까지 걸어가요).',
    compare: 'Với mốc THỜI GIAN phải dùng 부터 ~ 까지 (9시부터 5시까지), không dùng 에서.',
  },
  'grammar-go-sipeoyo': {
    note: 'Chủ ngữ ngôi 1 (저) hoặc hỏi ngôi 2 (너/당신). Ngôi thứ 3 phải dùng V + 고 싶어하다 (민수가 가고 싶어해요).',
    compare: 'V + (으)려고 하다 (dự định cụ thể hơn, có kế hoạch) vs V + 고 싶다 (mong muốn cảm xúc).',
  },
  'grammar-euseyo': {
    note: 'Bất quy tắc ㄹ: 살다→사세요, 알다→아세요. Dạng kính ngữ hơn: (으)십시오 (dùng biển báo, phát thanh).',
    compare: 'Khi không có ý ra lệnh, (으)세요 còn là đuôi câu kính ngữ hiện tại (선생님이 가세요).',
  },
  'grammar-ji-maseyo': {
    note: 'Trang trọng hơn (biển báo, hướng dẫn): V + 지 마십시오. Thân mật với bạn bè: V + 지 마.',
    compare: 'V + 지 마세요 (yêu cầu trực tiếp: đừng làm) vs V + (으)면 안 돼요 (quy định chung: không được làm).',
  },
  'grammar-future': {
    note: 'Với động từ/tính từ ngôi 3 còn mang nghĩa phỏng đoán ("chắc sẽ/có lẽ"). Bất quy tắc ㅂ: 춥다→추울 거예요.',
    compare: 'V + (으)ㄹ 거예요 (kế hoạch/dự đoán chung) vs V + (으)ㄹ게요 (lời hứa tức thời với người nghe).',
  },
  'grammar-go': {
    note: 'Thì quá khứ thường chỉ chia ở vế sau (어제 영화를 보고 저녁을 먹었어요). Có patchim hay không đều gắn 고.',
    compare: 'V + 고 (2 việc nối tiếp độc lập) vs V + 아/어서 (việc 2 liên quan/tiếp nối chặt việc 1 hoặc nguyên nhân-kết quả).',
  },
  'grammar-aseo': {
    note: 'KHÔNG chia quá khứ 았/었 trước 아서/어서 (sai: 비가 왔어서). KHÔNG dùng với câu mệnh lệnh, rủ rê ở vế sau.',
    compare: 'V/A + (으)니까: dùng được khi vế sau là mệnh lệnh/rủ rê ((으)세요, (으)ㄹ까요?, (으)ㅂ시다).',
  },
  'grammar-hago': {
    note: 'Có patchim + 이랑, không patchim + 랑. Trong văn viết trang trọng dùng 와 (không patchim) / 과 (có patchim).',
    compare: '하고 / (이)랑 dùng nhiều trong nói chuyện hằng ngày; 와/과 dùng trong báo chí, bài thi TOPIK.',
  },
  'grammar-buteo-kkaji-time': {
    note: 'Có thể ghép một vế (내일부터 운동해요 / 금요일까지 제출하세요).',
    compare: 'Thời gian/thứ tự → 부터 ~ 까지 · Địa điểm → 에서 ~ 까지.',
  },
  'grammar-eureo': {
    note: 'Vế sau bắt buộc là động từ di chuyển (가다, 오다, 다니다, 나가다...). Patchim ㄹ chỉ gắn 러 (놀러 가요).',
    compare: 'V + (으)러 가다 (mục đích di chuyển) vs V + (으)려고 하다 (dự định chung, đi được với mọi động từ).',
  },
  'grammar-eul-su-itda': {
    note: 'Bất quy tắc ㄹ giữ nguyên ㄹ: 만들다→만들 수 있어요.',
    compare: 'V + (으)ㄹ 수 없다 (không thể) ≈ 못 + V. Dùng (으)ㄹ 줄 알다/모르다 khi nói về kỹ năng đã học (lái xe, bơi...).',
  },
  'grammar-eoya-hada': {
    note: 'Trong khẩu ngữ hay thay 하다 bằng 되다 (가야 돼요 = 가야 해요).',
    compare: 'Phủ định "không cần phải" là V + 지 않아도 되다 (đừng nhầm với V + (으)면 안 되다 = không được phép).',
  },
  'grammar-geona': {
    note: 'Có thể chia quá khứ trước 거나. Với danh từ dùng (이)나 (커피나 차).',
    compare: 'V/A + 거나 (nối động/tính từ) vs N + (이)나 (nối danh từ: "hoặc").',
  },
  'grammar-euryeogo-hada': {
    note: 'Patchim ㄹ chỉ gắn 려고 (만들려고). Thường chia hiện tại (하려고 해요) cho dự định sắp tới.',
    compare: 'V + (으)려고 하다 (kế hoạch/dự định) vs V + (으)ㄹ 거예요 (tương lai chung/phỏng đoán).',
  },
  'grammar-gi-jeone': {
    note: 'Với danh từ dùng N + 전에 (식사 전에), N + 후에 (수업 후에). Giữ nguyên gốc V trước 기 전에 dù câu ở quá khứ.',
    compare: 'V + 기 전에 (trước khi) không cần chia thì; V + (으)ㄴ 후에 (sau khi) bỏ ㄹ nếu có patchim ㄹ.',
  },
  'grammar-eo-boda': {
    note: 'Khi chia quá khứ (아/어 봤어요) thường dịch là "đã từng..." (trải nghiệm).',
    compare: 'V + 아/어 보세요: gợi ý lịch sự "bạn thử ... đi" (thường dùng khi mời ăn, mặc thử).',
  },
  'grammar-jiman': {
    note: 'Có thể gắn sau thì quá khứ/tương lai (비쌌지만, 갈 거지만).',
    compare: 'V + (으)ㄴ/는데 (mềm hơn, dùng dẫn ý trong hội thoại) vs 지만 (tương phản rõ rệt).',
  },
  'grammar-eunikka': {
    note: 'Bắt buộc dùng (으)니까 (không dùng 아/어서) khi vế sau có (으)세요, (으)ㄹ까요?, (으)ㅂ시다, (으)ㄹ래요?.',
    compare: 'Áp dụng được quá khứ (았/었으니까) trước 니까.',
  },
  'grammar-eumyeon': {
    note: 'Thường đi kèm từ 만약 ở đầu câu để nhấn mạnh giả định ("nếu như").',
    compare: 'V/A + (으)면 안 되다 là cấu trúc cấm đoán cố định phái sinh từ (으)면.',
  },
  'grammar-myeon-andwaeyo': {
    note: 'Lịch sự/quy định hơn: (으)면 안 됩니다. Dùng hỏi xin phép: "... 해도 돼요?" (làm ... có được không?).',
    compare: 'Không được phép ((으)면 안 돼요) ≠ Không cần phải (지 않아도 돼요).',
  },
  'grammar-eul-jul-alda': {
    note: 'Còn dùng ở quá khứ (알았어요 / 몰랐어요) để diễn tả "tưởng là ... / không ngờ là ...".',
    compare: 'Kỹ năng học được (bơi, nấu ăn, lái xe) → (으)ㄹ 줄 알다; khả năng tình huống → (으)ㄹ 수 있다.',
  },
  'grammar-eul-geyo': {
    note: 'CHỈ dùng cho chủ ngữ ngôi 1 (저/나) trong câu khẳng định, không dùng để hỏi hay cho ngôi 3.',
    compare: 'V + (으)ㄹ게요 (hứa/phản ứng ngay lúc nói với người nghe) vs V + (으)ㄹ 거예요 (kế hoạch đã định sẵn).',
  },
  'grammar-eullaeyo': {
    note: 'Thường dùng với người thân quen hoặc đồng nghiệp ngang hàng; không dùng với người lớn tuổi/cấp trên.',
    compare: 'Lịch sự hơn dùng V + (으)실래요? hoặc V + 고 싶으세요?.',
  },
  'grammar-neun-dongan': {
    note: 'Dùng với hành động có thời lượng (기다리는 동안, 방학 동안).',
    compare: 'V + (으)ㄹ 때 (chỉ 1 thời điểm "khi") vs V + 는 동안 (chỉ 1 khoảng thời gian kéo dài "trong lúc").',
  },
  'grammar-neyo': {
    note: 'Dùng khi trực tiếp nhìn thấy/trải nghiệm điều gì bất ngờ ngay lúc nói (không dùng cho điều vốn đã biết).',
    compare: 'V/A + 군요/구나 (ngạc nhiên khi mới nhận ra thông tin, hay dùng khi nghe người khác kể).',
  },
  'grammar-eojida': {
    note: 'Chỉ gắn sau tính từ (예뻐지다, 따뜻해지다, 많아지다). Không dùng trực tiếp với động từ hành động.',
    compare: 'A + 게 되다 (được dùng cho cả động từ: 알게 되다, 살게 되다 — kết quả khách quan).',
  },
};
