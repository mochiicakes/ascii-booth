import { AsciiLayer } from "./ascii-layer";
import { type Bubble, createBubble, drawBubble, updateBubble } from "./bubbles";
import { type Bounds, createFish, drawFish, type Fish, updateFish } from "./fish";
import { createSmudges, drawGlass, gradeVideo } from "./glass";
import { coverCrop } from "./layout";
import { createRng, type Rng } from "./random";

/** Fish counts at a 1920x1080 screen; smaller screens get fewer. */
const FAR_FISH = 9;
const NEAR_FISH = 3;
const BUBBLES = 22;

/** The goldfish tank: camera image, two layers of ASCII fish, bubbles and glass. */
export class Scene {
  private readonly rng: Rng = createRng(Date.now());
  private readonly far = new AsciiLayer(9, 0.9);
  private readonly near = new AsciiLayer(22, 0.85);
  private fish: Fish[] = [];
  private bubbles: Bubble[] = [];
  private smudges: HTMLCanvasElement = document.createElement("canvas");
  private bounds: Bounds = { width: 0, height: 0 };

  resize(width: number, height: number): void {
    this.bounds = { width, height };
    this.far.resize(width, height);
    this.near.resize(width, height);
    this.smudges = createSmudges(width, height, this.rng);

    const scale = Math.max(0.4, Math.min(1.5, (width * height) / (1920 * 1080)));
    const farCount = Math.round(FAR_FISH * scale);
    const nearCount = Math.max(1, Math.round(NEAR_FISH * scale));
    this.fish = [
      ...Array.from({ length: farCount }, () => createFish(this.rng, this.bounds, "far")),
      ...Array.from({ length: nearCount }, () => createFish(this.rng, this.bounds, "near")),
    ];
    this.bubbles = Array.from({ length: Math.round(BUBBLES * scale) }, () =>
      createBubble(this.rng, this.bounds),
    );
  }

  update(dt: number): void {
    for (const f of this.fish) updateFish(f, dt, this.bounds, this.rng);
    for (const b of this.bubbles) updateBubble(b, dt, this.bounds, this.rng);
  }

  /** Draws one frame. Without a camera it shows an empty tank. */
  draw(ctx: CanvasRenderingContext2D, video: HTMLVideoElement | null, time: number): void {
    const { width, height } = this.bounds;
    const hasVideo = this.drawBackground(ctx, video, width, height);
    if (hasVideo) gradeVideo(ctx, width, height);

    this.far.paint((layer) => {
      for (const f of this.fish) if (f.depth === "far") drawFish(layer, f, time);
    });
    this.far.render(ctx);

    for (const b of this.bubbles) drawBubble(ctx, b, time);

    this.near.paint((layer) => {
      for (const f of this.fish) if (f.depth === "near") drawFish(layer, f, time);
    });
    this.near.render(ctx);

    drawGlass(ctx, this.smudges, width, height);
  }

  private drawBackground(
    ctx: CanvasRenderingContext2D,
    video: HTMLVideoElement | null,
    width: number,
    height: number,
  ): boolean {
    if (video && video.videoWidth > 0) {
      const crop = coverCrop(video.videoWidth, video.videoHeight, width, height);
      ctx.save();
      // Mirror, like looking into a mirror or a selfie camera.
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);
      ctx.restore();
      return true;
    }
    const water = ctx.createLinearGradient(0, 0, 0, height);
    water.addColorStop(0, "rgb(32, 58, 52)");
    water.addColorStop(1, "rgb(10, 22, 20)");
    ctx.fillStyle = water;
    ctx.fillRect(0, 0, width, height);
    return false;
  }
}
