import { type Rng, range } from "./random";

export type Depth = "far" | "near";

export interface Fish {
  x: number;
  y: number;
  /** Direction of travel in radians. 0 is to the right. */
  heading: number;
  /** Pixels per second. */
  speed: number;
  /** Body length in pixels. */
  length: number;
  /** How fast the heading drifts, in radians per second. */
  turn: number;
  /** Offset so fish don't flick their tails in sync. */
  phase: number;
  depth: Depth;
}

export interface Bounds {
  width: number;
  height: number;
}

/** Near fish are bigger and faster because they are closer to the glass. */
const DEPTH = {
  far: { length: [110, 170], speed: [20, 36] },
  near: { length: [280, 400], speed: [32, 58] },
} as const;

export function createFish(rng: Rng, bounds: Bounds, depth: Depth): Fish {
  const d = DEPTH[depth];
  return {
    x: range(rng, 0, bounds.width),
    y: range(rng, 0, bounds.height),
    heading: range(rng, -Math.PI, Math.PI),
    speed: range(rng, d.speed[0], d.speed[1]),
    length: range(rng, d.length[0], d.length[1]),
    turn: 0,
    phase: range(rng, 0, Math.PI * 2),
    depth,
  };
}

/** Smallest signed angle from a to b, between -PI and PI. */
export function angleDiff(a: number, b: number): number {
  return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}

/**
 * Moves one fish forward by dt seconds.
 * Fish wander slowly and steer back toward the middle when they drift past the edges.
 * Near fish may go further off screen, as if swimming past the camera.
 */
export function updateFish(fish: Fish, dt: number, bounds: Bounds, rng: Rng): void {
  // Wander: the turn rate itself drifts, which gives smooth curves rather than jitter.
  fish.turn += range(rng, -1, 1) * 1.6 * dt;
  fish.turn *= 1 - Math.min(1, 0.9 * dt);
  fish.turn = Math.max(-0.8, Math.min(0.8, fish.turn));
  fish.heading += fish.turn * dt;

  // Steer home when outside the soft margin.
  const margin = fish.depth === "near" ? -fish.length * 0.3 : fish.length * 0.6;
  const outside =
    fish.x < margin ||
    fish.x > bounds.width - margin ||
    fish.y < margin ||
    fish.y > bounds.height - margin;
  if (outside) {
    const toCenter = Math.atan2(bounds.height / 2 - fish.y, bounds.width / 2 - fish.x);
    fish.heading += angleDiff(fish.heading, toCenter) * Math.min(1, 1.5 * dt);
  }

  // Goldfish rarely swim straight up or down; ease the heading toward horizontal.
  const horizontal = Math.cos(fish.heading) >= 0 ? 0 : Math.PI;
  fish.heading += angleDiff(fish.heading, horizontal) * Math.min(1, 0.25 * dt);

  fish.x += Math.cos(fish.heading) * fish.speed * dt;
  fish.y += Math.sin(fish.heading) * fish.speed * dt;
}

/**
 * Draws a fancy-tail goldfish facing its heading, centered on (x, y).
 * Colors are what the ASCII step reads: bright areas become dense characters,
 * the translucent fins become light ones.
 */
export function drawFish(ctx: CanvasRenderingContext2D, fish: Fish, time: number): void {
  const L = fish.length;
  const wave = Math.sin(time * 6 + fish.phase);
  const slowWave = Math.sin(time * 3 + fish.phase);

  ctx.save();
  ctx.translate(fish.x, fish.y);
  ctx.rotate(fish.heading);
  // Keep the belly down when swimming left.
  if (Math.cos(fish.heading) < 0) ctx.scale(1, -1);

  // Tail: a double fan that sways and trails.
  const tailRoot = -L * 0.32;
  const sway = wave * 0.3;
  ctx.fillStyle = "rgba(255, 150, 70, 0.7)";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(tailRoot, 0);
    const tipX = tailRoot - L * 0.75 * Math.cos(sway);
    const tipY = side * L * 0.38 + L * 0.75 * Math.sin(sway);
    ctx.quadraticCurveTo(tailRoot - L * 0.3, side * L * 0.35, tipX, tipY);
    ctx.quadraticCurveTo(tailRoot - L * 0.45, side * L * 0.05 + wave * L * 0.08, tailRoot, 0);
    ctx.fill();
  }

  // Dorsal fin.
  ctx.fillStyle = "rgba(255, 120, 40, 0.75)";
  ctx.beginPath();
  ctx.moveTo(L * 0.12, -L * 0.24);
  ctx.quadraticCurveTo(-L * 0.05, -L * (0.5 + slowWave * 0.04), -L * 0.3, -L * 0.18);
  ctx.closePath();
  ctx.fill();

  // Pectoral and belly fins.
  ctx.fillStyle = "rgba(255, 190, 120, 0.6)";
  ctx.beginPath();
  ctx.ellipse(L * 0.08, L * 0.22, L * 0.14, L * 0.05, 0.7 + slowWave * 0.2, 0, Math.PI * 2);
  ctx.ellipse(-L * 0.18, L * 0.26, L * 0.12, L * 0.045, 0.4 - slowWave * 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Body: round and deep, lit from above.
  const body = ctx.createRadialGradient(L * 0.08, -L * 0.1, L * 0.02, 0, 0, L * 0.45);
  body.addColorStop(0, "rgb(255, 222, 140)");
  body.addColorStop(0.45, "rgb(255, 128, 30)");
  body.addColorStop(1, "rgb(196, 58, 14)");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.42, L * 0.27, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye.
  ctx.fillStyle = "rgb(40, 22, 12)";
  ctx.beginPath();
  ctx.arc(L * 0.28, -L * 0.05, Math.max(1, L * 0.035), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
