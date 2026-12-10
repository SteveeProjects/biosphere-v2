import { motion, useMotionValue, useSpring } from "motion/react";
import type { Variants } from "motion/react";
import { ArrowRight, History } from "lucide-react";
import { useEffect, useRef } from "react";
import { Motes } from "@/components/Ambient";
import { Backdrop } from "@/components/Backdrop";
import { useSettingsContext } from "@/context/SettingsContext";
import { images } from "@/data/images";

interface WelcomeScreenProps {
  onStart: () => void;
  onResume?: () => void;
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.15 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 0.8, 0.28, 1] } },
};

const facts = [
  { value: "70", unit: "giây", label: "khám phá" },
  { value: "5", unit: "", label: "thử thách tư duy" },
  { value: "1", unit: "", label: "chủ đề bí ẩn" },
];

export function WelcomeScreen({ onStart, onResume }: WelcomeScreenProps) {
  const { sfx } = useSettingsContext();
  const sectionRef = useRef<HTMLElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 40, damping: 20 });
  const sy = useSpring(py, { stiffness: 40, damping: 20 });

  // Parallax rất nhẹ theo con trỏ chuột (chỉ trên thiết bị có chuột).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px.set((e.clientX / window.innerWidth - 0.5) * -18);
      py.set((e.clientY / window.innerHeight - 0.5) * -12);
    };
    el.addEventListener("pointermove", onMove);
    return () => el.removeEventListener("pointermove", onMove);
  }, [px, py]);

  const start = () => {
    sfx("start");
    onStart();
  };

  const resume = () => {
    sfx("start");
    onResume?.();
  };

  return (
    <section ref={sectionRef} className="relative flex min-h-dvh flex-col justify-end overflow-hidden">
      <motion.div className="absolute -inset-6" style={{ x: sx, y: sy }}>
        <Backdrop src={images.earthHero} position="70% 50%" dim={0.28} />
      </motion.div>

      <Motes count={22} />

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-2/3"
        style={{ background: "linear-gradient(to top, rgba(6,15,12,0.92), rgba(6,15,12,0.25) 55%, transparent)" }}
        aria-hidden
      />

      <motion.div
        className="relative z-10 mx-auto flex w-full max-w-7xl flex-col px-5 pb-8 pt-24 sm:px-10 sm:pb-12 lg:px-14"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.p variants={item} className="eyebrow mb-4 flex items-center gap-3 sm:mb-6">
          <motion.span
            className="inline-block h-1.5 w-1.5 rounded-full bg-leaf"
            animate={{ scale: [1, 1.8, 1], opacity: [1, 0.55, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden
          />
          Địa lí 10 <span aria-hidden>•</span> Hoạt động khởi động
        </motion.p>

        <motion.h1
          variants={item}
          className="max-w-4xl text-[clamp(2.6rem,8.4vw,7rem)] font-extrabold uppercase leading-[1.22] tracking-tight text-balance"
        >
          Sự sống
          <br />
          <span className="relative inline-block text-leaf">
            quanh ta
            <motion.span
              className="absolute -bottom-1 left-0 h-[0.09em] w-full origin-left rounded-full bg-gradient-to-r from-leaf via-leaf/70 to-transparent"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.9, delay: 0.9, ease: [0.22, 0.8, 0.28, 1] }}
              aria-hidden
            />
          </span>
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-5 max-w-xl text-[clamp(1.15rem,2.2vw,1.75rem)] leading-snug text-ivory/90"
        >
          Một hành tinh. Vô vàn điều bất ngờ.
        </motion.p>

        <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary group !px-8 !text-lg" onClick={start}>
            Bắt đầu khám phá
            <ArrowRight
              size={22}
              aria-hidden
              className="transition-transform duration-300 group-hover:translate-x-1.5"
            />
          </button>
          {onResume && (
            <button type="button" className="btn btn-ghost" onClick={resume}>
              <History size={18} aria-hidden />
              Tiếp tục phần đã làm
            </button>
          )}
        </motion.div>

        <motion.ul
          variants={item}
          className="mt-10 grid max-w-2xl grid-cols-3 gap-x-4 border-t border-line pt-5 sm:mt-14"
          aria-label="Thông tin hoạt động"
        >
          {facts.map((f) => (
            <li key={f.label} className="pr-2">
              <span className="block text-[clamp(1.75rem,4vw,3rem)] font-extrabold leading-none text-ivory">
                {f.value}
                {f.unit && <span className="ml-1 text-[0.45em] font-semibold text-leaf">{f.unit}</span>}
              </span>
              <span className="mt-1 block text-sm text-mist sm:text-base">{f.label}</span>
            </li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
}
