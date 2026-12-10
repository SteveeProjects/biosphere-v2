import { useCallback, useEffect, useRef, useState } from "react";
import type { Settings } from "@/types";
import { loadSettings, saveSettings } from "@/utils/storage";

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const fullscreenEntered = useRef(false);

  // Lưu cài đặt (không lưu trạng thái trình chiếu).
  useEffect(() => {
    saveSettings(settings);
  }, [settings.sound, settings.motion]); // eslint-disable-line react-hooks/exhaustive-deps

  // Áp dụng lên <html> để CSS điều khiển cỡ chữ và hiệu ứng chuyển động.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = settings.motion ? "on" : "off";
    root.dataset.presentation = settings.presentation ? "on" : "off";
  }, [settings.motion, settings.presentation]);

  // Nếu người dùng thoát toàn màn hình bằng Esc thì tắt chế độ trình chiếu.
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement && fullscreenEntered.current) {
        fullscreenEntered.current = false;
        setSettings((s) => (s.presentation ? { ...s, presentation: false } : s));
      }
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleSound = useCallback(() => setSettings((s) => ({ ...s, sound: !s.sound })), []);
  const toggleMotion = useCallback(() => setSettings((s) => ({ ...s, motion: !s.motion })), []);

  const setPresentation = useCallback(async (on: boolean) => {
    setSettings((s) => ({ ...s, presentation: on }));
    const el = document.documentElement;
    try {
      if (on && !document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen();
        fullscreenEntered.current = true;
      } else if (!on && document.fullscreenElement && document.exitFullscreen) {
        fullscreenEntered.current = false;
        await document.exitFullscreen();
      }
    } catch {
      /* Trình duyệt không hỗ trợ / từ chối toàn màn hình: vẫn giữ chữ lớn */
    }
  }, []);

  const resetSettings = useCallback(() => {
    setSettings({ sound: false, motion: true, presentation: false });
  }, []);

  return { settings, toggleSound, toggleMotion, setPresentation, resetSettings };
}

export type SettingsApi = ReturnType<typeof useSettings>;
