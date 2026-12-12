/** Characters from darkest to brightest. */
export const RAMP = " .:-=+*#%@";

/** Same ramp without the space, for cells that must stay visible (fish, bubbles). */
export const SOLID_RAMP = ".:-=+*#%@";

/**
 * Picks the character for one cell from its color.
 * Uses perceived brightness (Rec. 601 weights), so green counts more than blue.
 * `black` and `white` (0-1) stretch a narrow brightness band over the whole ramp:
 * an orange fish is only mid-bright, so without stretching it would be all one character.
 */
export function lumToChar(
  r: number,
  g: number,
  b: number,
  ramp: string = RAMP,
  black = 0,
  white = 1,
): string {
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const stretched = white > black ? (lum - black) / (white - black) : lum;
  const clamped = Math.min(1, Math.max(0, stretched));
  return ramp.charAt(Math.round(clamped * (ramp.length - 1)));
}

/** One character cell to draw. */
export interface Cell {
  col: number;
  row: number;
  char: string;
  r: number;
  g: number;
  b: number;
  /** Opacity from 0 to 1. */
  alpha: number;
}

/**
 * Turns RGBA pixels into character cells, one pixel per cell.
 * Pixels with alpha below minAlpha (0-255) are skipped, so empty space stays empty.
 */
export function pixelsToCells(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  ramp: string = SOLID_RAMP,
  minAlpha = 24,
  black = 0,
  white = 1,
): Cell[] {
  const cells: Cell[] = [];
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const i = (row * width + col) * 4;
      const a = data[i + 3] ?? 0;
      if (a < minAlpha) continue;
      const r = data[i] ?? 0;
      const g = data[i + 1] ?? 0;
      const b = data[i + 2] ?? 0;
      cells.push({
        col,
        row,
        char: lumToChar(r, g, b, ramp, black, white),
        r,
        g,
        b,
        alpha: a / 255,
      });
    }
  }
  return cells;
}
