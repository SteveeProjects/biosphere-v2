import { motion } from "motion/react";
import { CircleCheck, Lightbulb } from "lucide-react";
import { useEffect, useRef } from "react";
import type { OptionKey } from "@/types";

interface AnswerFeedbackProps {
  correct: boolean;
  correctKey: OptionKey;
  message: string;
}

/** Phản hồi ngắn gọn, nhẹ nhàng sau khi xác nhận đáp án. */
export function AnswerFeedback({ correct, correctKey, message }: AnswerFeedbackProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Trên màn hình nhỏ, cuộn nhẹ để phản hồi không bị thanh nút che.
  useEffect(() => {
    const t = window.setTimeout(() => ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 380);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <motion.div
      ref={ref}
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 14, scale: 0.97, height: 0 }}
      animate={{ opacity: 1, y: 0, scale: 1, height: "auto" }}
      exit={{ opacity: 0, y: -8, scale: 0.98, height: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 0.8, 0.28, 1] }}
      className="scroll-mb-24 overflow-hidden"
    >
      <div
        className={`flex gap-3 rounded-2xl border-l-4 px-4 py-3 sm:px-5 ${
          correct ? "border-leaf bg-leaf/12" : "border-sand bg-sand/12"
        }`}
        style={{
          boxShadow: correct
            ? "0 0 0 1px rgba(188,232,165,0.14), 0 12px 40px rgba(188,232,165,0.08)"
            : "0 0 0 1px rgba(232,201,135,0.12)",
        }}
      >
        <motion.span
          className={`mt-0.5 shrink-0 ${correct ? "text-leaf" : "text-sand"}`}
          initial={{ scale: 0, rotate: correct ? -28 : 22, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 430, damping: 17, delay: 0.06 }}
          aria-hidden
        >
          {correct ? <CircleCheck size={24} /> : <Lightbulb size={24} />}
        </motion.span>
        <div>
          <p className={`font-bold ${correct ? "text-leaf" : "text-sand"}`}>
            {correct ? "Chính xác!" : `Cùng xem lại nhé — đáp án đúng là ${correctKey}.`}
          </p>
          <p className="mt-0.5 text-ivory/90 sm:text-lg sm:leading-snug">{message}</p>
        </div>
      </div>
    </motion.div>
  );
}
