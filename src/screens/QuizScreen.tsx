import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Flag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Aurora, Motes } from "@/components/Ambient";
import { AnswerFeedback } from "@/components/AnswerFeedback";
import { Confetti } from "@/components/Confetti";
import { QuestionCard } from "@/components/QuestionCard";
import { QuizProgress } from "@/components/QuizProgress";
import { useSettingsContext } from "@/context/SettingsContext";
import { questions, TOTAL_QUESTIONS } from "@/data/questions";
import { OPTION_KEYS } from "@/types";
import type { AnswerRecord, OptionKey } from "@/types";

interface QuizScreenProps {
  index: number;
  answers: (AnswerRecord | null)[];
  onAnswer: (index: number, selected: OptionKey, correct: boolean) => void;
  onNext: () => void;
}

const KEY_MAP: Record<string, OptionKey> = {
  A: "A",
  B: "B",
  C: "C",
  D: "D",
  "1": "A",
  "2": "B",
  "3": "C",
  "4": "D",
};

export function QuizScreen({ index, answers, onAnswer, onNext }: QuizScreenProps) {
  const { sfx } = useSettingsContext();
  const question = questions[index];
  const record = answers[index];
  const isLast = index === TOTAL_QUESTIONS - 1;
  const [burst, setBurst] = useState(0);

  // Lựa chọn tạm thời gắn với chỉ số câu để tự xóa khi sang câu mới.
  const [selection, setSelection] = useState<{ index: number; key: OptionKey } | null>(null);
  const selected = selection && selection.index === index ? selection.key : null;

  const select = (key: OptionKey) => {
    if (record) return;
    setSelection({ index, key });
    sfx("select");
  };

  const confirm = () => {
    if (record || !selected) return;
    const correct = selected === question.correct;
    onAnswer(index, selected, correct);
    if (correct) {
      sfx("correct");
      setBurst((b) => b + 1);
    } else {
      sfx("wrong");
    }
  };

  const primary = () => (record ? onNext() : confirm());

  // Bàn phím: A–D / 1–4 để chọn, Enter để xác nhận hoặc tiếp tục.
  const handlerRef = useRef({ select, primary });
  handlerRef.current = { select, primary };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;

      const mapped = KEY_MAP[e.key.toUpperCase()];
      if (mapped && OPTION_KEYS.includes(mapped)) {
        e.preventDefault();
        handlerRef.current.select(mapped);
        return;
      }
      if (e.key === "Enter") {
        const interactive = target?.closest("button, a, [role='switch']");
        // Nút thông thường tự xử lý Enter; riêng lựa chọn đáp án thì dùng Enter để xác nhận.
        if (interactive && !interactive.hasAttribute("data-quiz-option")) return;
        e.preventDefault();
        handlerRef.current.primary();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Đưa tiêu điểm tới câu hỏi mới để trình đọc màn hình đọc nội dung.
  useEffect(() => {
    document.getElementById("question-prompt")?.focus({ preventScroll: true });
  }, [index]);

  return (
    <section className="relative flex min-h-dvh flex-col overflow-clip">
      {/* Màu nền đổi nhẹ theo môi trường của từng câu hỏi */}
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{ backgroundColor: question.accent, opacity: 0.09 }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-gradient-to-br from-forest/40 via-forest to-forest" aria-hidden />
      <Aurora accent={question.accent} />
      <Motes count={9} />
      <motion.div
        key={`accent-${question.id}`}
        className="absolute inset-x-0 top-0 z-[2] h-[3px] origin-center"
        style={{ background: `linear-gradient(90deg, transparent, ${question.accent}, transparent)` }}
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 0.9 }}
        transition={{ duration: 0.7, ease: [0.22, 0.8, 0.28, 1] }}
        aria-hidden
      />

      <Confetti burst={burst} accent={question.accent} />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col gap-3 px-4 pb-0 pt-16 sm:px-8 lg:pt-4">
        <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:pr-44">
          <div className="shrink-0">
            <p className="eyebrow">Thử thách mở khóa tư duy</p>
            <h1 className="text-[clamp(1.35rem,2.4vw,2.2rem)] font-extrabold uppercase leading-tight tracking-wide">
              Giải mã những điều bất ngờ
            </h1>
          </div>
          <div className="w-full lg:max-w-xl">
            <QuizProgress answers={answers} current={index} />
          </div>
        </header>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={question.id}
            className="flex min-h-0 flex-1 flex-col gap-3"
            initial={{ opacity: 0, y: 18, scale: 0.988 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.992 }}
            transition={{ duration: 0.34, ease: [0.22, 0.8, 0.28, 1] }}
          >
            <QuestionCard question={question} selected={selected} record={record} onSelect={select} />

            <AnimatePresence initial={false}>
              {record && (
                <AnswerFeedback
                  key="feedback"
                  correct={record.correct}
                  correctKey={question.correct}
                  message={question.feedback}
                />
              )}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>

        {/* Thanh hành động luôn nằm trong tầm nhìn */}
        <div className="sticky bottom-0 -mx-4 mt-auto flex items-center justify-between gap-4 bg-gradient-to-t from-forest via-forest/95 to-transparent px-4 pb-2 pt-2 sm:-mx-8 sm:px-8 sm:pb-3">
          <p className="hidden text-sm text-mist lg:block">
            Phím <kbd className="rounded border border-mist/40 px-1.5">A</kbd>–
            <kbd className="rounded border border-mist/40 px-1.5">D</kbd> hoặc{" "}
            <kbd className="rounded border border-mist/40 px-1.5">1</kbd>–
            <kbd className="rounded border border-mist/40 px-1.5">4</kbd> để chọn ·{" "}
            <kbd className="rounded border border-mist/40 px-1.5">Enter</kbd> để{" "}
            {record ? "tiếp tục" : "xác nhận"}
          </p>
          <button
            type="button"
            className="btn btn-primary w-full sm:ml-auto sm:w-auto sm:min-w-[15rem] sm:!text-lg"
            onClick={primary}
            disabled={!record && !selected}
          >
            {record ? (
              isLast ? (
                <>
                  Xem kết quả hành trình <Flag size={20} aria-hidden />
                </>
              ) : (
                <>
                  Câu tiếp theo <ArrowRight size={20} aria-hidden />
                </>
              )
            ) : (
              <>
                Xác nhận đáp án <Check size={20} aria-hidden />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
