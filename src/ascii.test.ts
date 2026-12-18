import { describe, expect, it } from "vitest";
import { lumToChar, pixelsToCells, RAMP, SOLID_RAMP } from "./ascii";

describe("lumToChar", () => {
  it("maps black to the first character", () => {
    expect(lumToChar(0, 0, 0)).toBe(RAMP.charAt(0));
  });

  it("maps white to the last character", () => {
    expect(lumToChar(255, 255, 255)).toBe(RAMP.charAt(RAMP.length - 1));
  });

  it("weights green brighter than blue", () => {
    expect(RAMP.indexOf(lumToChar(0, 255, 0))).toBeGreaterThan(RAMP.indexOf(lumToChar(0, 0, 255)));
  });

  it("clamps values outside 0-255", () => {
    expect(lumToChar(999, 999, 999)).toBe(RAMP.charAt(RAMP.length - 1));
    expect(lumToChar(-5, -5, -5)).toBe(RAMP.charAt(0));
  });

  it("stretches a narrow brightness band over the whole ramp", () => {
    // Mid grey is about 0.5 brightness: plain mapping gives a middle character,
    // but with the band set to 0.3-0.5 it becomes the brightest one.
    expect(lumToChar(128, 128, 128)).not.toBe("@");
    expect(lumToChar(128, 128, 128, RAMP, 0.3, 0.5)).toBe("@");
    expect(lumToChar(60, 60, 60, RAMP, 0.3, 0.5)).toBe(" ");
  });

  it("ignores a band where white is not above black", () => {
    expect(lumToChar(255, 255, 255, RAMP, 0.5, 0.5)).toBe("@");
  });

  it("uses a custom ramp", () => {
    expect(lumToChar(255, 255, 255, "ab")).toBe("b");
  });
});

describe("pixelsToCells", () => {
  // 2x2 image: transparent, black, white, faint.
  const data = new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 255, 255, 255, 255, 128, 255, 0, 0, 10]);

  it("skips pixels below the alpha threshold", () => {
    const cells = pixelsToCells(data, 2, 2);
    expect(cells.map((c) => [c.col, c.row])).toEqual([
      [1, 0],
      [0, 1],
    ]);
  });

  it("keeps dark but opaque pixels visible", () => {
    const [black] = pixelsToCells(data, 2, 2);
    expect(black?.char).toBe(SOLID_RAMP.charAt(0));
    expect(black?.char).not.toBe(" ");
  });

  it("keeps the pixel color and opacity", () => {
    const white = pixelsToCells(data, 2, 2)[1];
    expect(white).toMatchObject({ char: "@", r: 255, g: 255, b: 255 });
    expect(white?.alpha).toBeCloseTo(128 / 255);
  });

  it("returns nothing for an empty image", () => {
    expect(pixelsToCells(new Uint8ClampedArray(0), 0, 0)).toEqual([]);
  });
});
