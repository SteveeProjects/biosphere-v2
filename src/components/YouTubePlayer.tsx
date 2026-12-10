import {
  AlertTriangle,
  ExternalLink,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatTime } from "@/utils/format";
import { loadYouTubeApi } from "@/utils/youtube";

interface YouTubePlayerProps {
  videoId: string;
  title: string;
  poster: string;
  /** Thời lượng dự kiến (giây) — dùng khi API chưa trả về thời lượng thật */
  fallbackDuration: number;
  onEnded: () => void;
  onTimeUpdate?: (current: number, duration: number) => void;
  /** Cho phép giáo viên tiếp tục phần khởi động khi video lỗi */
  onContinueWithoutVideo: () => void;
  /** Tự bấm phát khi trình phát sẵn sàng (có thể bị trình duyệt chặn) */
  autoPlay?: boolean;
  /** Người dùng tua lại / xem lại — huỷ đếm ngược chuyển màn hình */
  onReplay?: () => void;
  /** Liên kết mở trực tiếp trên YouTube khi video không cho nhúng */
  watchUrl?: string;
  /** Tăng số này để yêu cầu trình phát xem lại từ đầu */
  replayRequest?: number;
}

type Status = "loading" | "ready" | "error";

const ERROR_MESSAGES: Record<string, string> = {
  network: "Không tải được trình phát YouTube. Hãy kiểm tra kết nối mạng rồi thử lại.",
  "2": "Mã video không hợp lệ. Hãy kiểm tra lại liên kết YouTube trong tệp cấu hình.",
  "5": "Trình phát gặp lỗi khi phát video. Hãy thử lại sau ít giây.",
  "100": "Không tìm thấy video hoặc video đang ở chế độ riêng tư.",
  "101": "Chủ sở hữu video không cho phép nhúng video này vào trang khác.",
  "150": "Chủ sở hữu video không cho phép nhúng video này vào trang khác.",
};

const EMBED_BLOCKED = new Set(["2", "100", "101", "150"]);

