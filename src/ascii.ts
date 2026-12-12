/** Characters from darkest to brightest. */
export const RAMP = " .:-=+*#%@";

/**
 * Picks the character for one cell from its color.
 * Uses perceived brightness (Rec. 601 weights), so green counts more than blue.
 */
export function lumToChar(r: number, g: number, b: number, ramp: string = RAMP): string {
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const clamped = Math.min(1, Math.max(0, lum));
  return ramp.charAt(Math.round(clamped * (ramp.length - 1)));
}
