import { describe, expect, it } from "vitest";
import { lumToChar, RAMP } from "./ascii";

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

  it("uses a custom ramp", () => {
    expect(lumToChar(255, 255, 255, "ab")).toBe("b");
  });
});
