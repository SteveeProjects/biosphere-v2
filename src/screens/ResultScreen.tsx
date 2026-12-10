import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import type { Variants } from "motion/react";
import {
  ArrowRight,
  Check,
  Compass,
  Droplets,
  Eye,
  Flower2,
  Minus,
  Mountain,
  RotateCcw,
  Snowflake,
  Sun,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { AnswerReview } from "@/components/AnswerReview";
import { Aurora, Motes } from "@/components/Ambient";
import { Backdrop } from "@/components/Backdrop";
import { Confetti } from "@/components/Confetti";
import { Modal } from "@/components/Modal";
import { getStepStatus } from "@/components/QuizProgress";
import { useSettingsContext } from "@/context/SettingsContext";
import { images } from "@/data/images";
import { questions, TOTAL_QUESTIONS } from "@/data/questions";
import type { AnswerRecord } from "@/types";

interface ResultScreenProps {
  answers: (AnswerRecord | null)[];
  score: number;
  onRetry: () => void;
  onReveal: () => void;
}

const NATURE_ICONS: LucideIcon[] = [Droplets, Snowflake, Sun, Flower2, Mountain];

function messageFor(score: number) {
  if (score >= 5) return "Khả năng quan sát và suy luận rất tốt!";
  if (score >= 3) return "Bạn đã khám phá được nhiều điều thú vị!";
  return "Những điều chưa giải đáp sẽ được khám phá trong bài học hôm nay!";
}

const R = 88;
const CIRCUMFERENCE = 2 * Math.PI * R;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.5 } },
};
const rowVariants: Variants = {
  hidden: { opacity: 0, x: 18 },
  show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: [0.22, 0.8, 0.28, 1] } },
};

export function ResultScreen({ answers, score, onRetry, onReveal }: ResultScreenProps) {
  const { settings, sfx } = useSettingsContext();
  const reduced = useReducedMotion() || !settings.motion;
  const [display, setDisplay] = useState(reduced ? score : 0);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    sfx(score >= 3 ? "applause" : "complete");
    if (score >= 3) setBurst((b) => b + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hiệu ứng đếm điểm
  useEffect(() => {
    if (reduced) {
      setDisplay(score);
      return;
    }
    const controls = animate(0, score, {
      duration: 1.1,
      delay: 0.3,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [score, reduced]);

  return (
    <section className="relative flex min-h-dvh flex-col overflow-hidden">
      <Backdrop src={images.mountain} position="50% 60%" dim={0.82} />
      <Aurora accent={score >= 3 ? "#BCE8A5" : "#E8C987"} />
      <Motes count={14} />
      <Confetti burst={burst} pieces={58} />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 content-center gap-8 px-5 pb-8 pt-20 sm:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-14 lg:pt-8">
        {/* Vòng tròn kết quả */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <p className="eyebrow mb-4">Kết quả hành trình</p>
          <div className="relative h-56 w-56 sm:h-64 sm:w-64" role="img" aria-label={`Đã trả lời đúng ${score} trên ${TOTAL_QUESTIONS} câu`}>
            {!reduced && score >= 3 && (
              <motion.div
                className="pointer-events-none absolute -inset-2 rounded-full"
                style={{ background: "radial-gradient(circle, rgba(188,232,165,0.22), transparent 68%)" }}
                animate={{ opacity: [0.5, 1, 0.5], scale: [0.96, 1.04, 0.96] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                aria-hidden
              />
            )}
            <svg viewBox="0 0 200 200" className="relative h-full w-full -rotate-90" aria-hidden>
              <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(244,247,242,0.14)" strokeWidth="10" />
              <motion.circle
                cx="100"
                cy="100"
                r={R}
                fill="none"
                stroke="#BCE8A5"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                initial={{ strokeDashoffset: CIRCUMFERENCE }}
                animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - score / TOTAL_QUESTIONS) }}
                transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 0.8, 0.28, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-7xl font-extrabold leading-none tabular-nums sm:text-8xl" aria-hidden>
                {display}
                <span className="text-3xl font-semibold text-mist sm:text-4xl">/{TOTAL_QUESTIONS}</span>
              </span>
              <span className="mt-2 text-sm font-semibold uppercase tracking-widest text-mist">câu đúng</span>
            </div>
          </div>
          <motion.p
            className="mt-6 max-w-md text-[clamp(1.3rem,2.4vw,2rem)] font-bold leading-snug text-balance"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.9 }}
          >
            {messageFor(score)}
          </motion.p>
        </div>

        {/* Trạng thái từng câu và hành động */}
        <div>
          <motion.ul variants={listVariants} initial="hidden" animate="show" className="divide-y divide-line border-y border-line">
            {questions.map((q, i) => {
              const status = getStepStatus(answers, -1, i);
              const Icon = NATURE_ICONS[i];
              return (
                <motion.li key={q.id} variants={rowVariants} className="flex items-center gap-4 py-3">
                  <span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full"
                    style={{ backgroundColor: `${q.accent}22`, color: q.accent }}
                    aria-hidden
                  >
                    <Icon size={22} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-tight">
                      Câu {q.order} · {q.skill}
                    </p>
                    <p className="text-sm text-mist sm:text-base">{q.scene}</p>
                  </div>
                  <span
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${
                      status === "correct"
                        ? "bg-leaf/15 text-leaf"
                        : status === "incorrect"
                          ? "bg-sand/15 text-sand"
                          : "bg-white/5 text-mist"
                    }`}
                  >
                    {status === "correct" && <Check size={16} strokeWidth={3} aria-hidden />}
                    {status === "incorrect" && <Compass size={16} aria-hidden />}
                    {status === "locked" && <Minus size={16} aria-hidden />}
                    {status === "correct" ? "Đúng" : status === "incorrect" ? "Khám phá thêm" : "Chưa làm"}
                  </span>
                </motion.li>
              );
            })}
          </motion.ul>

          <motion.div
            className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 1.1 }}
          >
            <button type="button" className="btn btn-primary sm:!text-lg" onClick={onReveal}>
              Khám phá chủ đề hôm nay
              <ArrowRight size={20} aria-hidden />
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setReviewOpen(true)}>
              <Eye size={18} aria-hidden />
              Xem lại đáp án
            </button>
            <button type="button" className="btn btn-ghost" onClick={onRetry}>
              <RotateCcw size={18} aria-hidden />
              Làm lại thử thách
            </button>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {reviewOpen && (
          <Modal title="Xem lại đáp án" eyebrow="Hành trình của em" onClose={() => setReviewOpen(false)} wide>
            <AnswerReview answers={answers} mode="student" />
          </Modal>
        )}
      </AnimatePresence>
    </section>
  );
}
