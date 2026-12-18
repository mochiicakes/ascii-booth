import type { Bounds } from "./fish";
import { type Rng, range } from "./random";

export interface Bubble {
  x: number;
  y: number;
  speed: number;
  size: number;
  phase: number;
}

const CHARS = ".°oO";

export function createBubble(rng: Rng, bounds: Bounds, anywhere = true): Bubble {
  const size = range(rng, 8, 26);
  return {
    x: range(rng, 0, bounds.width),
    y: anywhere ? range(rng, 0, bounds.height) : bounds.height + size,
    speed: range(rng, 25, 70) * (size / 16),
    size,
    phase: range(rng, 0, Math.PI * 2),
  };
}

export function updateBubble(bubble: Bubble, dt: number, bounds: Bounds, rng: Rng): void {
  bubble.y -= bubble.speed * dt;
  if (bubble.y < -bubble.size) Object.assign(bubble, createBubble(rng, bounds, false));
}

export function bubbleChar(size: number): string {
  const i = Math.floor((size - 8) / 5);
  return CHARS.charAt(Math.max(0, Math.min(CHARS.length - 1, i)));
}

export function drawBubble(ctx: CanvasRenderingContext2D, bubble: Bubble, time: number): void {
  const wobble = Math.sin(time * 2 + bubble.phase) * bubble.size * 0.4;
  ctx.font = `${Math.round(bubble.size)}px ui-monospace, Consolas, monospace`;
  ctx.fillStyle = "rgba(220, 245, 240, 0.55)";
  ctx.fillText(bubbleChar(bubble.size), bubble.x + wobble, bubble.y);
}
