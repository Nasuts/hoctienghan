# Hangul Studio — Thiết kế Nâng cấp TOPIK Full, Từ điển Naver, Ngữ pháp & Giao diện Mobile

**Ngày:** 2026-12-15  
**Trạng thái:** Đang chờ duyệt bản thiết kế cuối (sau khi user đã duyệt mockup giao diện mobile)

## 1. Mục tiêu
1. **Mô phỏng bài thi TOPIK hoàn chỉnh**:
   - **TOPIK I (200 điểm · 100 phút)**: Tiết 1 Nghe (30 câu · 40 phút) → Tiết 2 Đọc (40 câu · 60 phút).
   - **TOPIK II (300 điểm · 180 phút)**: Tiết 1 Nghe (50 câu · 60 phút) + Viết (4 câu 51, 52, 53, 54 · 50 phút) → Tiết 2 Đọc (50 câu · 70 phút).
   - Có **Phiếu OMR** nhảy nhanh tới từng câu, đánh dấu câu chưa chắc, tự chuyển tiết khi hết giờ, lưu điểm cao nhất.
   - **Chấm bài Viết TOPIK II bằng AI**: Gọi Google Gemini API qua Netlify Function (`/.netlify/functions/ai-grade`) trả về điểm từng tiêu chí (Nội dung, Ngữ pháp, Từ vựng), tổng điểm, nhận xét và gợi ý sửa câu.
2. **Menu Từ điển tích hợp riêng (Naver Dict API)**:
   - Menu riêng trong thanh điều hướng dưới cùng (**Từ điển**).
   - Gọi proxy Netlify Function (`/.netlify/functions/dict`) tới `https://korean.dict.naver.com/api3/kovi/search?query=...&m=mobile&lang=vi&shouldSearchVlive=true` kèm header chuẩn.
   - Parse và hiển thị kết quả sạch trên app: từ vựng, phiên âm, từ loại, nghĩa tiếng Việt, câu ví dụ, nút nghe phát âm TTS, lịch sử tra gần đây và nút **+ Kho ôn**.
   - Fallback tự động sang kho từ/ngữ pháp nội bộ nếu ngoại tuyến hoặc Naver lỗi.
3. **Giao diện Mobile-first hiện đại**:
   - **Bottom Navigation Bar 4 tab** (`Học tập`, `Từ điển`, `Thi TOPIK`, `Ôn tập`), hỗ trợ safe-area, không nhồi nhiều nút thừa.
   - **Loại bỏ `<select>` dropdown thô**: Mục tiêu TOPIK trên header dùng pill chip bấm mở bộ chọn; danh sách bài học/chủ đề/cấp độ dùng **pill chips** cuốt ngang.
4. **Mở rộng Ngữ pháp TOPIK cao (Cấp 3–6)**:
   - Bổ sung thêm các điểm ngữ pháp trọng tâm cho **TOPIK 3, 4, 5, 6** (cấu trúc văn viết/báo chí/học thuật phục vụ Đọc & Viết câu 51–54).
5. **Logo mới đặc trưng (`public/icon.svg`)**:
   - Thay thế logo chữ `한` đơn giản bằng biểu tượng đặc trưng kết hợp nét thư pháp Hangul (`한` / `ㅎ`) cách điệu cùng họa tiết Taegeuk / vương miện tri thức hiện đại, giữ độ sắc nét ở kích thước nhỏ (favicon & header).

## 2. Kiến trúc & Bảo mật
- **Netlify Functions (`netlify/functions/`)**:
  - `dict.ts`: Proxy tới Naver KOVI Search API, chuẩn hóa JSON trả về `{ items, source: 'naver' }`.
  - `ai-grade.ts`: Nhận `{ questionNumber, prompt, modelAnswer, userText, maxScore }`, đọc `GEMINI_API_KEY` từ `process.env.GEMINI_API_KEY` (cấu hình trong `.env` local và Netlify Environment Variables, **không hardcode vào bundle frontend**), gọi Gemini API và trả JSON điểm + nhận xét.
- **Dev local**: Cấu hình `netlify.toml` hoặc Vite proxy / `netlify dev` để `/.netlify/functions/*` hoạt động mượt cả khi chạy local và khi deploy Netlify.

## 3. Ranh giới ngoài phạm vi (Non-goals)
- Không lưu dữ liệu người dùng lên database ngoài (vẫn dùng `localStorage`).
- Không dùng audio MP3 thu sẵn cho 80 câu nghe; sử dụng `speakKorean` (Web Speech API) với tốc độ chuẩn và giới hạn số lần nghe mô phỏng quy định TOPIK (2 lần/câu ở TOPIK I & II theo phần).
