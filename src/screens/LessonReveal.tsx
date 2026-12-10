import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Variants } from "motion/react";
import { Home, Info, SkipForward } from "lucide-react";
import { useEffect, useState } from "react";
import { Confetti } from "@/components/Confetti";
import { lesson } from "@/config/lesson";
import { useSettingsContext } from "@/context/SettingsContext";
import { images, revealSequence } from "@/data/images";

interface LessonRevealProps {
  onHome: () => void;
  onOpenCredits: () => void;
}

/** 0–4: lần lượt 5 cảnh · 5: Trái Đất + câu dẫn · 6: công bố tiêu đề */
const EARTH_PHASE = revealSequence.length;
const TITLE_PHASE = EARTH_PHASE + 1;

const SCHEDULE: [number, number][] = [
  [450, 1],
  [900, 2],
  [1350, 3],
  [1800, 4],
  [2250, 5],
  [4300, TITLE_PHASE],
];

const EASE = [0.22, 0.8, 0.28, 1] as const;

const lineVariants: Variants = {
  hidden: { y: "115%" },
  show: (delay: number) => ({ y: "0%", transition: { duration: 0.9, delay, ease: EASE } }),
};

function RevealLine({ children, delay, className = "" }: { children: string; delay: number; className?: string }) {
  return (
    <div className="-my-[0.05em] overflow-hidden pb-[0.12em] pt-[0.34em]">
      <motion.span custom={delay} variants={lineVariants} initial="hidden" animate="show" className={`block ${className}`}>
        {children}
      </motion.span>
    </div>
  );
}

export function LessonReveal({ onHome, onOpenCredits }: LessonRevealProps) {
  const { settings, sfx } = useSettingsContext();
  const reduced = useReducedMotion() || !settings.motion;
  const [phase, setPhase] = useState(reduced ? TITLE_PHASE : 0);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    if (reduced) {
      setPhase(TITLE_PHASE);
      return;
    }
    // Dùng Math.max để việc bỏ qua không bị các mốc thời gian cũ ghi đè.
    const timers = SCHEDULE.map(([ms, p]) => window.setTimeout(() => setPhase((cur) => Math.max(cur, p)), ms));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reduced]);

  useEffect(() => {
    if (phase === TITLE_PHASE) {
      sfx("reveal");
      if (!reduced) setBurst((b) => b + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const showSequence = phase < EARTH_PHASE;
  const showEarth = phase >= EARTH_PHASE;
  const showTitle = phase === TITLE_PHASE;
  const sequenceItem = revealSequence[Math.min(phase, EARTH_PHASE - 1)];

  return (
    <section className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-forest">
      {/* Lớp ảnh nền */}
      <AnimatePresence initial={false}>
        {showSequence && (
          <motion.img
            key={`scene-${phase}`}
            src={sequenceItem.src}
            alt={sequenceItem.alt}
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        )}
        {showEarth && (
          <motion.img
            key="earth"
            src={images.earth}
            alt="Trái Đất nhìn từ không gian"
            className="kenburns-soft absolute inset-0 h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.15 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
      <motion.div
        className="absolute inset-0 bg-forest"
        initial={false}
        animate={{ opacity: showTitle ? 0.62 : showEarth ? 0.35 : 0.42 }}
        transition={{ duration: 0.8 }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-gradient-to-t from-forest/80 via-transparent to-forest/50" aria-hidden />
      <Confetti burst={burst} pieces={64} />

      {/* Bỏ qua cảnh mở đầu */}
      {!showTitle && (
        <button
          type="button"
          className="btn btn-ghost absolute left-3 top-3 z-20 !min-h-11 !px-4 text-sm"
          onClick={() => setPhase(TITLE_PHASE)}
        >
          <SkipForward size={18} aria-hidden /> Bỏ qua
        </button>
      )}

      {/* Chỉ báo cảnh */}
      {showSequence && (
        <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 gap-2" aria-hidden>
          {revealSequence.map((s, i) => (
            <span
              key={s.alt}
              className={`h-1 w-10 rounded-full transition-colors duration-300 ${i <= phase ? "bg-leaf" : "bg-ivory/25"}`}
            />
          ))}
        </div>
      )}

      {/* Câu dẫn */}
      <AnimatePresence>
        {phase === EARTH_PHASE && (
          <motion.p
            key="lead"
            className="relative z-10 max-w-4xl px-6 text-center text-[clamp(1.75rem,4.6vw,4rem)] font-extrabold leading-tight text-balance [text-shadow:0_2px_24px_rgba(0,0,0,0.6)]"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
          >
            Điều gì khiến sự sống trên Trái Đất đa dạng đến thế?
          </motion.p>
        )}
      </AnimatePresence>

      {/* Công bố tiêu đề bài học */}
      {showTitle && (
        <div className="relative z-10 flex w-full max-w-6xl flex-col items-center px-5 py-16 text-center [text-shadow:0_2px_30px_rgba(0,0,0,0.55)]">
          <h1 aria-label={`${lesson.subject.toUpperCase()}, Bài ${lesson.lessonNumber}, ${lesson.lessonTitle.toUpperCase()}`}>
            <span aria-hidden>
              <RevealLine delay={0} className="text-[clamp(1.1rem,2.6vw,2.25rem)] font-semibold uppercase tracking-[0.45em] text-ivory">
                {lesson.subject.toUpperCase()}
              </RevealLine>
              <div className="mx-auto my-1 flex items-center justify-center gap-4 sm:my-3">
                <motion.span
                  className="h-px w-[clamp(2rem,10vw,7rem)] origin-right bg-leaf"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                />
                <RevealLine delay={0.25} className="text-[clamp(1.5rem,4vw,3.25rem)] font-extrabold uppercase tracking-[0.3em] text-leaf">
                  {`BÀI ${lesson.lessonNumber}`}
                </RevealLine>
                <motion.span
                  className="h-px w-[clamp(2rem,10vw,7rem)] origin-left bg-leaf"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                />
              </div>
              <RevealLine delay={0.55} className="text-[clamp(2.75rem,12vw,10rem)] font-extrabold uppercase leading-[1.1] tracking-tight">
                {lesson.lessonTitle.toUpperCase()}
              </RevealLine>
            </span>
          </h1>

          <motion.p
            className="mt-4 max-w-3xl text-[clamp(1.1rem,2.2vw,1.85rem)] leading-snug text-ivory text-balance"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.3 }}
          >
            Cùng khám phá những bí ẩn của sự sống trên Trái Đất.
          </motion.p>

          <motion.div
            className="mt-9 flex flex-wrap justify-center gap-3 [text-shadow:none]"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.7 }}
          >
            <button type="button" className="btn btn-primary" onClick={onHome}>
              <Home size={18} aria-hidden /> Về trang đầu
            </button>
            <button type="button" className="btn btn-ghost" onClick={onOpenCredits}>
              <Info size={18} aria-hidden /> Thông tin thực hiện
            </button>
          </motion.div>
        </div>
      )}
    </section>
  );
}
