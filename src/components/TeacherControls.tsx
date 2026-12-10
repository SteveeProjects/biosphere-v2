import { Info, Presentation, Settings as SettingsIcon, Volume2, VolumeX } from "lucide-react";

interface TeacherControlsProps {
  settingsOpen: boolean;
  presentation: boolean;
  sound: boolean;
  onToggleSound: () => void;
  onToggleSettings: () => void;
  onTogglePresentation: () => void;
  onOpenCredits: () => void;
}

/** Cụm nút nhỏ gọn ở góc phải trên — luôn có thể truy cập nhưng không chiếm diện tích. */
export function TeacherControls({
  settingsOpen,
  presentation,
  sound,
  onToggleSound,
  onToggleSettings,
  onTogglePresentation,
  onOpenCredits,
}: TeacherControlsProps) {
  return (
    <div className="fixed right-3 top-3 z-[70] flex items-center gap-2" role="toolbar" aria-label="Công cụ giáo viên">
      <button
        type="button"
        className={`icon-btn ${sound ? "!border-leaf/60 !text-leaf" : ""}`}
        onClick={onToggleSound}
        aria-pressed={sound}
        aria-label={sound ? "Tắt âm thanh" : "Bật âm thanh"}
        title={sound ? "Đang bật âm thanh — bấm để tắt" : "Bật âm thanh"}
      >
        {sound ? <Volume2 size={20} aria-hidden /> : <VolumeX size={20} aria-hidden />}
      </button>
      <button
        type="button"
        className="icon-btn"
        onClick={onOpenCredits}
        aria-label="Thông tin thực hiện"
        title="Thông tin thực hiện"
      >
        <Info size={20} aria-hidden />
      </button>
      <button
        type="button"
        className={`icon-btn ${presentation ? "!border-leaf !text-leaf" : ""}`}
        onClick={onTogglePresentation}
        aria-pressed={presentation}
        aria-label={presentation ? "Tắt chế độ trình chiếu" : "Bật chế độ trình chiếu toàn màn hình"}
        title="Chế độ trình chiếu"
      >
        <Presentation size={20} aria-hidden />
      </button>
      <button
        type="button"
        data-settings-trigger
        className={`icon-btn ${settingsOpen ? "!border-leaf !text-leaf" : ""}`}
        onClick={onToggleSettings}
        aria-expanded={settingsOpen}
        aria-label="Cài đặt và công cụ giáo viên"
        title="Cài đặt"
      >
        <SettingsIcon size={20} aria-hidden />
      </button>
    </div>
  );
}
