import { pixelsToCells, SOLID_RAMP } from "./ascii";

/** Monospace glyphs are about 0.6 times as wide as they are tall. */
const GLYPH_ASPECT = 0.6;

/**
 * One depth layer drawn as ASCII.
 * Shapes are drawn in screen pixels onto a tiny hidden canvas with one pixel per
 * character cell; each pixel then becomes one colored character on screen.
 */
export class AsciiLayer {
  readonly cellH: number;
  readonly cellW: number;
  private readonly buffer: CanvasRenderingContext2D;
  private readonly opacity: number;
  private cols = 0;
  private rows = 0;

  constructor(cellSize: number, opacity: number) {
    this.opacity = opacity;
    this.cellH = cellSize;
    this.cellW = Math.max(1, Math.round(cellSize * GLYPH_ASPECT));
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

  /** Clears the hidden canvas and lets `draw` paint shapes on it in screen pixels. */
  paint(draw: (ctx: CanvasRenderingContext2D) => void): void {
    const ctx = this.buffer;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.cols, this.rows);
    ctx.setTransform(1 / this.cellW, 0, 0, 1 / this.cellH, 0, 0);
    draw(ctx);
  }

  /** Draws the painted shapes onto the target as characters. */
  render(target: CanvasRenderingContext2D): void {
    if (this.cols === 0 || this.rows === 0) return;
    const { data } = this.buffer.getImageData(0, 0, this.cols, this.rows);
    // Goldfish colors sit between about 0.3 and 0.85 brightness; stretch that band.
    const cells = pixelsToCells(data, this.cols, this.rows, SOLID_RAMP, 24, 0.3, 0.85);

    target.save();
    target.font = `bold ${this.cellH}px ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace`;
    target.textBaseline = "top";
    for (const cell of cells) {
      target.globalAlpha = cell.alpha * this.opacity;
      target.fillStyle = `rgb(${cell.r},${cell.g},${cell.b})`;
      target.fillText(cell.char, cell.col * this.cellW, cell.row * this.cellH);
    }
    target.restore();
  }
}
