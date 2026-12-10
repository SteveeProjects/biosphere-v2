import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { useSettingsContext } from "@/context/SettingsContext";

const COLORS = ["#BCE8A5", "#E8C987", "#5FD0C0", "#F4F7F2", "#8FC57A"];

interface ConfettiProps {
  /** Tăng giá trị này để bắn một đợt pháo giấy mới */
  burst: number;
  /** Màu nhấn theo môi trường của câu hỏi */
  accent?: string;
  pieces?: number;
}

/**
 * Pháo giấy thuần DOM — bắn từ tâm màn hình rồi rơi xuống.
 * Tự tắt sau ~3 giây và tôn trọng cài đặt "Hiệu ứng chuyển động".
 */
export function Confetti({ burst, accent, pieces = 56 }: ConfettiProps) {
  const { settings } = useSettingsContext();
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!burst) return;
    setActive(burst);
    const timer = window.setTimeout(() => setActive(0), 3200);
    return () => window.clearTimeout(timer);
  }, [burst]);

  const bits = useMemo(() => {
    if (!active) return [];
    const colors = accent ? [...COLORS, accent] : COLORS;
    return Array.from({ length: pieces }, (_, i) => {
      const angle = (Math.PI * 2 * i) / pieces + Math.random() * 0.55;
      const speed = 150 + Math.random() * 340;
      return {
        id: `${active}-${i}`,
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed - 90,
        fall: 280 + Math.random() * 340,
        rotate: (Math.random() - 0.5) * 1100,
        size: 7 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.12,
        duration: 1.55 + Math.random() * 0.8,
        round: Math.random() > 0.68,
      };
    });
  }, [active, accent, pieces]);

  if (!active || !settings.motion || reduced) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden>
      <div className="absolute left-1/2 top-[42%]">
        {bits.map((b) => (
          <motion.span
            key={b.id}
            className="absolute block will-change-transform"
            style={{
              width: b.size,
              height: b.size * (b.round ? 1 : 0.5),
              backgroundColor: b.color,
              borderRadius: b.round ? 999 : 2,
              boxShadow: `0 0 6px ${b.color}55`,
            }}
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 0.95, rotate: 0 }}
            animate={{
              x: [0, b.x, b.x * 1.12],
              y: [0, b.y, b.y + b.fall],
              scale: [0.5, 1, 0.85],
              opacity: [1, 1, 0],
              rotate: [0, b.rotate * 0.55, b.rotate],
            }}
            transition={{
              duration: b.duration,
              delay: b.delay,
              times: [0, 0.45, 1],
              ease: [0.18, 0.7, 0.3, 1],
            }}
          />
        ))}
      </div>
    </div>
  );
}
