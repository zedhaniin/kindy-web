export type FaviconStatus = "idle" | "focus" | "break" | "paused";

const STATUS_DOT_COLOR: Record<Exclude<FaviconStatus, "idle">, string> = {
  focus: "#006BA0",
  break: "#18864D",
  paused: "#64748B",
};

let cachedIconImg: HTMLImageElement | null = null;
let originalFaviconHref: string | null = null;
let lastRenderedStatus: FaviconStatus | null = null;

function ensureIconLink(): HTMLLinkElement | null {
  if (typeof document === "undefined") return null;
  let link = document.querySelector<HTMLLinkElement>(
    'link#kindy-dynamic-favicon'
  );
  if (!link) {
    const existing = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (existing && originalFaviconHref === null) {
      originalFaviconHref = existing.getAttribute("href") || "/icon.png";
    }
    if (existing) {
      existing.id = "kindy-dynamic-favicon";
      link = existing;
    } else {
      link = document.createElement("link");
      link.id = "kindy-dynamic-favicon";
      link.rel = "icon";
      link.type = "image/png";
      document.head.appendChild(link);
    }
  }
  return link;
}

function loadKindyIconImage(): Promise<HTMLImageElement | null> {
  if (cachedIconImg && cachedIconImg.complete) {
    return Promise.resolve(cachedIconImg);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      cachedIconImg = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = "/icon.png";
  });
}

export async function updateDynamicFavicon(
  status: FaviconStatus
): Promise<void> {
  if (typeof document === "undefined") return;
  if (lastRenderedStatus === status) return;
  lastRenderedStatus = status;

  const link = ensureIconLink();
  if (!link) return;

  if (status === "idle") {
    link.href = originalFaviconHref || "/icon.png";
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const img = await loadKindyIconImage();
  if (img) {
    ctx.drawImage(img, 0, 0, 32, 32);
  } else {
    ctx.fillStyle = "#F4F6F8";
    ctx.beginPath();
    ctx.arc(16, 16, 15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Status dot badge on bottom-right corner
  const dotColor = STATUS_DOT_COLOR[status];
  ctx.beginPath();
  ctx.arc(24, 24, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = "#F4F6F8";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(24, 24, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = dotColor;
  ctx.fill();

  try {
    link.href = canvas.toDataURL("image/png");
  } catch {
    // Ignore canvas export error
  }
}

export function formatFocusTitle(params: {
  mode: "idle" | "focus" | "break";
  phase: "idle" | "running" | "paused";
  formattedClock: string;
  categoryName: string | null;
}): string {
  const { mode, phase, formattedClock, categoryName } = params;
  if (mode === "idle" || phase === "idle") {
    return "Kindy — Ruang Tenang & Teman Harianmu";
  }
  const label =
    mode === "break"
      ? "Istirahat"
      : categoryName?.trim() || "Fokus";

  if (phase === "paused") {
    return `(Jeda) ${formattedClock} - ${label} | Kindy`;
  }
  return `${formattedClock} - ${label} | Kindy`;
}
