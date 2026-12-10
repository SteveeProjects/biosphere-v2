import { motion } from "motion/react";
import { Check, Compass, Lock } from "lucide-react";
import { questions } from "@/data/questions";
import type { AnswerRecord, StepStatus } from "@/types";

interface QuizProgressProps {
  answers: (AnswerRecord | null)[];
  /** Chỉ số câu đang thực hiện */
  current: number;
}

const STATUS_TEXT: Record<StepStatus, string> = {
  locked: "chưa mở khóa",
  active: "đang thực hiện",
  correct: "đã trả lời đúng",
  incorrect: "đã hoàn thành, chưa chính xác",
};

export function getStepStatus(answers: (AnswerRecord | null)[], current: number, i: number): StepStatus {
  const a = answers[i];
  if (a) return a.correct ? "correct" : "incorrect";
  return i === current ? "active" : "locked";
}

const STYLES: Record<StepStatus, string> = {
  locked: "border-mist/40 bg-forest/60 text-mist",
  active: "border-leaf bg-leaf/15 text-ivory ring-4 ring-leaf/25",
  correct: "border-leaf bg-leaf text-forest",
  incorrect: "border-sand bg-sand text-forest",
};

/** Thanh tiến trình gồm 5 điểm mở khóa. */
export function QuizProgress({ answers, current }: QuizProgressProps) {
  return (
    <ol className="flex w-full items-start" aria-label="Tiến trình thử thách">
      {questions.map((q, i) => {
        const status = getStepStatus(answers, current, i);
        const done = status === "correct" || status === "incorrect";
        return (
          <li
            key={q.id}
            className={`flex items-start ${i < questions.length - 1 ? "flex-1" : ""}`}
            aria-current={status === "active" ? "step" : undefined}
          >
            <div className="flex w-11 flex-col items-center sm:w-14">
              <div className="relative">
                {status === "active" && (
                  <motion.span
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-leaf/70"
                    animate={{ scale: [1, 1.4], opacity: [0.7, 0] }}
                    transition={{ duration: 1.7, repeat: Infinity, ease: "easeOut" }}
                    aria-hidden
                  />
                )}
                <motion.span
                  key={status}
                  initial={{ scale: 0.8, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.35, ease: [0.22, 0.8, 0.28, 1] }}
                  className={`grid h-10 w-10 place-items-center rounded-full border-2 text-base font-bold sm:h-11 sm:w-11 ${STYLES[status]}`}
                >
                  {status === "locked" && <Lock size={16} aria-hidden />}
                  {status === "active" && <span aria-hidden>{q.order}</span>}
                  {status === "correct" && <Check size={20} strokeWidth={3} aria-hidden />}
                  {status === "incorrect" && <Compass size={20} aria-hidden />}
                  <span className="sr-only">
                    Câu {q.order}: {STATUS_TEXT[status]}
                  </span>
                </motion.span>
              </div>
              <span
                className={`mt-1 hidden w-24 text-center text-xs leading-tight sm:block ${
                  status === "locked" ? "text-mist/80" : "text-ivory"
                }`}
              >
                {q.skill}
              </span>
            </div>
            {i < questions.length - 1 && (
              <span className="mx-1 mt-5 h-0.5 flex-1 overflow-hidden rounded-full bg-mist/25 sm:mt-[1.3rem]" aria-hidden>
                <motion.span
                  className="block h-full bg-leaf"
                  initial={false}
                  animate={{ width: done ? "100%" : "0%" }}
                  transition={{ duration: 0.5, ease: [0.22, 0.8, 0.28, 1] }}
                />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
