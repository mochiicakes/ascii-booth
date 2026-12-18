import { type Rng, range } from "./random";

export type Depth = "far" | "near";

export interface Fish {
  x: number;
  y: number;
  heading: number; // radians, 0 = right
  speed: number; // px/s
  length: number; // px
  turn: number; // rad/s
  phase: number;
  depth: Depth;
}

export interface Bounds {
  width: number;
  height: number;
}

const SIZES = {
  far: { length: [110, 170], speed: [20, 36] },
  near: { length: [280, 400], speed: [32, 58] },
} as const;

export function createFish(rng: Rng, bounds: Bounds, depth: Depth): Fish {
  const s = SIZES[depth];
  return {
    x: range(rng, 0, bounds.width),
    y: range(rng, 0, bounds.height),
    heading: range(rng, -Math.PI, Math.PI),
    speed: range(rng, s.speed[0], s.speed[1]),
    length: range(rng, s.length[0], s.length[1]),
    turn: 0,
    phase: range(rng, 0, Math.PI * 2),
    depth,
  };
}

// signed, shortest way round
export function angleDiff(a: number, b: number): number {
  return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}

export function updateFish(fish: Fish, dt: number, bounds: Bounds, rng: Rng): void {
  // Drift the turn rate rather than the heading, otherwise they twitch.
  fish.turn += range(rng, -1, 1) * 1.6 * dt;
  fish.turn *= 1 - Math.min(1, 0.9 * dt);
  fish.turn = Math.max(-0.8, Math.min(0.8, fish.turn));
  fish.heading += fish.turn * dt;

  // Near fish are allowed to swim partly out of frame.
  const margin = fish.depth === "near" ? -fish.length * 0.3 : fish.length * 0.6;
  const { width, height } = bounds;
  if (fish.x < margin || fish.x > width - margin || fish.y < margin || fish.y > height - margin) {
    const home = Math.atan2(height / 2 - fish.y, width / 2 - fish.x);
    fish.heading += angleDiff(fish.heading, home) * Math.min(1, 1.5 * dt);
  }

  // Goldfish mostly swim level.
  const level = Math.cos(fish.heading) >= 0 ? 0 : Math.PI;
  fish.heading += angleDiff(fish.heading, level) * Math.min(1, 0.25 * dt);

  fish.x += Math.cos(fish.heading) * fish.speed * dt;
  fish.y += Math.sin(fish.heading) * fish.speed * dt;
}

// The colors here only feed the ASCII pass: bright = dense glyphs,
// translucent fins = light ones.
export function drawFish(ctx: CanvasRenderingContext2D, fish: Fish, time: number): void {
  const L = fish.length;
  const wave = Math.sin(time * 6 + fish.phase);
  const slow = Math.sin(time * 3 + fish.phase);

  ctx.save();
  ctx.translate(fish.x, fish.y);
  ctx.rotate(fish.heading);
  if (Math.cos(fish.heading) < 0) ctx.scale(1, -1); // keep the belly down

  // tail
  const root = -L * 0.32;
  const sway = wave * 0.3;
  ctx.fillStyle = "rgba(255, 150, 70, 0.7)";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(root, 0);
    const tipX = root - L * 0.75 * Math.cos(sway);
    const tipY = side * L * 0.38 + L * 0.75 * Math.sin(sway);
    ctx.quadraticCurveTo(root - L * 0.3, side * L * 0.35, tipX, tipY);
    ctx.quadraticCurveTo(root - L * 0.45, side * L * 0.05 + wave * L * 0.08, root, 0);
    ctx.fill();
  }

  // dorsal
  ctx.fillStyle = "rgba(255, 120, 40, 0.75)";
  ctx.beginPath();
  ctx.moveTo(L * 0.12, -L * 0.24);
  ctx.quadraticCurveTo(-L * 0.05, -L * (0.5 + slow * 0.04), -L * 0.3, -L * 0.18);
  ctx.closePath();
  ctx.fill();

  // pectoral + pelvic
  ctx.fillStyle = "rgba(255, 190, 120, 0.6)";
  ctx.beginPath();
  ctx.ellipse(L * 0.08, L * 0.22, L * 0.14, L * 0.05, 0.7 + slow * 0.2, 0, Math.PI * 2);
  ctx.ellipse(-L * 0.18, L * 0.26, L * 0.12, L * 0.045, 0.4 - slow * 0.2, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createRadialGradient(L * 0.08, -L * 0.1, L * 0.02, 0, 0, L * 0.45);
  body.addColorStop(0, "rgb(255, 222, 140)");
  body.addColorStop(0.45, "rgb(255, 128, 30)");
  body.addColorStop(1, "rgb(196, 58, 14)");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.42, L * 0.27, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgb(40, 22, 12)";
  ctx.beginPath();
  ctx.arc(L * 0.28, -L * 0.05, Math.max(1, L * 0.035), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
