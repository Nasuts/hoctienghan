# Thiết kế nâng cấp Ôn tập chủ động & Tối ưu giao diện Mobile

**Ngày:** 2026-12-11  
**Phạm vi:** Dự án `hangul-studio` (React + Vite + TypeScript + CSS thuần)

---

## 1. Mục tiêu & Lý do
- **Mục tiêu 1 (Cơ chế học & ôn tập):** Biến màn **Ôn tập** từ dạng "nhìn nghĩa Việt → viết tay + đọc" (dễ nản, nặng thao tác) thành phiên ôn gọn 10–15 từ với nhiều dạng câu hỏi nhẹ nhàng hơn (Nghe → chọn/ghép, Ghép Jamo/âm tiết, Điền từ vào câu, Trắc nghiệm), có gợi ý mở từng bước, lịch ôn Spaced Repetition thực sự lùi mốc khi sai/xem gợi ý, trộn từ cũ–mới, móc neo trực quan trên thẻ (TTS, ghi chú cá nhân, tách cấu trúc Hán–Hàn), chế độ ôn nhanh 3 phút, và bước **Chép ra giấy** ở cuối phiên.
- **Mục tiêu 2 (Giao diện Mobile 390×844):** Khắc phục toàn bộ lỗi bị khuất, tràn ngang, che nội dung khi cuộn và thừa không gian phía trên màn hình đầu tiên (above the fold) trên cả 5 tab.

### Không làm (Non-goals)
- Không thêm backend, đăng nhập hay thư viện SRS ngoài (`ts-fsrs`). Mọi dữ liệu lưu trong `localStorage` và xuất/nhập qua JSON backup.
- Không thêm bộ gõ tiếng Hàn ảo full QWERTY; người mới dùng cơ chế bấm ghép Jamo/âm tiết.
- Không giữ bước vẽ tay trên canvas hay chấm mic trong phiên **Ôn tập** (viết tay ở tab **Tập viết**, luyện nói ở tab **Từ & NP → Luyện nói**).

---

## 2. Phương án kỹ thuật (Approaches)
- **Phương án được chọn (A):** Tách logic phiên ôn ra `src/utils/reviewSession.ts` (thuần hàm, có unit test), tách các dạng câu hỏi và bước chép giấy thành các component nhỏ trong `src/components/review/`, lưu dữ liệu tách gốc từ chọn lọc trong `src/data/wordParts.ts`, và điều phối trong `ReviewDeckView.tsx`.
  - *Lý do:* Dễ viết test cho thuật toán chọn từ 65/35, tạo câu điền từ, và cập nhật SRS; giữ `ReviewDeckView.tsx` gọn thay vì phình lên >1500 dòng.
- **Phương án đã loại:**
  - *(B) Sửa thẳng trong `ReviewDeckView.tsx`:* Dễ rối state, khó test logic SRS và sinh câu hỏi.
  - *(C) Dùng `ts-fsrs`:* Thêm dependency, đổi schema lưu trữ không cần thiết khi mốc 1/3/7/14/30 ngày hiện có đã đủ.

---

## 3. Thiết kế chi tiết Phần 1: Hệ thống Ôn tập mới

### 3.1. Mô hình dữ liệu & Lịch ôn (SRS)
Mở rộng `src/types/learning.ts` và `src/store/useLearningStore.ts` (tương thích ngược với dữ liệu cũ):
- `LearningProgress` thêm:
  - `notes?: Record<string, string>` — ghi chú mẹo nhớ cá nhân theo `id` thẻ (sanitized, lưu `localStorage`, đi kèm JSON export/import).
- `SrsEntry` mở rộng nhẹ (các trường mới đều optional để đọc được backup cũ):
  - `stage: number` (0..4 ứng với `SRS_INTERVAL_DAYS = [1, 3, 7, 14, 30]`)
  - `nextReviewAt: number`
  - `lapses?: number` (số lần sai/xem gợi ý)
