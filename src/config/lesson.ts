import { images } from "@/data/images";
import type { LessonConfig } from "@/types";

/**
 * ============================================================
 *  CẤU HÌNH TẬP TRUNG CỦA HỌC LIỆU
 * ============================================================
 *  ► Video khởi động đã được gắn sẵn bên dưới.
 *  ► Thông tin thực hiện (giáo viên, nhóm, thành viên…): điền vào `credits`.
 * ============================================================
 */
export const lesson: LessonConfig = {
  // Video "Khởi Động Bài 15 Sinh Quyển Sách KNTT" — kênh CuriosWise
  videoUrl: "https://youtu.be/J2G63szYEfA?feature=shared",

  videoDuration: 70,
  videoTitle: "Khởi động Bài 15 · Sinh quyển",
  videoPoster: images.videoPoster,

  /** 5 phân cảnh ước lượng của video 70 giây. Chỉnh `start` nếu bản dựng khác. */
  videoScenes: [
    { title: "Suối nước nóng", start: 0 },
    { title: "Nam Cực", start: 14 },
    { title: "Sa mạc hoàng hôn", start: 28 },
    { title: "Hoa cẩm tú cầu", start: 42 },
    { title: "Núi theo độ cao", start: 56 },
  ],

  lessonNumber: 15,
  lessonTitle: "Sinh quyển",
  subject: "Địa lí 10",

  credits: {
    school: "THPT Nguyễn Trãi",
    subject: "Địa lí",
    grade: "10",
    lesson: "Bài 15 – Sinh quyển",
    // Các trường dưới đây để trống — hãy điền thông tin thực tế:
    teacher: "",
    groupName: "",
    members: [], // ví dụ: ["Nguyễn Văn A", "Trần Thị B"]
    imageSources: [
      "Pexels (giấy phép Pexels) — Piccinng: suối nước nóng",
      "Pexels — Jan Tang: chim cánh cụt",
      "Pexels — patrice schoefolt: cáo tai to",
      "Pexels — King Ho: hoa cẩm tú cầu",
      "Pexels — Виктор Соломоник: núi",
      "Pexels — Zelch Csaba: Trái Đất",
      "YouTube — CuriosWise: ảnh thu nhỏ video Khởi động Bài 15",
    ],
    videoSource: "YouTube · CuriosWise — “Khởi Động Bài 15 Sinh Quyển Sách KNTT”",
  },
};
