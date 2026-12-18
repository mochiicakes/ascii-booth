import { describe, expect, it } from "vitest";
import { photoFileName } from "./capture";

describe("photoFileName", () => {
  it("uses the local date and time with zero padding", () => {
    expect(photoFileName(new Date(2026, 0, 5, 4, 7, 9))).toBe("ascii-booth-2026-01-05-040709.png");
  });

  it("handles the end of the year", () => {
    expect(photoFileName(new Date(2026, 11, 31, 23, 59, 59))).toBe(
      "ascii-booth-2026-12-31-235959.png",
    );
  });
});
