import { pixelsToCells, SOLID_RAMP } from "./ascii";

// Rough width/height of a monospace glyph.
const GLYPH_ASPECT = 0.6;

// Fish are painted in screen coordinates onto a tiny canvas where one pixel is one
// character cell, then each pixel is drawn back as a colored glyph. Bigger cells
// read as closer and blurrier.
export class AsciiLayer {
  readonly cellW: number;
  readonly cellH: number;
  private readonly opacity: number;
  private readonly buffer: CanvasRenderingContext2D;
  private cols = 0;
  private rows = 0;

  constructor(cellSize: number, opacity: number) {
    this.cellH = cellSize;
    this.cellW = Math.max(1, Math.round(cellSize * GLYPH_ASPECT));
    this.opacity = opacity;
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("2D canvas not supported");
    this.buffer = ctx;
  }

  resize(width: number, height: number): void {
    this.cols = Math.ceil(width / this.cellW);
    this.rows = Math.ceil(height / this.cellH);
    this.buffer.canvas.width = this.cols;
    this.buffer.canvas.height = this.rows;
  }

  paint(draw: (ctx: CanvasRenderingContext2D) => void): void {
    const ctx = this.buffer;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.cols, this.rows);
    ctx.setTransform(1 / this.cellW, 0, 0, 1 / this.cellH, 0, 0);
    draw(ctx);
  }

  render(target: CanvasRenderingContext2D): void {
    if (!this.cols || !this.rows) return;
    const { data } = this.buffer.getImageData(0, 0, this.cols, this.rows);
    // goldfish colors land between ~0.3 and ~0.85 brightness
    const cells = pixelsToCells(data, this.cols, this.rows, SOLID_RAMP, 24, 0.3, 0.85);

    target.save();
    target.font = `bold ${this.cellH}px ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace`;
    target.textBaseline = "top";
    for (const c of cells) {
      target.globalAlpha = c.alpha * this.opacity;
      target.fillStyle = `rgb(${c.r},${c.g},${c.b})`;
      target.fillText(c.char, c.col * this.cellW, c.row * this.cellH);
    }
    target.restore();
  }
}
