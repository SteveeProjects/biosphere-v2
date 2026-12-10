export type ScreenId = "WELCOME" | "VIDEO" | "QUIZ" | "RESULT" | "LESSON_REVEAL";

export const SCREEN_ORDER: ScreenId[] = ["WELCOME", "VIDEO", "QUIZ", "RESULT", "LESSON_REVEAL"];

export const SCREEN_LABELS: Record<ScreenId, string> = {
  WELCOME: "Chào mừng",
  VIDEO: "Video khám phá",
  QUIZ: "Thử thách",
  RESULT: "Kết quả",
  LESSON_REVEAL: "Công bố bài học",
};

export type OptionKey = "A" | "B" | "C" | "D";

export const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D"];

export interface AnswerOption {
  key: OptionKey;
  text: string;
}

export interface QuestionImage {
  src: string;
  alt: string;
  /** CSS object-position để canh khung ảnh */
  position?: string;
}

export interface Question {
  id: string;
  /** Số thứ tự hiển thị (1–5) */
  order: number;
  /** Nhãn năng lực tư duy */
  skill: string;
  /** Tên phân cảnh trong video (chỉ dùng để gợi nhắc) */
  scene: string;
  prompt: string;
  options: AnswerOption[];
  correct: OptionKey;
  /** Phản hồi ngắn gọn sau khi xác nhận */
  feedback: string;
  image: QuestionImage;
  /** Màu nhấn theo môi trường của câu hỏi */
  accent: string;
}

/** Trạng thái một câu: đã trả lời hay chưa. Đã trả lời thì bị khóa. */
export interface AnswerRecord {
  selected: OptionKey;
  correct: boolean;
}

export type StepStatus = "locked" | "active" | "correct" | "incorrect";

export interface ProgressState {
  screen: ScreenId;
  /** Chỉ số câu hỏi hiện tại (0–4) */
  index: number;
  answers: (AnswerRecord | null)[];
  videoDone: boolean;
}

export interface Settings {
  sound: boolean;
  motion: boolean;
  presentation: boolean;
}

export interface VideoScene {
  title: string;
  /** Giây bắt đầu (ước lượng, dùng để đánh dấu phân cảnh khi có dữ liệu thời gian) */
  start: number;
}

export interface Credits {
  school: string;
  subject: string;
  grade: string;
  lesson: string;
  teacher: string;
  groupName: string;
  members: string[];
  imageSources: string[];
  videoSource: string;
}

export interface LessonConfig {
  videoUrl: string;
  videoDuration: number;
  videoTitle: string;
  videoPoster: string;
  videoScenes: VideoScene[];
  lessonNumber: number;
  lessonTitle: string;
  subject: string;
  credits: Credits;
}
