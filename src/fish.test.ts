import { describe, expect, it } from "vitest";
import { angleDiff, createFish, updateFish } from "./fish";
import { createRng } from "./random";

const bounds = { width: 1280, height: 720 };

describe("createFish", () => {
  it("makes near fish bigger than far fish", () => {
    const rng = createRng(1);
    const far = Array.from({ length: 50 }, () => createFish(rng, bounds, "far"));
    const near = Array.from({ length: 50 }, () => createFish(rng, bounds, "near"));
    const biggestFar = Math.max(...far.map((f) => f.length));
    const smallestNear = Math.min(...near.map((f) => f.length));
    expect(smallestNear).toBeGreaterThan(biggestFar);
  });

  it("starts inside the tank", () => {
    const fish = createFish(createRng(2), bounds, "far");
    expect(fish.x).toBeGreaterThanOrEqual(0);
    expect(fish.x).toBeLessThanOrEqual(bounds.width);
    expect(fish.y).toBeGreaterThanOrEqual(0);
    expect(fish.y).toBeLessThanOrEqual(bounds.height);
  });
});

describe("angleDiff", () => {
  it("takes the short way around", () => {
    expect(angleDiff(Math.PI - 0.1, -Math.PI + 0.1)).toBeCloseTo(0.2);
    expect(angleDiff(0, Math.PI / 2)).toBeCloseTo(Math.PI / 2);
  });
});

describe("updateFish", () => {
  it("keeps fish near the tank over a long swim", () => {
    const rng = createRng(9);
    for (const depth of ["far", "near"] as const) {
      const fish = createFish(rng, bounds, depth);
      for (let step = 0; step < 60 * 120; step++) updateFish(fish, 1 / 60, bounds, rng);
      const slack = fish.length * 1.5;
      expect(fish.x).toBeGreaterThan(-slack);
      expect(fish.x).toBeLessThan(bounds.width + slack);
      expect(fish.y).toBeGreaterThan(-slack);
      expect(fish.y).toBeLessThan(bounds.height + slack);
    }
  });

  it("moves the fish forward", () => {
    const rng = createRng(4);
    const fish = createFish(rng, bounds, "far");
    fish.x = 640;
    fish.y = 360;
    fish.heading = 0;
    updateFish(fish, 0.1, bounds, rng);
    expect(fish.x).toBeGreaterThan(640);
  });

  it("does nothing when no time passes", () => {
    const rng = createRng(5);
    const fish = createFish(rng, bounds, "near");
    const before = { x: fish.x, y: fish.y };
    updateFish(fish, 0, bounds, rng);
    expect({ x: fish.x, y: fish.y }).toEqual(before);
  });
});
