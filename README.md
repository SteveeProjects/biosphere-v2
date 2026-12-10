# Sự sống quanh ta — Học liệu khởi động Địa lí 10 (Bài 15: Sinh quyển)

Website học liệu tương tác (React + Vite + TypeScript + Tailwind CSS v4 + Motion + Lucide) dùng cho phần **Khởi động** trước khi vào bài mới.
Luồng: `WELCOME → VIDEO → QUIZ → RESULT → LESSON_REVEAL`.

## Chạy dự án

```bash
npm install
npm run dev       # chạy local (http://localhost:5173)
npm run build     # build production → dist/index.html
npm run preview   # xem thử bản build
```

## Thêm video YouTube (đã gắn sẵn)

Video khởi động đã được cấu hình trong **`src/config/lesson.ts`**:

```ts
videoUrl: "https://youtu.be/J2G63szYEfA?feature=shared",
```

Hỗ trợ: `youtube.com/watch?v=…`, `youtu.be/…`, `youtube.com/embed/…`, `youtube.com/shorts/…`.
Khi video kết thúc, hệ thống hiện đếm ngược **5 giây** rồi tự chuyển sang phần câu hỏi; vẫn có nút
“Vào thử thách ngay” để chuyển tay. Nếu YouTube chặn nhúng hoặc mất mạng, trình phát hiện nút
“Mở trên YouTube” và “Vào thử thách”.

## Âm thanh & chuyển động

- **Âm thanh** (bật sẵn, có nút loa ở góc trên): tiếng vỗ tay + hợp âm chúc mừng khi chọn đúng,
  kèn “tèn tèn ten” trầm khi chọn sai, tiếng bấm nhẹ khi chọn đáp án, tiếng tick khi đếm ngược.
  Toàn bộ được tổng hợp bằng Web Audio API — không cần tệp âm thanh, chạy được trong bản build một tệp.
- **Chuyển động**: pháo giấy khi trả lời đúng / đạt kết quả tốt / công bố bài học, rung nhẹ khi sai,
  quầng sáng nền, bụi sáng bay, nút bấm có phản hồi. Tắt bằng mục “Hiệu ứng chuyển động” trong Cài đặt.

## Nội dung câu hỏi

`src/data/questions.ts` — 5 câu, đáp án đúng lần lượt **B, C, A, D, B**.

## Cấu trúc

```
src/
  components/   YouTubePlayer, QuestionCard, QuizProgress, AnswerFeedback, Confetti, Ambient,
                TeacherControls, SettingsPanel, CreditsModal, AnswerKeyModal, AnswerReview, Modal, Backdrop
  screens/      WelcomeScreen, VideoScreen, QuizScreen, ResultScreen, LessonReveal
  config/       lesson.ts          ← cấu hình tập trung
  data/         questions.ts, images.ts
  hooks/        useProgress (reducer + localStorage), useSettings
  utils/        youtube.ts (parse URL + tải IFrame API), sound.ts (Web Audio), storage.ts, format.ts
  styles/       global.css (design tokens, font, motion)
  assets/images ảnh WebP đã tối ưu (gồm ảnh thu nhỏ video)
public/assets/  og-cover.jpg (ảnh chia sẻ mạng xã hội)
```

Ảnh được import từ `src/assets` để Vite nhúng sẵn vào bản build (`dist/index.html` chạy độc lập, không lỗi đường dẫn khi đặt trong thư mục con).
Ảnh lấy từ Pexels (giấy phép Pexels, được dùng miễn phí) — xem mục "Nguồn hình ảnh" trong modal thông tin.

## Phím tắt & chế độ giáo viên

- `A–D` hoặc `1–4`: chọn đáp án · `Enter`: xác nhận / tiếp tục · `Esc`: đóng hộp thoại / thoát toàn màn hình.
- Góc phải trên: bật/tắt nhanh âm thanh, thông tin thực hiện, chế độ trình chiếu (toàn màn hình + chữ lớn),
  menu công cụ giáo viên (âm thanh, hiệu ứng, bỏ qua video, bảng đáp án, chuyển nhanh màn hình, khởi động lại, xóa tiến trình).
- Âm thanh giao diện mặc định **bật**; website không phát nhạc nền.

## Triển khai

**Vercel:** import repo → Framework *Vite* → Build `npm run build` → Output `dist`.

**GitHub Pages:** `npm run build`, rồi đẩy nội dung `dist/` lên nhánh `gh-pages` (hoặc dùng GitHub Actions với `actions/deploy-pages`).
Bản build là một tệp `index.html` tự chứa nên chạy được ở cả thư mục con (`/ten-repo/`).
Để ảnh xem trước (Open Graph) hiển thị khi chia sẻ link, đổi `og:image` trong `index.html` thành URL tuyệt đối của `og-cover.jpg`.
