import { type Rng, range } from "./random";

/**
 * Warm sunlight and a teal water tint over the camera image,
 * like the reference photos taken through a tank.
 */
export function gradeVideo(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = "rgba(255, 160, 80, 0.55)";
  ctx.fillRect(0, 0, width, height);

  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = "rgba(150, 205, 195, 0.35)";
  ctx.fillRect(0, 0, width, height);

  // Sun coming in from the top right.
  ctx.globalCompositeOperation = "screen";
  const sun = ctx.createRadialGradient(width, 0, 0, width, 0, Math.max(width, height) * 0.9);
  sun.addColorStop(0, "rgba(255, 200, 120, 0.35)");
  sun.addColorStop(1, "rgba(255, 200, 120, 0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

/** Builds a still layer of smudges and dust specks on the glass. */
export function createSmudges(width: number, height: number, rng: Rng): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  for (let i = 0; i < 14; i++) {
    const x = range(rng, 0, width);
    const y = range(rng, 0, height);
    const r = range(rng, 40, 180);
    const smudge = ctx.createRadialGradient(x, y, 0, x, y, r);
    smudge.addColorStop(0, `rgba(255, 245, 230, ${range(rng, 0.03, 0.08)})`);
    smudge.addColorStop(1, "rgba(255, 245, 230, 0)");
    ctx.fillStyle = smudge;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  ctx.fillStyle = "rgba(255, 250, 240, 0.35)";
  for (let i = 0; i < 260; i++) {
    ctx.beginPath();
    ctx.arc(range(rng, 0, width), range(rng, 0, height), range(rng, 0.4, 1.4), 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

/** The glass itself: smudges and a soft dark edge. Drawn last, over everything. */
export function drawGlass(
  ctx: CanvasRenderingContext2D,
  smudges: HTMLCanvasElement,
  width: number,
  height: number,
): void {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.drawImage(smudges, 0, 0, width, height);

  ctx.globalCompositeOperation = "source-over";
  const edge = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.35,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.75,
  );
  edge.addColorStop(0, "rgba(5, 12, 10, 0)");
  edge.addColorStop(1, "rgba(5, 12, 10, 0.55)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}
