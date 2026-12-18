import { describe, expect, it } from "vitest";
import { coverCrop } from "./layout";

describe("coverCrop", () => {
  it("crops the sides of a wide source for a tall target", () => {
    expect(coverCrop(1920, 1080, 1080, 1920)).toEqual({
      sx: (1920 - 1080 * (1080 / 1920)) / 2,
      sy: 0,
      sw: 1080 * (1080 / 1920),
      sh: 1080,
    });
  });

  it("crops the top and bottom of a tall source for a wide target", () => {
    const crop = coverCrop(1000, 2000, 2000, 1000);
    expect(crop).toEqual({ sx: 0, sy: 750, sw: 1000, sh: 500 });
  });

  it("uses the whole source when the shapes match", () => {
    expect(coverCrop(1280, 720, 1920, 1080)).toEqual({ sx: 0, sy: 0, sw: 1280, sh: 720 });
  });

  it("returns an empty crop for zero sizes", () => {
    expect(coverCrop(0, 720, 1920, 1080)).toEqual({ sx: 0, sy: 0, sw: 0, sh: 0 });
  });
});