export function YouTubePlayer({
  videoId,
  title,
  poster,
  fallbackDuration,
  onEnded,
  onTimeUpdate,
  onContinueWithoutVideo,
  autoPlay = true,
  onReplay,
  watchUrl,
  replayRequest = 0,
}: YouTubePlayerProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);

  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<Status>("loading");
  const [errorKey, setErrorKey] = useState("network");
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [needsStart, setNeedsStart] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [muted, setMuted] = useState(false);
  const [isFs, setIsFs] = useState(false);

  // Đánh dấu đã phát / đã kết thúc để chỉ báo "video kết thúc" đúng một lần.
  const startedRef = useRef(false);
  const finishedRef = useRef(false);
  // Bỏ qua phát hiện "hết video" ngay sau khi tua/xem lại để tránh đọc nhầm vị trí cũ.
  const lastSeekRef = useRef(0);

  // Luôn gọi bản callback mới nhất mà không phải tạo lại trình phát.
  const onEndedRef = useRef(onEnded);
  const onTimeRef = useRef(onTimeUpdate);
  const onReplayRef = useRef(onReplay);
  const autoPlayRef = useRef(autoPlay);
  onEndedRef.current = onEnded;
  onTimeRef.current = onTimeUpdate;
  onReplayRef.current = onReplay;
  autoPlayRef.current = autoPlay;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let cancelled = false;
    let ready = false;
    let poll: number | undefined;
    let readyTimer: number | undefined;
    let promptTimer: number | undefined;
    let autoTimer: number | undefined;

    startedRef.current = false;
    finishedRef.current = false;
    setStatus("loading");
    setPlaying(false);
    setEnded(false);
    setNeedsStart(false);
    setCurrent(0);

    const fail = (key: string) => {
      if (cancelled) return;
      window.clearInterval(poll);
      window.clearTimeout(readyTimer);
      window.clearTimeout(promptTimer);
      setErrorKey(key);
      setStatus("error");
      setNeedsStart(false);
    };

    const finish = (p?: YT.Player) => {
      if (cancelled || finishedRef.current) return;
      // Sau khi tua hoặc xem lại, vị trí đọc được có thể vẫn là cuối video trong thoáng chốc.
      if (Date.now() - lastSeekRef.current < 1200) return;
      finishedRef.current = true;
      window.clearTimeout(promptTimer);
      setPlaying(false);
      setEnded(true);
      setNeedsStart(false);
      try {
        const d = p?.getDuration?.() ?? 0;
        if (d > 0) {
          setCurrent(d);
          setDuration(d);
        }
      } catch {
        /* trình phát đã bị gỡ */
      }
      onEndedRef.current();
    };

    const promptIfIdle = () => {
      if (cancelled || finishedRef.current) return;
      // Nếu thời gian phát chưa nhích (kể cả khi YouTube báo "đang phát" nhưng bị kẹt),
      // hiện nút phát lớn để người dùng chủ động bắt đầu.
      const p = playerRef.current;
      try {
        if (p && typeof p.getCurrentTime === "function" && p.getCurrentTime() > 0.6) return;
      } catch {
        /* trình phát chưa sẵn sàng */
      }
      setNeedsStart(true);
    };

    const host = document.createElement("div");
    container.appendChild(host);

    readyTimer = window.setTimeout(() => {
      if (!ready) fail("network");
    }, 15000);

    loadYouTubeApi()
      .then(() => {
        if (cancelled || !window.YT) return;
        const isHttp = window.location.protocol.startsWith("http");
        const player = new window.YT.Player(host, {
          videoId,
          width: "100%",
          height: "100%",
          playerVars: {
            controls: 0,
            rel: 0,
            playsinline: 1,
            fs: 0,
            disablekb: 1,
            modestbranding: 1,
            iv_load_policy: 3,
            hl: "vi",
            ...(isHttp ? { origin: window.location.origin } : {}),
          },
          events: {
            onReady: (e) => {
              if (cancelled) return;
              ready = true;
              window.clearTimeout(readyTimer);
              playerRef.current = e.target;
              setDuration(e.target.getDuration() || 0);
              setVolume(e.target.getVolume());
              setMuted(e.target.isMuted());
              setStatus("ready");

              // Thử tự phát ngay sau khi khung hình đã sẵn sàng.
              if (autoPlayRef.current) {
                autoTimer = window.setTimeout(() => {
                  if (cancelled || startedRef.current) return;
                  try {
                    e.target.playVideo();
                  } catch {
                    /* trình duyệt chặn — hiện nút phát */
                  }
                  promptTimer = window.setTimeout(promptIfIdle, 2800);
                }, 320);
              } else {
                promptTimer = window.setTimeout(promptIfIdle, 300);
              }

              poll = window.setInterval(() => {
                const p = playerRef.current;
                if (!p || typeof p.getCurrentTime !== "function") return;
                const t = p.getCurrentTime();
                const d = p.getDuration();
                setCurrent(t);
                if (d > 0) setDuration(d);
                onTimeRef.current?.(t, d);
                // Dự phòng: một số trình duyệt không bắn sự kiện "ended" qua iframe.
                if (!finishedRef.current && d > 0 && t >= d - 0.7) finish(p);
              }, 250);
            },
            onStateChange: (e) => {
              if (cancelled) return;
              if (e.data === 1) {
                startedRef.current = true;
                setNeedsStart(false);
                setPlaying(true);
                setEnded(false);
              } else if (e.data === 2) {
                setPlaying(false);
                if (!startedRef.current) setNeedsStart(true);
              } else if (e.data === 0) {
                setPlaying(false);
                finish(e.target);
              }
            },
            onError: (e) => fail(String(e.data)),
          },
        });
        playerRef.current = player;
      })
      .catch(() => fail("network"));

    return () => {
      cancelled = true;
      window.clearInterval(poll);
      window.clearTimeout(readyTimer);
      window.clearTimeout(promptTimer);
      window.clearTimeout(autoTimer);
      const p = playerRef.current;
      playerRef.current = null;
      try {
        // destroy() dừng phát và gỡ iframe; không gọi pauseVideo vì iframe có thể đã bị React gỡ khỏi DOM.
        p?.destroy?.();
      } catch {
        /* trình phát chưa sẵn sàng */
      }
      container.replaceChildren();
    };
  }, [videoId, attempt]);

  // Theo dõi trạng thái toàn màn hình của khung phát.
  useEffect(() => {
    const onChange = () => setIsFs(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Yêu cầu xem lại từ nút bên ngoài trình phát (thẻ đếm ngược).
  useEffect(() => {
    if (!replayRequest) return;
    const p = playerRef.current;
    if (!p) return;
    finishedRef.current = false;
    startedRef.current = true;
    lastSeekRef.current = Date.now();
    setEnded(false);
    setNeedsStart(false);
    try {
      p.seekTo(0, true);
      p.playVideo();
    } catch {
      /* trình phát chưa sẵn sàng */
    }
  }, [replayRequest]);

  const player = () => (status === "ready" ? playerRef.current : null);

  const startPlayback = () => {
    const p = player();
    setNeedsStart(false);
    if (!p) return;
    try {
      p.playVideo();
      // Kiểm tra lại sau ít giây: nếu vẫn chưa phát, hiện lại nút phát.
      window.setTimeout(() => {
        const current = playerRef.current;
        try {
          if (current && current.getCurrentTime() <= 0.6) setNeedsStart(true);
        } catch {
          /* trình phát đã bị gỡ */
        }
      }, 2600);
    } catch {
      setNeedsStart(true);
    }
  };

  const replay = () => {
    const p = player();
    if (!p) return;
    finishedRef.current = false;
    startedRef.current = true;
    lastSeekRef.current = Date.now();
    setEnded(false);
    setNeedsStart(false);
    p.seekTo(0, true);
    p.playVideo();
    onReplayRef.current?.();
  };

  const togglePlay = () => {
    const p = player();
    if (!p) return;
    if (ended) {
      replay();
    } else if (playing) {
      p.pauseVideo();
    } else {
      p.playVideo();
    }
  };

  const seek = (value: number) => {
    const p = player();
    if (!p) return;
    lastSeekRef.current = Date.now();
    p.seekTo(value, true);
    setCurrent(value);
    if (ended) {
      finishedRef.current = false;
      startedRef.current = true;
      setEnded(false);
      onReplayRef.current?.();
    }
  };

  const changeVolume = (value: number) => {
    const p = player();
    setVolume(value);
    if (!p) return;
    p.setVolume(value);
    if (value > 0 && p.isMuted()) {
      p.unMute();
      setMuted(false);
    }
  };

  const toggleMute = () => {
    const p = player();
    if (!p) return;
    if (p.isMuted() || muted) {
      p.unMute();
      setMuted(false);
    } else {
      p.mute();
      setMuted(true);
    }
  };

  const toggleFullscreen = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => undefined);
    } else {
      void el.requestFullscreen?.().catch(() => undefined);
    }
  }, []);

  const total = duration > 0 ? duration : fallbackDuration;
  const canFullscreen = typeof document !== "undefined" && !!document.fullscreenEnabled;
  const controlsDisabled = status !== "ready";
  const embedBlocked = EMBED_BLOCKED.has(errorKey);

  return (
    <div
      ref={stageRef}
      className={`flex flex-col overflow-hidden bg-black ${
        isFs ? "h-dvh w-screen" : "rounded-2xl border border-line shadow-2xl"
      }`}
    >
      <div className={isFs ? "relative min-h-0 flex-1" : "relative aspect-video w-full"}>
        {/* YouTube chèn iframe vào đây; React không quản lý phần tử con của nó */}
        <div
          ref={hostRef}
          className="absolute inset-0 [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:h-full [&_iframe]:w-full"
          aria-label={title}
        />

        {status === "loading" && (
          <div className="absolute inset-0 grid place-items-center bg-forest">
            <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
            <div className="relative flex items-center gap-3 text-ivory" role="status">
              <Loader2 className="animate-spin" size={24} aria-hidden />
              <span className="font-semibold">Đang tải trình phát…</span>
            </div>
          </div>
        )}

        {status === "ready" && needsStart && !ended && (
          <button
            type="button"
            className="absolute inset-0 z-10 grid place-items-center bg-forest/55 p-4 text-center backdrop-blur-[2px]"
            onClick={startPlayback}
            aria-label={`Phát video: ${title}`}
          >
            <span className="flex max-w-sm flex-col items-center gap-3">
              <PlayBadge />
              <span className="text-lg font-extrabold sm:text-xl">Nhấn để phát video</span>
              <span className="text-sm text-ivory/85">
                Video sẽ tự chuyển sang phần câu hỏi khi kết thúc
              </span>
            </span>
          </button>
        )}

        {status === "error" && (
          <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-forest p-4 sm:p-8">
            <div className="max-w-lg text-center" role="alert">
              <AlertTriangle className="mx-auto mb-3 text-sand" size={36} aria-hidden />
              <h3 className="text-xl font-extrabold">Chưa thể phát video</h3>
              <p className="mt-2 text-mist">{ERROR_MESSAGES[errorKey] ?? ERROR_MESSAGES.network}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {embedBlocked && watchUrl && (
                  <a className="btn btn-primary" href={watchUrl} target="_blank" rel="noreferrer">
                    <ExternalLink size={18} aria-hidden /> Mở trên YouTube
                  </a>
                )}
                <button
                  type="button"
                  className={embedBlocked ? "btn btn-ghost" : "btn btn-primary"}
                  onClick={() => setAttempt((a) => a + 1)}
                >
                  <RefreshCw size={18} aria-hidden /> Thử lại
                </button>
                <button type="button" className="btn btn-ghost" onClick={onContinueWithoutVideo}>
                  Vào thử thách
                </button>
              </div>
              {embedBlocked && (
                <p className="mt-3 text-sm text-mist/80">
                  Có thể xem trực tiếp trên YouTube rồi quay lại bấm “Vào thử thách”.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Thanh điều khiển nằm bên dưới video — không che logo hay thành phần của YouTube */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line bg-forest-2 px-3 py-2 sm:flex-nowrap sm:px-4">
        <button
          type="button"
          className="icon-btn shrink-0"
          onClick={togglePlay}
          disabled={controlsDisabled}
          aria-label={ended ? "Xem lại video" : playing ? "Tạm dừng" : "Phát video"}
        >
          {ended ? (
            <RotateCcw size={20} aria-hidden />
          ) : playing ? (
            <Pause size={20} aria-hidden />
          ) : (
            <Play size={20} aria-hidden />
          )}
        </button>

        <span className="w-[5.5rem] shrink-0 text-sm tabular-nums text-ivory" aria-live="off">
          {formatTime(current)} / {formatTime(total)}
        </span>

        <input
          type="range"
          min={0}
          max={Math.max(total, 1)}
          step={0.5}
          value={Math.min(current, Math.max(total, 1))}
          onChange={(e) => seek(Number(e.target.value))}
          disabled={controlsDisabled}
          aria-label="Tiến trình phát video"
          aria-valuetext={`${formatTime(current)} trên ${formatTime(total)}`}
          className="order-last h-6 min-w-0 basis-full cursor-pointer accent-[#BCE8A5] disabled:opacity-50 sm:order-none sm:basis-auto sm:flex-1"
        />

        <button
          type="button"
          className="icon-btn ml-auto shrink-0 sm:ml-0"
          onClick={replay}
          disabled={controlsDisabled}
          aria-label="Xem lại từ đầu"
          title="Xem lại từ đầu"
        >
          <RotateCcw size={18} aria-hidden />
        </button>

        <button
          type="button"
          className="icon-btn shrink-0"
          onClick={toggleMute}
          disabled={controlsDisabled}
          aria-label={muted || volume === 0 ? "Bật tiếng" : "Tắt tiếng"}
        >
          {muted || volume === 0 ? <VolumeX size={20} aria-hidden /> : <Volume2 size={20} aria-hidden />}
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={muted ? 0 : volume}
          onChange={(e) => changeVolume(Number(e.target.value))}
          disabled={controlsDisabled}
          aria-label="Âm lượng"
          className="hidden h-6 w-24 shrink-0 cursor-pointer accent-[#BCE8A5] disabled:opacity-50 md:block"
        />

        {canFullscreen && (
          <button
            type="button"
            className="icon-btn shrink-0"
            onClick={toggleFullscreen}
            aria-label={isFs ? "Thoát toàn màn hình" : "Xem toàn màn hình"}
          >
            {isFs ? <Minimize2 size={20} aria-hidden /> : <Maximize2 size={20} aria-hidden />}
          </button>
        )}
      </div>
    </div>
  );
}

/** Nút phát lớn ở giữa khung hình khi trình duyệt chặn tự phát. */
function PlayBadge() {
  return (
    <span className="relative grid h-20 w-20 place-items-center rounded-full bg-leaf text-forest shadow-[0_0_0_10px_rgba(188,232,165,0.18),0_18px_40px_rgba(0,0,0,0.4)]">
      <Play size={34} fill="currentColor" aria-hidden />
    </span>
  );
}
