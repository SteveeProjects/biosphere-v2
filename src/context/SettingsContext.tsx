import { createContext, useContext } from "react";
import type { Settings } from "@/types";
import { playSound } from "@/utils/sound";
import type { SoundName } from "@/utils/sound";

interface SettingsContextValue {
  settings: Settings;
  /** Phát âm thanh giao diện nếu người dùng đã bật */
  sfx: (name: SoundName) => void;
}

export const SettingsContext = createContext<SettingsContextValue>({
  settings: { sound: false, motion: true, presentation: false },
  sfx: () => undefined,
});

export function useSettingsContext() {
  return useContext(SettingsContext);
}

export function makeSfx(enabled: boolean) {
  return (name: SoundName) => {
    if (enabled) playSound(name);
  };
}
