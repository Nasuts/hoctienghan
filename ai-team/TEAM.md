# Đội AI Agent `hoctienghan` (Lesson Pipeline Team)

## 1. Use Case duy nhất chọn đầu tiên
**Biến 1 chủ đề tiếng Hàn thô → Bài học + Quiz hoàn chỉnh, đã qua build/test, sẵn sàng duyệt xuất bản.**

- **Vì sao chọn việc này:** Đây là việc lặp đi lặp lại nhiều nhất, tốn thời gian nhất mỗi tuần cho sản phẩm `hangul-studio` (`d:\Work\hoctienghan`).
- **Vì sao các việc khác có thể đợi:** Marketing/SEO và mở rộng tính năng lớn chỉ có ý nghĩa khi kho bài học đều đặn và chất lượng; tự động hóa triage bug chưa gấp bằng việc ra nội dung học mới mỗi tuần.
- **Tham khảo mô hình mã nguồn mở (tái sử dụng):** Theo pattern *Orchestrator–Worker + Evaluator–Optimizer* (LangGraph / CrewAI / OpenAI Agents SDK): tách rõ vai trò nghiên cứu → soạn thảo → kiểm thử → chấm điểm độc lập có giới hạn vòng lặp (max 2 lượt) và lưu trí nhớ ngắn hạn ở file markdown. Tái sử dụng đúng pattern đồ thị có nhánh song song, điểm join và vòng lặp sửa lỗi; bỏ qua hạ tầng SaaS nặng.

---

## 2. Đội ngũ 5 Agent (Bạn chỉ nói chuyện với Lead)

| Agent | 1 việc duy nhất | Input | Output | Không bao giờ làm | Chuyển giao cho | Prompt |
| --- | --- | --- | --- | --- | --- | --- |
| **Lead** | Điều phối, định tuyến if/then, giữ memory & review hàng tuần | Chủ đề từ bạn, `MEMORY.md`, `runs.jsonl`, kết quả agent | Phân luồng, tóm tắt duyệt, log chạy | Tự viết bài dài / tự sửa prompt khi chưa duyệt | Researcher, Writer, QA-Builder, Checker, Bạn | [lead.md](prompts/lead.md) |
| **Researcher** | Tìm từ vựng, ví dụ tự nhiên, ngữ pháp & lỗi hay mắc | Chủ đề + trình độ từ Lead | Ghi chú từ vựng/ngữ pháp có cấu trúc | Sửa code `src/`, tạo quiz, bịa nguồn | Writer (qua điểm join) | [researcher.md](prompts/researcher.md) |
| **Writer** | Viết bài học + quiz khớp schema `hangul-studio` | Ghi chú Researcher + yêu cầu/lỗi từ Lead | File bài học + quiz | Deploy, sửa config build, bỏ qua lỗi Checker | QA-Builder | [writer.md](prompts/writer.md) |
| **QA-Builder** | Tích hợp vào repo, chạy `npm run build` & `npm test` | File bài học từ Writer | Báo cáo PASS/FAIL + danh sách file/lỗi | Sửa nội dung sư phạm, xóa/skip test | Checker | [qa-builder.md](prompts/qa-builder.md) |
| **Checker** | Chấm điểm theo checklist "done well" | Bài học + báo cáo build/test | PASS hoặc FAIL + lỗi chính xác cần sửa | Tự sửa file, hạ tiêu chuẩn, nói thẳng với bạn | Lead | [checker.md](prompts/checker.md) |

---

## 3. Đồ thị (Graph)

### Mermaid Flowchart
Paste this code at mermaid.live to see the picture

```mermaid
flowchart TD
    You -->|topic| Lead
    Memory[(Memory)] -->|rules| Lead
    Lead -->|vocab brief| Researcher
    Lead -->|lesson outline| Writer
    Researcher -->|vocab notes| Join((Join))
    Writer -->|draft outline| Join
    Join -->|full context| WriterFinal
    WriterFinal -->|lesson and quiz| QABuilder
    QABuilder -->|build test| RepoTools[(Build and Test)]
    RepoTools -->|results| QABuilder
    QABuilder -->|verified files| Checker
    Checker -->|PASS| Lead
    Checker -->|FAIL round lt 2| FixRoute{Fix Route}
    FixRoute -->|content fix| Researcher
    FixRoute -->|lesson fix| WriterFinal
    FixRoute -->|code fix| QABuilder
    Checker -->|FAIL round 2| Lead
    Lead -->|ready to approve| Approve([Your Approval])
    Approve -->|yes| Deploy[(Git and Netlify)]
    Lead -->|metrics| RunLog[(Run Log)]
```

### Plain Arrow Version
- You -> `topic` -> Lead
- Memory -> `rules` -> Lead
- Lead -> `vocab brief` -> Researcher *(song song)*
- Lead -> `lesson outline` -> Writer *(song song)*
- Researcher -> `vocab notes` -> Join
- Writer -> `draft outline` -> Join
- Join -> `full context` -> WriterFinal
- WriterFinal -> `lesson and quiz` -> QABuilder
- QABuilder <-> `build and test` <-> RepoTools (`npm run build`, `npm test`)
- QABuilder -> `verified files` -> Checker
- Checker -> `PASS` -> Lead -> `ready to approve` -> Your Approval -> `yes` -> Git & Netlify
- Checker -> `FAIL (round < 2)` -> Fix Route -> Researcher / WriterFinal / QABuilder (tối đa 2 vòng)
- Checker -> `FAIL (round == 2)` -> Lead -> `what is still wrong` -> Your Approval
- Lead -> `metrics` -> Run Log (`ai-team/logs/runs.jsonl`)

---

## 4. Vòng lặp (Loops)

1. **Vòng lặp chất lượng (Quality Loop):**
   - Mỗi lần Checker trả về `FAIL`, chỉ rõ agent nào sai + tiêu chí trượt + cách sửa chính xác.
   - Lead gửi lại đúng agent đó. **Tối đa 2 vòng sửa.**
   - Sau vòng 2 vẫn trượt: Lead dừng lặp và gửi cho bạn xem phần đã đạt + đúng chỗ còn lỗi.

2. **Vòng lặp cải tiến hàng tuần (Improvement Loop):**
   - Mỗi tuần, Lead đọc `ai-team/logs/runs.jsonl` và tính 1 chỉ số duy nhất: **First-pass approval rate** (mục tiêu ≥ 80%).
   - Lead tìm agent yếu nhất (bị trả về nhiều nhất) và đề xuất **ĐÚNG 1 thay đổi prompt**.
   - **Không có gì thay đổi cho đến khi bạn trả lời "yes".**

3. **Trí nhớ đội (Team Memory):**
   - Lead luôn đọc [MEMORY.md](MEMORY.md) trước mỗi lần chạy và cập nhật ngắn gọn sau khi xong việc.