- **Quy tắc cập nhật SRS (`recordReviewOutcome(id, outcome)`):**
  - `outcome === 'clean'`: làm đúng không dùng gợi ý (và không đánh dấu sai khi chép giấy) → tăng `stage = min(4, current + 1)`, `lapses = 0`, `nextReviewAt = now + SRS_INTERVAL_DAYS[stage] * 86_400_000`, thêm vào `masteredReviewIds`.
  - `outcome === 'assisted'` (đúng nhưng có mở gợi ý) hoặc `outcome === 'wrong'` (chọn sai / tự đánh dấu sai khi chép giấy) → lùi về `stage = 0`, `lapses = (current ?? 0) + 1`, `nextReviewAt = now` (để thẻ nằm ngay trong nhóm cần củng cố ở lượt ôn tiếp theo), bỏ khỏi `masteredReviewIds`.
  - **Ôn lại trong phiên khi sai:** Nếu trả lời `wrong` ở câu hỏi tương tác, thẻ được đẩy lại vào cuối hàng đợi của phiên hiện tại (tối đa 1 lần lặp lại) để người học làm lại cho nhớ, nhưng kết quả SRS cuối phiên của thẻ đó vẫn giữ `'wrong'` (`stage = 0`, `lapses + 1`).

### 3.2. Bộ chọn phiên học (`src/utils/reviewSession.ts`)
- **Phân loại từ trong kho (`reviewDeck`):**
  - *Từ cần củng cố (due/review):* đã từng ôn (`srsSchedule[id]` tồn tại) và đến hạn (`nextReviewAt <= now`), sắp xếp ưu tiên từ có `lapses` cao hơn và `nextReviewAt` cũ hơn lên trước.
  - *Từ mới:* chưa có trong `srsSchedule`.
  - *Chưa đến hạn:* `nextReviewAt > now` (dùng bù nếu chưa đủ 12 từ).
- **Trộn phiên chuẩn (12 từ, có thể lọc theo chủ đề hoặc "Tất cả"):**
  - Mục tiêu tỉ lệ ~65% từ cần củng cố (8 từ) + ~35% từ mới (4 từ). Nếu một nhóm thiếu, bù từ nhóm còn lại rồi đến nhóm chưa đến hạn để đạt tối đa 12 từ (hoặc toàn bộ kho nếu kho < 12).
- **Chế độ Ôn nhanh 3 phút (180 giây):**
  - Đếm ngược `03:00` ở thanh đầu phiên.
  - Lấy toàn bộ kho đã sắp ưu tiên (đến hạn → từ mới → chưa đến hạn), đi qua từng thẻ cho đến khi hết 180 giây hoặc hoàn thành hết số thẻ trong kho (chuyển sang màn tổng kết ngay).
  - Chỉ sinh 2 dạng nhẹ: **Nghe → chọn** (`listen-choice`) và **Trắc nghiệm nghĩa** (`meaning-choice`), không ghép Jamo hay điền từ, không bắt buộc bước chép giấy cuối phiên.

### 3.3. 4 dạng câu hỏi tương tác & Gợi ý từng bước
Mỗi thẻ trong phiên chuẩn được gán 1 dạng câu hỏi phù hợp với loại thẻ (`hangul` vs `vocab`, có `example` khớp nguyên dạng hay không):
1. **Nghe âm thanh → Chọn đáp án (`listen-choice`):** Tự phát TTS `ko-KR` khi mở thẻ (có nút Nghe lại & Nghe chậm 0.6x), hiển thị 4 lựa chọn tiếng Hàn (3 nhiễu cùng loại/cùng chủ đề hoặc âm gần giống).
2. **Ghép âm tiết / Ghép Jamo (`jamo-build`):**
   - Dùng cho từ `vocab` ngắn (1–3 âm tiết Hangul; thẻ `hangul` đơn lẻ chỉ dùng `listen-choice` và `meaning-choice`).
   - Cung cấp các mảnh Jamo/âm tiết đúng kèm một vài mảnh nhiễu (xáo trộn); người dùng bấm từng mảnh để ghép thành từ hoàn chỉnh bằng `composeHangul` (hoặc ghép theo từng âm tiết với từ ≥ 2 âm tiết). Có nút Xóa mảnh cuối / Làm lại.
