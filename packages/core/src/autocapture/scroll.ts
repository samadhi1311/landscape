import type { EventProperties } from "../types.js";

const THRESHOLDS = [25, 50, 75, 100] as const;

export interface ScrollHandle {
  stop: () => void;
  reset: () => void;
}

export function startScroll(
  emit: (name: string, properties: EventProperties) => void,
): ScrollHandle {
  const fired = new Set<number>();
  let ticking = false;

  const measure = (): void => {
    ticking = false;
    const percent = depth();
    for (const threshold of THRESHOLDS) {
      if (percent >= threshold && !fired.has(threshold)) {
        fired.add(threshold);
        emit("$scroll_depth", { percent: threshold });
      }
    }
  };

  const onScroll = (): void => {
    if (ticking) return;
    ticking = true;
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(measure);
    } else {
      measure();
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  return {
    stop: () => window.removeEventListener("scroll", onScroll),
    reset: () => {
      fired.clear();
      ticking = false;
    },
  };
}

function depth(): number {
  const top = window.scrollY || document.documentElement.scrollTop || 0;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (max <= 0) return 100;
  return Math.min(100, Math.round((top / max) * 100));
}
