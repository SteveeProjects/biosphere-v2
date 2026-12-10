import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { Check, Film, X } from "lucide-react";
import type { AnswerRecord, OptionKey, Question } from "@/types";

interface QuestionCardProps {
  question: Question;
  /** Lựa chọn tạm thời (chưa xác nhận) */
  selected: OptionKey | null;
  /** Kết quả đã xác nhận; có giá trị thì các lựa chọn bị khóa */
  record: AnswerRecord | null;
  onSelect: (key: OptionKey) => void;
}

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.16 } },
};
const row: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 0.8, 0.28, 1] } },
};

export function QuestionCard({ question, selected, record, onSelect }: QuestionCardProps) {
  const locked = !!record;

  return (
    <motion.div
      className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-4 lg:gap-8"
      animate={
        record
          ? record.correct
            ? { scale: [1, 1.012, 1], x: 0 }
            : { x: [0, -9, 8, -6, 4, 0], scale: 1 }
          : { x: 0, scale: 1 }
      }
      transition={{ duration: record?.correct ? 0.55 : 0.45, ease: "easeInOut" }}
    >
      {/* Hình minh họa */}
      <figure className="relative h-36 overflow-hidden rounded-2xl border border-line sm:h-64 lg:h-auto lg:min-h-[14rem]">
        <img
          src={question.image.src}
          alt={question.image.alt}
          className="kenburns-soft absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: question.image.position }}
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest/85 via-transparent to-transparent" />
        <figcaption className="absolute bottom-0 left-0 right-0 flex items-center gap-2 px-4 py-3 text-sm text-ivory sm:text-base">
          <Film size={16} aria-hidden style={{ color: question.accent }} />
          <span>Phân cảnh: {question.scene}</span>
        </figcaption>
      </figure>

      {/* Câu hỏi và đáp án */}
      <div className="flex min-w-0 flex-col">
        <div className="flex items-center gap-3">
          <span
            className="text-[clamp(2.5rem,5vw,4rem)] font-extrabold leading-none tabular-nums"
            style={{ color: question.accent }}
            aria-hidden
          >
            {String(question.order).padStart(2, "0")}
          </span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-mist">Câu {question.order} / 5</p>
            <span
              className="mt-1 inline-block rounded-full border px-3 py-0.5 text-sm font-semibold"
              style={{ borderColor: question.accent, color: question.accent }}
            >
              {question.skill}
            </span>
          </div>
        </div>

        <h2
          id="question-prompt"
          tabIndex={-1}
          className="mt-2 text-[clamp(1.2rem,2vw,1.85rem)] font-bold leading-snug text-balance outline-none sm:mt-3"
        >
          {question.prompt}
        </h2>

        <motion.div
          className="mt-3 flex flex-col gap-2.5 sm:mt-4"
          role="radiogroup"
          aria-labelledby="question-prompt"
          variants={list}
          initial="hidden"
          animate="show"
        >
          {question.options.map((o) => {
            const isSelected = selected === o.key;
            const isCorrect = locked && o.key === question.correct;
            const isWrongChoice = locked && record?.selected === o.key && !isCorrect;
            const faded = locked && !isCorrect && !isWrongChoice;

            let style = "border-line bg-forest-2/80 hover:border-leaf/60 hover:bg-forest-3/80";
            let badge = "border-mist/50 text-ivory";
            if (isSelected && !locked) {
              style = "border-leaf bg-leaf/12";
              badge = "border-leaf bg-leaf text-forest";
            }
            if (isCorrect) {
              style = "border-leaf bg-leaf/18";
              badge = "border-leaf bg-leaf text-forest";
            }
            if (isWrongChoice) {
              style = "border-sand border-dashed bg-sand/12";
              badge = "border-sand bg-sand text-forest";
            }

            return (
              <motion.button
                key={o.key}
                type="button"
                role="radio"
                data-quiz-option
                aria-checked={locked ? record?.selected === o.key : isSelected}
                aria-disabled={locked}
                variants={row}
                whileHover={locked ? undefined : { x: 5 }}
                whileTap={locked ? undefined : { scale: 0.985 }}
                onClick={() => !locked && onSelect(o.key)}
                className={`relative flex min-h-[3rem] w-full items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left transition-colors sm:min-h-[3.25rem] sm:gap-4 sm:px-4 ${style} ${
                  faded ? "opacity-60" : ""
                } ${locked ? "cursor-default" : ""}`}
              >
                <motion.span
                  className="pointer-events-none absolute inset-0 rounded-2xl"
                  style={{
                    boxShadow: `0 0 0 1px ${question.accent}66, 0 0 28px ${question.accent}22`,
                  }}
                  initial={false}
                  animate={{ opacity: isSelected && !locked ? 1 : 0 }}
                  transition={{ duration: 0.2 }}
                  aria-hidden
                />
                <motion.span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 text-base font-extrabold transition-colors sm:h-10 sm:w-10 ${badge}`}
                  animate={
                    isCorrect
                      ? { scale: [1, 1.14, 1] }
                      : isWrongChoice
                        ? { x: [0, -3, 3, -2, 2, 0] }
                        : { scale: isSelected && !locked ? 1.06 : 1 }
                  }
                  transition={{ duration: 0.42, ease: "easeInOut" }}
                  aria-hidden
                >
                  {o.key}
                </motion.span>
                <span className="flex-1 text-[clamp(1rem,1.35vw,1.3rem)] leading-snug">
                  <span className="sr-only">Đáp án {o.key}. </span>
                  {o.text}
                </span>
                {isCorrect && (
                  <motion.span
                    className="flex shrink-0 items-center gap-1 text-sm font-bold text-leaf"
                    initial={{ opacity: 0, scale: 0.5, rotate: -18 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18 }}
                  >
                    <Check size={20} strokeWidth={3} aria-hidden />
                    <span className="hidden sm:inline">Đáp án đúng</span>
                    <span className="sr-only sm:hidden">Đáp án đúng</span>
                  </motion.span>
                )}
                {isWrongChoice && (
                  <motion.span
                    className="flex shrink-0 items-center gap-1 text-sm font-bold text-sand"
                    initial={{ opacity: 0, scale: 0.5, rotate: 18 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18 }}
                  >
                    <X size={20} strokeWidth={3} aria-hidden />
                    <span className="hidden sm:inline">Em đã chọn</span>
                    <span className="sr-only sm:hidden">Em đã chọn</span>
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    </motion.div>
  );
}