3. **Điền từ vào câu ngắn (`cloze`):**
   - Áp dụng khi `VocabItem.example` chứa chính xác `vocab.korean` (so khớp chuỗi trực tiếp; nếu động từ đã chia không khớp nguyên dạng thì engine tự chuyển sang dạng khác).
   - Hiện câu có chỗ trống `____` kèm nghĩa tiếng Việt của câu, và 4 phương án chọn (hoặc bấm ghép).
4. **Trắc nghiệm nghĩa Việt → Hàn (`meaning-choice`):**
   - Hiện nghĩa tiếng Việt, chọn 1 trong 4 đáp án tiếng Hàn.

**Gợi ý từng bước khi bí (progressive hints, tối đa 3 nấc):**
- Nấc 1: Hiện chữ cái/âm tiết đầu tiên (ví dụ `학__`) + số âm tiết.
- Nấc 2: Hiện phiên âm (`romanization` / `viReading`) và mẹo/chủ đề.
- Nấc 3: Lộ đáp án và phát âm (tính là `assisted`).
- Dùng bất kỳ nấc gợi ý nào đều gắn cờ `usedHint = true` cho thẻ đó (không tăng mốc SRS).

### 3.4. Móc neo trực quan & âm thanh ngay trên thẻ kết quả
Sau khi trả lời xong mỗi thẻ (hoặc khi xem chi tiết trong Quản lý kho), thẻ kết quả hiển thị:
- **Phát âm chuẩn (TTS):** Tự động đọc `targetKorean` 1 lần khi hiện kết quả (có nút tắt/bật tự động đọc nếu cần), kèm nút **Nghe** và **Nghe chậm (0.6x)**.
- **Phân tách cấu trúc từ (`src/data/wordParts.ts`):** Dữ liệu chọn lọc cho ~60–100 từ phổ biến có gốc Hán–Hàn hoặc từ ghép rõ ràng (ví dụ: `학교` = `학 (學, học)` + `교 (校, hiệu)` → trường học; `한국어` = `한국 (Hàn Quốc)` + `어 (語, ngữ)`). Chỉ hiển thị khối này khi từ có trong `WORD_PARTS`.
- **Ghi chú mẹo nhớ cá nhân:** Một dòng input/textarea nhỏ *"Mẹo nhớ của bạn..."* ngay trên thẻ, tự lưu vào `notes[card.id]` trong store.

### 3.5. Bước "Chép ra giấy" cuối phiên & Phiếu in tập viết
- Kết thúc 10–15 thẻ của phiên chuẩn, chuyển sang màn **Chép ra giấy (tùy chọn, có nút Bỏ qua)**:
  1. Hiện danh sách đánh số các từ vừa ôn chỉ với **Nghĩa tiếng Việt** + dòng kẻ trống tượng trưng để người học tự viết ra giấy thật theo trí nhớ.
  2. Nút **"Hiện đáp án để tự chấm"**: lộ chữ Hàn từng dòng kèm checkbox/nút **Viết sai (ôn lại sớm)** để người dùng tự đánh dấu những từ viết nhầm. Các từ bị đánh dấu sẽ gọi `recordReviewOutcome(id, 'wrong')`.
  3. Nút **"In / Lưu PDF phiếu tập viết"**: mở cửa sổ in (`window.print()` với stylesheet `@media print` chuyên biệt) gồm tiêu đề ngày ôn, mỗi từ 1 dòng có nghĩa Việt + 1 ô chữ mẫu mờ để tô + 5 ô kẻ vuông trống để chép lại ra giấy.

---

## 4. Thiết kế chi tiết Phần 2: Sửa giao diện Mobile (390×844)

Dựa trên kết quả kiểm tra thực tế ở khổ 390×844:
1. **Header dính (`header.app-header` trong `global.css` & `App.tsx`):**
   - Sửa lỗi hở mép trên khi cuộn (sticky bleed): đổi `top: 8px` thành `top: 0`, bo góc chỉ ở 2 góc dưới (`border-radius: 0 0 var(--radius-md) var(--radius-md)`), bỏ khoảng trống phía trên để nội dung cuộn không lọt qua.
   - Thu gọn hàng trên `.app-header-top` trên mobile (`< 768px`): giữ `한 Hangul Studio` trên 1 dòng (`white-space: nowrap`), gộp `TOPIK X` và badge `5/236` gọn trên cùng 1 hàng, giảm tổng chiều cao header từ ~175px xuống ~108px.
