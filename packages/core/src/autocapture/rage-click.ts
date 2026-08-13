import type { EventProperties } from "../types.js";

const WINDOW_MS = 1000;
const RADIUS_SQ = 32 * 32;
const COUNT = 3;

interface Point {
  x: number;
  y: number;
  t: number;
}

export function createRageDetector(
  emit: (name: string, properties: EventProperties) => void,
): (x: number, y: number, props: EventProperties) => void {
  let recent: Point[] = [];

  return (x, y, props) => {
    const t = Date.now();
    recent = recent.filter(
      (p) => t - p.t <= WINDOW_MS && (p.x - x) ** 2 + (p.y - y) ** 2 <= RADIUS_SQ,
    );
    recent.push({ x, y, t });
    if (recent.length >= COUNT) {
      emit("$rage_click", { ...props, count: recent.length });
      recent = [];
    }
  };
}
