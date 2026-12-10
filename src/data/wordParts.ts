import type { WordPart } from '../types/learning';

/**
 * Curated Sino-Korean (Hán-Hàn) and compound word breakdowns for common vocabulary items.
 * Each entry's `text` fields concatenate back to the exact `VocabItem.korean`.
 */
export const WORD_PARTS: Record<string, WordPart[]> = {
  'vocab-gamsahamnida': [
    { text: '감사', hanja: '感謝', gloss: 'cảm tạ' },
    { text: '합니다', gloss: 'làm (kính ngữ)' },
  ],
  'vocab-joesonghamnida': [
    { text: '죄송', hanja: '罪悚', gloss: 'tội lỗi, áy náy' },
    { text: '합니다', gloss: 'làm (kính ngữ)' },
  ],
  'vocab-gajok': [
    { text: '가', hanja: '家', gloss: 'gia (nhà)' },
    { text: '족', hanja: '族', gloss: 'tộc (họ hàng)' },
  ],
  'vocab-dongsaeng': [
    { text: '동', hanja: '同', gloss: 'đồng (cùng)' },
    { text: '생', hanja: '生', gloss: 'sinh (sinh ra sau)' },
  ],
  'vocab-hakgyo': [
    { text: '학', hanja: '學', gloss: 'học' },
    { text: '교', hanja: '校', gloss: 'hiệu (trường)' },
  ],
  'vocab-chingu': [
    { text: '친', hanja: '親', gloss: 'thân' },
    { text: '구', hanja: '舊', gloss: 'cựu (quen lâu)' },
  ],
  'vocab-sigan': [
    { text: '시', hanja: '時', gloss: 'thời (giờ)' },
    { text: '간', hanja: '間', gloss: 'gian (khoảng)' },
  ],
  'vocab-jumal': [
    { text: '주', hanja: '週', gloss: 'chu (tuần)' },
    { text: '말', hanja: '末', gloss: 'mạt (cuối)' },
  ],
  'vocab-yeon': [
    { text: '일', hanja: '一', gloss: 'nhất (một)' },
    { text: '주', hanja: '週', gloss: 'chu (tuần)' },
    { text: '일', hanja: '日', gloss: 'nhật (ngày)' },
  ],
  'vocab-sikdang': [
    { text: '식', hanja: '食', gloss: 'thực (ăn)' },
    { text: '당', hanja: '堂', gloss: 'đường (nhà/phòng)' },
  ],
  'vocab-byeongwon': [
    { text: '병', hanja: '病', gloss: 'bệnh' },
    { text: '원', hanja: '院', gloss: 'viện' },
  ],
  'vocab-eunhaeng': [
    { text: '은', hanja: '銀', gloss: 'ngân (bạc/tiền)' },
    { text: '행', hanja: '行', gloss: 'hành (hãng)' },
  ],
  'vocab-jihacheol': [
    { text: '지하', hanja: '地下', gloss: 'địa hạ (dưới đất)' },
    { text: '철', hanja: '鐵', gloss: 'thiết (đường sắt)' },
  ],
  'vocab-gonghang': [
    { text: '공', hanja: '空', gloss: 'không (trời)' },
    { text: '항', hanja: '港', gloss: 'cảng (bến)' },
  ],
  'vocab-hwajangsil': [
    { text: '화장', hanja: '化粧', gloss: 'hóa trang (rửa mặt)' },
    { text: '실', hanja: '室', gloss: 'thất (phòng)' },
  ],
  'vocab-haengbokhada': [
    { text: '행복', hanja: '幸福', gloss: 'hạnh phúc' },
    { text: '하다', gloss: 'làm / có tính chất' },
  ],
  'vocab-gongbuhada': [
    { text: '공부', hanja: '工夫', gloss: 'công phu (học tập)' },
    { text: '하다', gloss: 'làm' },
  ],
  'vocab-ppalgansaek': [
    { text: '빨간', gloss: 'đỏ' },
    { text: '색', hanja: '色', gloss: 'sắc (màu)' },
  ],
  'vocab-paransaek': [
    { text: '파란', gloss: 'xanh dương' },
    { text: '색', hanja: '色', gloss: 'sắc (màu)' },
  ],
  'vocab-hayansaek': [
    { text: '하얀', gloss: 'trắng' },
    { text: '색', hanja: '色', gloss: 'sắc (màu)' },
  ],
  'vocab-geomeunsaek': [
    { text: '검은', gloss: 'đen' },
    { text: '색', hanja: '色', gloss: 'sắc (màu)' },
  ],
  'vocab-gwail': [
    { text: '과', hanja: '果', gloss: 'quả (trái cây)' },
    { text: '일', hanja: '實', gloss: 'thực (quả)' },
  ],
  'vocab-ilhada': [
    { text: '일', gloss: 'việc' },
    { text: '하다', gloss: 'làm' },
  ],
  'vocab-hyudaepon': [
    { text: '휴대', hanja: '携帶', gloss: 'mang theo (di động)' },
    { text: '폰', gloss: 'phone (điện thoại)' },
  ],
  'vocab-chimmok': [
    { text: '취', hanja: '趣', gloss: 'thú (thích)' },
    { text: '미', hanja: '味', gloss: 'vị (mùi vị)' },
  ],
  'vocab-ochim': [
    { text: '오', hanja: '午', gloss: 'ngọ (12h trưa)' },
    { text: '전', hanja: '前', gloss: 'tiền (trước)' },
  ],
  'vocab-ohu': [
    { text: '오', hanja: '午', gloss: 'ngọ (12h trưa)' },
    { text: '후', hanja: '後', gloss: 'hậu (sau)' },
  ],
  'vocab-pyeonuijeom': [
    { text: '편의', hanja: '便宜', gloss: 'tiện nghi' },
    { text: '점', hanja: '店', gloss: 'điếm (tiệm)' },
  ],
  'vocab-doseogwan': [
    { text: '도서', hanja: '圖書', gloss: 'đồ thư (sách vở)' },
    { text: '관', hanja: '館', gloss: 'quán (tòa nhà)' },
  ],
  'vocab-pigonhada': [
    { text: '피곤', hanja: '疲困', gloss: 'bì khốn (mệt mỏi)' },
    { text: '하다', gloss: 'cảm thấy' },
  ],
  'vocab-harin': [
    { text: '할', hanja: '割', gloss: 'cát (chia/cắt)' },
    { text: '인', hanja: '引', gloss: 'dẫn (giảm)' },
  ],
  'vocab-yeongsujeung': [
    { text: '영수', hanja: '領收', gloss: 'lĩnh thu (đã nhận)' },
    { text: '증', hanja: '證', gloss: 'chứng (giấy chứng nhận)' },
  ],
  'vocab-sijang': [
    { text: '시', hanja: '市', gloss: 'thị (phố)' },
    { text: '장', hanja: '場', gloss: 'tràng (nơi họp)' },
  ],
  'vocab-seonmul': [
    { text: '선', hanja: '膳', gloss: 'thiện (biếu)' },
    { text: '물', hanja: '物', gloss: 'vật (đồ)' },
  ],
  'vocab-geongang': [
    { text: '건', hanja: '健', gloss: 'kiện (khỏe)' },
    { text: '강', hanja: '康', gloss: 'khang (an)' },
  ],
  'vocab-undong': [
    { text: '운', hanja: '運', gloss: 'vận (chuyển)' },
    { text: '동', hanja: '動', gloss: 'động (cử động)' },
  ],
  'vocab-haksaeng': [
    { text: '학', hanja: '學', gloss: 'học' },
    { text: '생', hanja: '生', gloss: 'sinh (người học)' },
  ],
  'vocab-seonsaengnim': [
    { text: '선생', hanja: '先生', gloss: 'tiên sinh (người đi trước)' },
    { text: '님', gloss: 'hậu tố kính trọng' },
  ],
  'vocab-hoesawon': [
    { text: '회사', hanja: '會社', gloss: 'hội xã (công ty)' },
    { text: '원', hanja: '員', gloss: 'viên (nhân viên)' },
  ],
  'vocab-uisa': [
    { text: '의', hanja: '醫', gloss: 'y (chữa bệnh)' },
    { text: '사', hanja: '師', gloss: 'sư (thầy)' },
  ],
  'vocab-yorisa': [
    { text: '요리', hanja: '料理', gloss: 'liệu lý (nấu ăn)' },
    { text: '사', hanja: '師', gloss: 'sư (thợ/thầy)' },
  ],
  'vocab-daehaksaeng': [
    { text: '대학', hanja: '大學', gloss: 'đại học' },
    { text: '생', hanja: '生', gloss: 'sinh (sinh viên)' },
  ],
  'vocab-sueop': [
    { text: '수', hanja: '授', gloss: 'thụ (truyền dạy)' },
    { text: '업', hanja: '業', gloss: 'nghiệp (việc học)' },
  ],
  'vocab-siheom': [
    { text: '시', hanja: '試', gloss: 'thí (thử)' },
    { text: '험', hanja: '驗', gloss: 'nghiệm (kiểm tra)' },
  ],
  'vocab-sukje': [
    { text: '숙', hanja: '宿', gloss: 'túc (ở nhà)' },
    { text: '제', hanja: '題', gloss: 'đề (bài tập)' },
  ],
  'vocab-gyosil': [
    { text: '교', hanja: '教', gloss: 'giáo (dạy)' },
    { text: '실', hanja: '室', gloss: 'thất (phòng)' },
  ],
  'vocab-bihaenggi': [
    { text: '비행', hanja: '飛行', gloss: 'phi hành (bay)' },
    { text: '기', hanja: '機', gloss: 'cơ (máy)' },
  ],
  'vocab-gicha': [
    { text: '기', hanja: '汽', gloss: 'khí (hơi nước)' },
    { text: '차', hanja: '車', gloss: 'xa (xe)' },
  ],
  'vocab-yeogwon': [
    { text: '여', hanja: '旅', gloss: 'lữ (đi lại)' },
    { text: '권', hanja: '券', gloss: 'khoán (giấy tờ)' },
  ],
  'vocab-jido': [
    { text: '지', hanja: '地', gloss: 'địa (đất)' },
    { text: '도', hanja: '圖', gloss: 'đồ (bản vẽ)' },
  ],
  'vocab-yeohaeng': [
    { text: '여', hanja: '旅', gloss: 'lữ (khách/đi xa)' },
    { text: '행', hanja: '行', gloss: 'hành (đi)' },
  ],
  'vocab-sajin': [
    { text: '사', hanja: '寫', gloss: 'tả (chép lại)' },
    { text: '진', hanja: '眞', gloss: 'chân (thực)' },
  ],
  'vocab-chaeksang': [
    { text: '책', hanja: '冊', gloss: 'sách' },
    { text: '상', hanja: '床', gloss: 'sàng (bàn)' },
  ],
  'vocab-changmun': [
    { text: '창', hanja: '窓', gloss: 'song (cửa sổ)' },
    { text: '문', hanja: '門', gloss: 'môn (cửa)' },
  ],
  'vocab-sigye': [
    { text: '시', hanja: '時', gloss: 'thời (giờ)' },
    { text: '계', hanja: '計', gloss: 'kế (đo đếm)' },
  ],
  'vocab-eumak': [
    { text: '음', hanja: '音', gloss: 'âm (tiếng)' },
    { text: '악', hanja: '樂', gloss: 'nhạc' },
  ],
  'vocab-yeonghwa': [
    { text: '영', hanja: '映', gloss: 'ánh (chiếu)' },
    { text: '화', hanja: '畫', gloss: 'họa (hình)' },
  ],
  'vocab-suyeong': [
    { text: '수', hanja: '水', gloss: 'thủy (nước)' },
    { text: '영', hanja: '泳', gloss: 'vịnh (bơi)' },
  ],
  'vocab-deungsan': [
    { text: '등', hanja: '登', gloss: 'đăng (leo lên)' },
    { text: '산', hanja: '山', gloss: 'sơn (núi)' },
  ],
  'vocab-dokseo': [
    { text: '독', hanja: '讀', gloss: 'độc (đọc)' },
    { text: '서', hanja: '書', gloss: 'thư (sách)' },
  ],
  'vocab-hoeui': [
    { text: '회', hanja: '會', gloss: 'hội (gặp)' },
    { text: '의', hanja: '議', gloss: 'nghị (bàn bạc)' },
  ],
  'vocab-yaksok': [
    { text: '약', hanja: '約', gloss: 'ước (hẹn)' },
    { text: '속', hanja: '束', gloss: 'thúc (buộc/giữ lời)' },
  ],
  'vocab-gyeongheom': [
    { text: '경', hanja: '經', gloss: 'kinh (trải qua)' },
    { text: '험', hanja: '驗', gloss: 'nghiệm (thử)' },
  ],
  'vocab-junbi': [
    { text: '준', hanja: '準', gloss: 'chuẩn' },
    { text: '비', hanja: '備', gloss: 'bị' },
  ],
  'vocab-seolmyeong': [
    { text: '설', hanja: '說', gloss: 'thuyết (nói)' },
    { text: '명', hanja: '明', gloss: 'minh (rõ ràng)' },
  ],
  'vocab-yeollak': [
    { text: '연', hanja: '連', gloss: 'liên (nối)' },
    { text: '락', hanja: '絡', gloss: 'lạc (mạng/nhắn)' },
  ],
  'vocab-gyeoljeong': [
    { text: '결', hanja: '決', gloss: 'quyết' },
    { text: '정', hanja: '定', gloss: 'định' },
  ],
  'vocab-haegyeol': [
    { text: '해', hanja: '解', gloss: 'giải (gỡ)' },
    { text: '결', hanja: '決', gloss: 'quyết (chốt)' },
  ],
  'vocab-noryeok': [
    { text: '노', hanja: '努', gloss: 'nỗ (gắng sức)' },
    { text: '력', hanja: '力', gloss: 'lực (sức)' },
  ],
  'vocab-seonggong': [
    { text: '성', hanja: '成', gloss: 'thành' },
    { text: '공', hanja: '功', gloss: 'công' },
  ],
  'vocab-gyeongje': [
    { text: '경', hanja: '經', gloss: 'kinh' },
    { text: '제', hanja: '濟', gloss: 'tế' },
  ],
  'vocab-sahoe': [
    { text: '사', hanja: '社', gloss: 'xã' },
    { text: '회', hanja: '會', gloss: 'hội' },
  ],
  'vocab-munhwa': [
    { text: '문', hanja: '文', gloss: 'văn' },
    { text: '화', hanja: '化', gloss: 'hóa' },
  ],
  'vocab-hwangyeong': [
    { text: '환', hanja: '環', gloss: 'hoàn (vòng quanh)' },
    { text: '경', hanja: '境', gloss: 'cảnh (môi trường)' },
  ],
  'vocab-jeongbo': [
    { text: '정', hanja: '情', gloss: 'tình' },
    { text: '보', hanja: '報', gloss: 'báo' },
  ],
  'vocab-gisul': [
    { text: '기', hanja: '技', gloss: 'kỹ' },
    { text: '술', hanja: '術', gloss: 'thuật' },
  ],
  'vocab-munje': [
    { text: '문', hanja: '問', gloss: 'vấn (hỏi)' },
    { text: '제', hanja: '題', gloss: 'đề (vấn đề)' },
  ],
  'vocab-yeongu': [
    { text: '연', hanja: '研', gloss: 'nghiên' },
    { text: '구', hanja: '究', gloss: 'cứu' },
  ],
  'vocab-bunseok': [
    { text: '분', hanja: '分', gloss: 'phân' },
    { text: '석', hanja: '析', gloss: 'tích' },
  ],
  'vocab-baljeon': [
    { text: '발', hanja: '發', gloss: 'phát' },
    { text: '전', hanja: '展', gloss: 'triển' },
  ],
};

export function getWordParts(id: string): WordPart[] | undefined {
  return WORD_PARTS[id];
}
