import { motion } from "motion/react";
import {
  ClipboardCheck,
  Eraser,
  FastForward,
  Presentation,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { SCREEN_LABELS, SCREEN_ORDER } from "@/types";
import type { ScreenId, Settings } from "@/types";

interface SettingsPanelProps {
  settings: Settings;
  screen: ScreenId;
  onClose: () => void;
  onToggleSound: () => void;
  onToggleMotion: () => void;
  onTogglePresentation: () => void;
  onSkipVideo: () => void;
  onRestartAll: () => void;
  onShowAnswerKey: () => void;
  onGoto: (screen: ScreenId) => void;
  onClearSaved: () => void;
}

function Switch({
  checked,
  onChange,
  label,
  hint,
  icon,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  hint?: string;
  icon: ReactNode;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/5"
    >
      <span className="text-leaf" aria-hidden>
        {icon}
      </span>
      <span className="flex-1">
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-sm text-mist">{hint}</span>}
      </span>
      <span
        aria-hidden
        className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${
          checked ? "border-leaf bg-leaf" : "border-mist/50 bg-transparent"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full transition-all ${
            checked ? "left-6 bg-forest" : "left-0.5 bg-mist"
          }`}
        />
      </span>
      <span className="sr-only">{checked ? "Đang bật" : "Đang tắt"}</span>
    </button>
  );
}

function ActionRow({
  icon,
  label,
  onClick,
  confirmLabel,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  confirmLabel?: string;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = window.setTimeout(() => setArmed(false), 3000);
    return () => window.clearTimeout(t);
  }, [armed]);

  return (
    <button
      type="button"
      onClick={() => {
        if (confirmLabel && !armed) {
          setArmed(true);
          return;
        }
        setArmed(false);
        onClick();
      }}
      className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left font-semibold transition-colors hover:bg-white/5 ${
        armed ? "bg-sand/15 text-sand" : ""
      }`}
    >
      <span className={armed ? "text-sand" : "text-leaf"} aria-hidden>
        {icon}
      </span>
      {armed ? confirmLabel : label}
    </button>
  );
}

export function SettingsPanel(props: SettingsPanelProps) {
  const { settings, screen, onClose } = props;
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
      }
    };
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (ref.current && !ref.current.contains(target) && !(target as HTMLElement).closest?.("[data-settings-trigger]")) {
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", onKey, true);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-label="Cài đặt và công cụ giáo viên"
      className="fixed right-3 top-16 z-[70] max-h-[calc(100dvh-5rem)] w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl border border-line bg-forest-2/95 p-3 shadow-2xl"
      initial={{ opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
    >
      <div className="mb-1 flex items-center justify-between px-3 pt-1">
        <h2 className="eyebrow">Công cụ giáo viên</h2>
        <button type="button" className="icon-btn !h-10 !w-10" onClick={onClose} aria-label="Đóng cài đặt">
          <X size={18} aria-hidden />
        </button>
      </div>

      <Switch
        checked={settings.sound}
        onChange={props.onToggleSound}
        label="Âm thanh tương tác"
        hint="Vỗ tay khi đúng, âm báo khi chọn sai"
        icon={<Volume2 size={20} />}
      />
      <Switch
        checked={settings.motion}
        onChange={props.onToggleMotion}
        label="Hiệu ứng chuyển động"
        hint="Tắt để giảm chuyển động"
        icon={<Sparkles size={20} />}
      />
      <Switch
        checked={settings.presentation}
        onChange={props.onTogglePresentation}
        label="Chế độ trình chiếu"
        hint="Toàn màn hình, chữ và nút lớn hơn"
        icon={<Presentation size={20} />}
      />

      <div className="my-2 border-t border-line" />

      <p className="px-3 pb-1 pt-1 text-sm font-semibold uppercase tracking-wider text-mist">Chuyển nhanh</p>
      <div className="grid grid-cols-1 gap-1 px-1 pb-1">
        {SCREEN_ORDER.map((id, i) => (
          <button
            key={id}
            type="button"
            aria-current={id === screen ? "page" : undefined}
            onClick={() => props.onGoto(id)}
            className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
              id === screen ? "bg-leaf/15 font-semibold text-leaf" : "hover:bg-white/5"
            }`}
          >
            <span className="grid h-6 w-6 place-items-center rounded-full border border-current text-xs">
              {i + 1}
            </span>
            {SCREEN_LABELS[id]}
          </button>
        ))}
      </div>

      <div className="my-2 border-t border-line" />

      <ActionRow icon={<FastForward size={20} />} label="Bỏ qua video" onClick={props.onSkipVideo} />
      <ActionRow icon={<ClipboardCheck size={20} />} label="Xem bảng đáp án" onClick={props.onShowAnswerKey} />
      <ActionRow
        icon={<RotateCcw size={20} />}
        label="Khởi động lại toàn bộ"
        confirmLabel="Bấm lần nữa để khởi động lại"
        onClick={props.onRestartAll}
      />
      <ActionRow
        icon={<Eraser size={20} />}
        label="Xóa tiến trình đã lưu"
        confirmLabel="Bấm lần nữa để xóa tiến trình"
        onClick={props.onClearSaved}
      />
    </motion.div>
  );
}
