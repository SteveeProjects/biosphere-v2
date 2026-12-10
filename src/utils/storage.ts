import { TOTAL_QUESTIONS } from "@/data/questions";
import { OPTION_KEYS, SCREEN_ORDER } from "@/types";
import type { AnswerRecord, ProgressState, Settings } from "@/types";

const PROGRESS_KEY = "geo10-b15-khoidong:progress:v1";
// v2: bật âm thanh mặc định cho bản có hiệu ứng vỗ tay / âm báo trả lời.
const SETTINGS_KEY = "geo10-b15-khoidong:settings:v2";

export const initialProgress: ProgressState = {
  screen: "WELCOME",
  index: 0,
  answers: Array.from({ length: TOTAL_QUESTIONS }, () => null),
  videoDone: false,
};

export const defaultSettings: Settings = {
  sound: true, // bật sẵn để phần thưởng/phản hồi nghe được ngay; có nút tắt ở góc trên
  motion: true,
  presentation: false,
};

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* bộ nhớ đầy hoặc bị chặn — bỏ qua */
  }
}

function safeRemove(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* bỏ qua */
  }
}

function isAnswer(value: unknown): value is AnswerRecord {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return OPTION_KEYS.includes(v.selected as never) && typeof v.correct === "boolean";
}

/** Đọc và kiểm tra dữ liệu tiến trình; dữ liệu hỏng sẽ bị bỏ qua. */
export function loadProgress(): ProgressState | null {
  const raw = safeGet(PROGRESS_KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<ProgressState>;
    if (!data || !SCREEN_ORDER.includes(data.screen as never)) return null;
    if (!Array.isArray(data.answers) || data.answers.length !== TOTAL_QUESTIONS) return null;
    const answers = data.answers.map((a) => (isAnswer(a) ? a : null));
    const index = Math.min(Math.max(Number(data.index) || 0, 0), TOTAL_QUESTIONS - 1);
    return { screen: data.screen as ProgressState["screen"], index, answers, videoDone: !!data.videoDone };
  } catch {
    return null;
  }
}

export function saveProgress(state: ProgressState) {
  safeSet(PROGRESS_KEY, JSON.stringify(state));
}

export function clearProgress() {
  safeRemove(PROGRESS_KEY);
}

export function loadSettings(): Settings {
  const raw = safeGet(SETTINGS_KEY);
  if (!raw) return defaultSettings;
  try {
    const data = JSON.parse(raw) as Partial<Settings>;
    return {
      sound: data.sound !== false,
      motion: data.motion !== false,
      presentation: false, // chế độ trình chiếu luôn bắt đầu ở trạng thái tắt
    };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: Settings) {
  safeSet(SETTINGS_KEY, JSON.stringify({ sound: settings.sound, motion: settings.motion }));
}

export function clearSettings() {
  safeRemove(SETTINGS_KEY);
}