2. **Dải lọc ngang (`.chip-strip`):**
   - Thêm chỉ báo có thể cuộn ngang (gradient fade nhẹ ở mép phải trên mobile) và thu gọn padding/chữ của `.btn-pill` trên `< 768px` để đỡ bị cắt cụt chữ giữa chừng.
3. **Tab Chữ cái (`AlphabetView.tsx`):**
   - Sửa lỗi nút `Nghe chậm` tràn khỏi khung phải trên 390px: cho phép cụm nút nghe ở đầu thẻ chi tiết `flex-wrap: wrap` hoặc thu gọn thành 2 nút cân đối dưới/cạnh chữ cái.
   - Đưa phần `Chọn chữ cái` dễ tiếp cận hơn (thu gọn padding thẻ chi tiết trên mobile để lưới chữ cái bắt đầu sớm hơn).
4. **Tab Tập viết (`WriteView.tsx`):**
   - Thu gọn phần header của card viết (xếp gọn tiêu đề mẫu + 3–4 nút điều khiển).
   - Bỏ `max-height: 220px` gây cắt lửng hàng thứ 4 trong khung chọn chữ trên mobile (hoặc thay bằng phân trang/cuộn tự nhiên của trang).
5. **Tab Ghép vần (`BuilderView.tsx`):**
   - Trên mobile (`< 768px`), giữ khối xem trước âm tiết (`가`, `ㄱ + ㅏ = 가`, nút nghe) dính gọn phía trên hoặc ngay dưới header (`position: sticky`) với chiều cao gọn (~96px) để khi cuộn xuống chọn nguyên âm/patchim vẫn thấy và bấm nghe ngay được âm tiết đang ghép.
   - Căn lại lưới `Không patchim` để không làm lệch hàng Jamo bên dưới.
6. **Tab Từ & NP (`VocabView.tsx`, `GrammarView.tsx`, `SpeakingView.tsx`):**
   - Giữ 3 sub-tab (`Từ vựng`, `Ngữ pháp`, `Luyện nói`) trên **1 hàng ngang duy nhất** trên mobile (cuộn ngang hoặc label ngắn).
   - **Từ vựng:** Gộp thẻ `Đề tài hôm nay` và dải chip chủ đề trùng lặp thành **1 thanh chọn chủ đề gọn** + nút `Thêm cả chủ đề` nhỏ gọn, giúp **toàn bộ Flashcard và các nút `Trước / Sau / Nghe / Đã học`** nằm gọn trong màn hình đầu tiên (above the fold).
   - **Ngữ pháp:** Chuyển các thẻ ngữ pháp sang dạng **accordion thu gọn** (mặc định chỉ mở thẻ đầu tiên hoặc thẻ đang bấm, mỗi thẻ đóng chỉ hiện mẫu câu + nghĩa ngắn + badge TOPIK) thay vì bung hết 25 thẻ cùng lúc.
   - **Luyện nói:** Giữ 3 nút điều hướng (`Trước`, `Ngẫu nhiên`, `Sau`) nằm cân đối trên 1 hàng ở mobile.
7. **Tab Ôn tập (`ReviewDeckView.tsx`):**
   - Sửa nội dung mô tả khớp với tên nút thực tế, bỏ icon trang trí quá lớn chiếm chỗ trên mobile, thiết kế màn phiên ôn mới vừa khít 1 màn hình điện thoại cho mỗi câu hỏi (không phải cuộn mới thấy nút Trả lời/Tiếp theo).

---

## 5. Phần để lại cho bước lập kế hoạch (Builder)
- Quyết định thứ tự các task triển khai (gợi ý: Store + SRS → `reviewSession.ts` + tests → `wordParts.ts` → 4 component câu hỏi + gợi ý + chép giấy/in → `ReviewDeckView.tsx` → sửa CSS/layout mobile cho 5 tab).
- Kiểm tra lại chính xác từng mục từ Hán–Hàn trong `wordParts.ts` khi viết dữ liệu.
