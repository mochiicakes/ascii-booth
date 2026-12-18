import { describe, expect, it } from "vitest";
import { createRng, range } from "./random";

describe("createRng", () => {
  it("gives the same sequence for the same seed", () => {
    const a = createRng(42);
    const b = createRng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("gives different sequences for different seeds", () => {
    expect(createRng(1)()).not.toBe(createRng(2)());
  });

  it("stays between 0 and 1", () => {
    const rng = createRng(7);
    for (let i = 0; i < 1000; i++) {
      const n = rng();
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
    }
  });
});

describe("range", () => {
  it("stays between min and max", () => {
    const rng = createRng(3);
    for (let i = 0; i < 200; i++) {
      const n = range(rng, -5, 5);
      expect(n).toBeGreaterThanOrEqual(-5);
      expect(n).toBeLessThan(5);
    }
  });
});
