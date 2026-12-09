# Hangul Studio — Thiết kế ứng dụng học tiếng Hàn cho người mới

## 1. Mục tiêu & Đối tượng
- **Đối tượng:** Người mới bắt đầu học tiếng Hàn (dùng cho cá nhân hoặc chia sẻ công khai qua web).
- **Mục tiêu:** Giúp người mới dễ nhớ mặt chữ Hangul, luyện đọc, luyện viết có kiểm tra tự động, và ghi nhớ từ vựng qua cơ chế ôn tập chủ động (lật thẻ tiếng Việt → viết & đọc lại tiếng Hàn).
- **Ràng buộc:** Chạy hoàn toàn trên trình duyệt (static web app, lưu tiến độ bằng `localStorage`, không cần backend hay đăng nhập).

## 2. Phương án kỹ thuật (Approaches)
- **Phương án được chọn:** **React + Vite + TypeScript + CSS thuần (Design Tokens)** với `lucide-react` cho icon SVG.
  - *Lý do:* Tách biệt rõ 5 module tương tác (Bảng chữ cái, Tập viết, Ghép vần, Từ vựng, Ôn tập), dễ bảo trì và mở rộng dữ liệu/tính năng sau này, build ra static files deploy dễ dàng.
- **Phương án đã loại:** Vanilla HTML/JS thuần (khó quản lý state giữa 5 màn hình, canvas chấm điểm, speech recognition và kho thẻ ôn tập đồng bộ).

## 3. Kiến trúc & 5 Chức năng chính
1. **Bảng chữ cái (`AlphabetView`)**
   - Phân loại: Nguyên âm cơ bản, Nguyên âm mở rộng, Phụ âm cơ bản, Phụ âm căng/bật hơi.
   - Mỗi chữ có: mặt chữ (`Noto Sans KR`), phiên âm Latin/Việt dễ hiểu, mẹo nhớ hình ảnh, nút nghe phát âm (`Web Speech API ko-KR`), và nút **"Đã học"** (đồng bộ vào Kho ôn tập).
2. **Tập viết (`WriteView`)**
   - Chọn chữ cái hoặc từ bất kỳ để tập tô/viết trên Canvas (hỗ trợ chuột & cảm ứng).
   - Có chữ mẫu mờ (tắt/bật được) và lưới căn dòng.
   - **Tự động kiểm tra chữ viết:** So khớp nét vẽ với mẫu chuẩn trên offscreen canvas (tính độ phủ nét mẫu + độ gọn không lem), trả về điểm % và nhận xét (Đạt / Gần đúng / Thử lại).
3. **Ghép vần & Đọc (`BuilderView`)**
   - Chọn Phụ âm đầu + Nguyên âm (+ Phụ âm cuối/Patchim tùy chọn) bằng các nút bấm nổi.
   - Tự động ghép thành âm tiết Hangul chuẩn Unicode (`0xAC00 + ...`), hiển thị cách đọc và phát âm `ko-KR`.
4. **Từ vựng (`VocabView`)**
   - Chia theo chủ đề cơ bản cho người mới (Chào hỏi, Số đếm, Gia đình, Đồ ăn/Đồ uống, Sinh hoạt).
   - Chế độ Flashcard lật thẻ (Hàn ↔ Việt + phát âm) và đánh dấu **"Đã học"** để đưa vào Kho ôn tập.
5. **Ôn tập — Bản lật thẻ nghĩa tiếng Việt (`ReviewDeckView`)**
   - Tự động gom tất cả chữ cái & từ vựng đã đánh dấu "Đã học" thành một bảng thẻ hiển thị **nghĩa tiếng Việt**.
   - Khi lật/chọn một thẻ, người học thực hiện 2 bước:
     1. **Viết lại bằng tiếng Hàn:** Vẽ lên canvas (mặc định ẩn chữ mẫu, có nút xem gợi ý mờ nếu quên) → bấm **"Kiểm tra chữ"** để hệ thống tự chấm hình dáng bằng thuật toán so khớp (có chuẩn hóa khung bao *bounding-box* để không bắt bẻ vị trí lệch).
     2. **Đọc lại bằng tiếng Hàn:** Bấm micro để trình duyệt nhận diện giọng nói (`SpeechRecognition` `ko-KR`) và đối chiếu với đáp án. Luôn có nút **Nghe mẫu** + **Tự xác nhận đã đọc** làm phương án dự phòng nếu trình duyệt/thiết bị không hỗ trợ mic.

## 4. Hệ thống giao diện (UI/UX Pro Max)
- **Phong cách:** Soft UI Evolution + Tactile buttons (nút bấm nổi 3D nhẹ, bo góc 12–20px, độ tương phản ≥ 4.5:1).
- **Typography:** `Plus Jakarta Sans` (tiếng Việt/UI) + `Noto Sans KR` (tiếng Hàn).
- **Màu sắc:** Nền `#F4F6FB`, Thẻ `#FFFFFF`, Primary Indigo `#4F46E5`, Success Green `#16A34A`, Hint Amber `#D97706`, Text `#0F172A`.
- **Responsive:** Hoạt động mượt trên cả desktop và mobile (touch targets ≥ 44px, `touch-action: none` trên canvas).

## 5. Phạm vi & Rủi ro đã biết
- Chấm chữ viết tay bằng so khớp hình dáng trên canvas kiểm tra **độ giống hình dạng chữ**, chưa kiểm tra thứ tự từng nét vẽ.
- Nhận diện giọng nói `SpeechRecognition` phụ thuộc hỗ trợ của trình duyệt (Chrome/Edge hỗ trợ tốt `ko-KR`; Firefox/Safari có thể cần dùng nút nghe mẫu & tự xác nhận).
