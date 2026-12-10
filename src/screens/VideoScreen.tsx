import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Clapperboard, FastForward, Film, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Backdrop } from "@/components/Backdrop";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import { lesson } from "@/config/lesson";
import { useSettingsContext } from "@/context/SettingsContext";
import { parseYouTubeId } from "@/utils/youtube";

interface VideoScreenProps {
  onVideoEnded: () => void;
  onStartQuiz: () => void;
  onSkip: () => void;
}

const COUNTDOWN_SECONDS = 5;
const RING_RADIUS = 26;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

export function VideoScreen({ onVideoEnded, onStartQuiz, onSkip }: VideoScreenProps) {
  const { sfx } = useSettingsContext();
  const [ended, setEnded] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [time, setTime] = useState(0);
  const [replayKey, setReplayKey] = useState(0);

  const rawUrl = lesson.videoUrl.trim();
  const videoId = useMemo(() => parseYouTubeId(rawUrl), [rawUrl]);
  const invalidUrl = rawUrl.length > 0 && !videoId;
  const watchUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : undefined;

  const startRef = useRef(onStartQuiz);
  const sfxRef = useRef(sfx);
  startRef.current = onStartQuiz;
  sfxRef.current = sfx;

  const activeScene = useMemo(() => {
    if (time <= 0 && !ended) return -1;
    let idx = 0;
    lesson.videoScenes.forEach((s, i) => {
      if (time >= s.start) idx = i;
    });
    return idx;
  }, [time, ended]);

  const startQuiz = () => {
    sfxRef.current("whoosh");
    setCountdown(null);
    startRef.current();
  };

  const cancelAuto = () => {
    setCountdown(null);
    sfxRef.current("select");
  };

  const handleEnded = () => {
    if (ended) return;
    setEnded(true);
    setCountdown(COUNTDOWN_SECONDS);
    onVideoEnded();
    sfxRef.current("whoosh");
  };

  // Người dùng xem lại / tua lại: huỷ đếm ngược để không bị chuyển trang bất ngờ.
  const handleReplay = () => {
    setEnded(false);
    setCountdown(null);
    setReplayKey((k) => k + 1);
  };

  // Đếm ngược 5 giây rồi tự chuyển sang phần câu hỏi.
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      startQuiz();
      return;
    }
    const timer = window.setTimeout(() => {
      if (countdown <= 3) sfxRef.current("tick");
      setCountdown((current) => (current === null ? null : current - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
    // startQuiz dùng ref nên effect chỉ phụ thuộc số giây.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);

  return (
    <section className="relative flex min-h-dvh flex-col overflow-hidden">
      <Backdrop src={lesson.videoPoster} zoom={false} dim={0.82} />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(70% 60% at 50% 45%, rgba(20,40,32,0.0), rgba(5,12,10,0.85))" }}
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-5 pt-16 sm:px-8 sm:pt-5">
        <motion.header
          className="mb-3 flex flex-wrap items-end justify-between gap-3 sm:mb-4 sm:pr-44"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div>
            <p className="eyebrow mb-1 flex items-center gap-2">
              <Film size={16} aria-hidden /> Video khám phá · {lesson.videoDuration} giây
            </p>
            <h1 className="text-[clamp(1.4rem,3vw,2.25rem)] font-extrabold leading-tight">{lesson.videoTitle}</h1>
          </div>
          {!ended && videoId && (
            <button type="button" className="btn btn-ghost !min-h-11 !px-4 text-sm" onClick={onSkip}>
              <FastForward size={18} aria-hidden />
              Bỏ qua video
            </button>
          )}
        </motion.header>

        <motion.div
          className="mx-auto w-full"
          style={{ maxWidth: "min(100%, max(24rem, calc((100dvh - 17rem) * 16 / 9)))" }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {videoId ? (
            <YouTubePlayer
              videoId={videoId}
              title={lesson.videoTitle}
              poster={lesson.videoPoster}
              fallbackDuration={lesson.videoDuration}
              onEnded={handleEnded}
              onTimeUpdate={(t) => setTime(Math.floor(t))}
              onContinueWithoutVideo={startQuiz}
              onReplay={handleReplay}
              replayRequest={replayKey}
              watchUrl={watchUrl}
            />
          ) : (
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-forest-2 shadow-2xl">
              <img
                src={lesson.videoPoster}
                alt="Ảnh minh họa cho video khởi động đang được chuẩn bị"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-forest/70" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-y-auto p-4 text-center sm:p-8">
                <Clapperboard className="text-leaf" size={40} aria-hidden />
                <h2 className="text-[clamp(1.35rem,3vw,2.25rem)] font-extrabold leading-tight">
                  {invalidUrl ? "Liên kết video chưa hợp lệ" : "Video đang được chuẩn bị"}
                </h2>
                <p className="max-w-md text-ivory/85 sm:text-lg">
                  {invalidUrl
                    ? "Hãy kiểm tra lại đường dẫn YouTube trong tệp cấu hình của học liệu."
                    : "Video khám phá sẽ sớm được cập nhật. Giáo viên có thể xem thử bộ câu hỏi ngay bây giờ."}
                </p>
                <button type="button" className="btn btn-primary mt-1" onClick={startQuiz}>
                  Xem thử bộ câu hỏi
                  <ArrowRight size={20} aria-hidden />
                </button>
              </div>
            </div>
          )}
        </motion.div>

        <motion.div
          className="mx-auto mt-4 w-full"
          style={{ maxWidth: "min(100%, max(24rem, calc((100dvh - 17rem) * 16 / 9)))" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {ended ? (
              <motion.div
                key="ended"
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.22, 0.8, 0.28, 1] }}
                className="overflow-hidden rounded-2xl border border-leaf/40 bg-forest-2/90 p-4 shadow-2xl backdrop-blur sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-16 shrink-0">
                      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden>
                        <circle
                          cx="32"
                          cy="32"
                          r={RING_RADIUS}
                          fill="none"
                          stroke="rgba(244,247,242,0.16)"
                          strokeWidth="4"
                        />
                        <motion.circle
                          cx="32"
                          cy="32"
                          r={RING_RADIUS}
                          fill="none"
                          stroke="#BCE8A5"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray={RING_LENGTH}
                          initial={false}
                          animate={{
                            strokeDashoffset:
                              countdown === null
                                ? 0
                                : RING_LENGTH * (1 - countdown / COUNTDOWN_SECONDS),
                          }}
                          transition={{ duration: 0.9, ease: "linear" }}
                        />
                      </svg>
                      <span className="absolute inset-0 grid place-items-center text-2xl font-extrabold tabular-nums text-leaf">
                        {countdown === null ? (
                          <Check size={28} strokeWidth={3} aria-hidden />
                        ) : (
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={countdown}
                              initial={{ opacity: 0, scale: 0.5, y: 8 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 1.5, y: -8 }}
                              transition={{ duration: 0.22 }}
                            >
                              {countdown}
                            </motion.span>
                          </AnimatePresence>
                        )}
                      </span>
                    </div>
                    <div>
                      <p className="text-lg font-extrabold text-leaf">
                        {countdown === null ? "Sẵn sàng chưa?" : "Video đã kết thúc!"}
                      </p>
                      <p className="text-sm text-mist sm:text-base">
                        {countdown === null
                          ? "Bấm nút để bước vào 5 thử thách tư duy."
                          : `Tự động chuyển sang phần câu hỏi sau ${countdown} giây…`}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                    <button type="button" className="btn btn-primary !min-h-11 !px-5" onClick={startQuiz}>
                      Vào thử thách ngay
                      <ArrowRight size={20} aria-hidden />
                    </button>
                    {countdown !== null ? (
                      <button type="button" className="btn btn-ghost !min-h-11 !px-4 text-sm" onClick={cancelAuto}>
                        Ở lại
                      </button>
                    ) : (
                      <button type="button" className="btn btn-ghost !min-h-11 !px-4 text-sm" onClick={handleReplay}>
                        <RotateCcw size={17} aria-hidden />
                        Xem lại video
                      </button>
                    )}
                  </div>
                </div>
                {countdown !== null && (
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden>
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-leaf-dim to-leaf"
                      initial={false}
                      animate={{ width: `${(countdown / COUNTDOWN_SECONDS) * 100}%` }}
                      transition={{ duration: 0.9, ease: "linear" }}
                    />
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.ol
                key="scenes"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex min-w-0 gap-2 overflow-x-auto pb-1"
                aria-label="Các phân cảnh của video"
              >
                {lesson.videoScenes.map((s, i) => (
                  <li
                    key={s.title}
                    aria-current={i === activeScene ? "true" : undefined}
                    className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                      i === activeScene ? "border-leaf bg-leaf/15 text-leaf" : "border-line text-mist"
                    }`}
                  >
                    {i === activeScene && (
                      <motion.span
                        className="h-1.5 w-1.5 rounded-full bg-leaf"
                        animate={{ scale: [1, 1.7, 1], opacity: [1, 0.45, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                        aria-hidden
                      />
                    )}
                    <span className="font-bold">{i + 1}</span>
                    {s.title}
                  </li>
                ))}
              </motion.ol>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
