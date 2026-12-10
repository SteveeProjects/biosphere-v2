const ID_PATTERN = /^[\w-]{11}$/;

/**
 * Trích xuất video ID từ các dạng URL YouTube phổ biến:
 *  - youtube.com/watch?v=ID
 *  - youtu.be/ID
 *  - youtube.com/embed/ID
 *  - youtube.com/shorts/ID
 * (cũng chấp nhận /live/ID, /v/ID và ID trần gồm 11 ký tự)
 * Trả về null nếu chuỗi rỗng hoặc không hợp lệ.
 */
export function parseYouTubeId(input: string | undefined | null): string | null {
  const raw = (input ?? "").trim();
  if (!raw) return null;
  if (ID_PATTERN.test(raw)) return raw;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/, "");
  let id: string | null = null;

  if (host === "youtu.be") {
    id = url.pathname.split("/").filter(Boolean)[0] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") {
      id = url.searchParams.get("v");
    } else {
      const match = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})/);
      id = match ? match[1] : null;
    }
  }

  return id && ID_PATTERN.test(id) ? id : null;
}

let apiPromise: Promise<void> | null = null;

/**
 * Tải YouTube IFrame API đúng một lần và chỉ khi cần.
 * Nếu tải thất bại (mất mạng) thì reset để có thể thử lại.
 */
export function loadYouTubeApi(timeoutMs = 12000): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("no-window"));
  if (window.YT && typeof window.YT.Player === "function") return Promise.resolve();
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<void>((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    let settled = false;

    const fail = (reason: string) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.onYouTubeIframeAPIReady = previousReady;
      document.querySelector('script[data-yt-api="1"]')?.remove();
      apiPromise = null;
      reject(new Error(reason));
    };

    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };

    const timer = window.setTimeout(() => fail("timeout"), timeoutMs);

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.dataset.ytApi = "1";
    script.onerror = () => fail("network");
    document.head.appendChild(script);
  });

  return apiPromise;
}
