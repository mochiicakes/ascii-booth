export const RAMP = " .:-=+*#%@";
// no space: fish and bubbles should never turn into a gap
export const SOLID_RAMP = ".:-=+*#%@";

// black/white stretch a narrow brightness band over the whole ramp.
// Orange is only mid-bright, so unstretched a goldfish is all `*`.
export function lumToChar(
  r: number,
  g: number,
  b: number,
  ramp = RAMP,
  black = 0,
  white = 1,
): string {
  let lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (white > black) lum = (lum - black) / (white - black);
  lum = Math.min(1, Math.max(0, lum));
  return ramp.charAt(Math.round(lum * (ramp.length - 1)));
}

export interface Cell {
  col: number;
  row: number;
  char: string;
  r: number;
  g: number;
  b: number;
  alpha: number;
}

// One pixel in, one character cell out.
export function pixelsToCells(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  ramp = SOLID_RAMP,
  minAlpha = 24,
  black = 0,
  white = 1,
): Cell[] {
  const cells: Cell[] = [];
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const i = (row * width + col) * 4;
      const a = data[i + 3];
      if (a < minAlpha) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const char = lumToChar(r, g, b, ramp, black, white);
      cells.push({ col, row, char, r, g, b, alpha: a / 255 });
    }
  }
  return cells;
}
