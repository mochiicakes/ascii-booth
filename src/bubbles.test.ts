import { describe, expect, it } from "vitest";
import { bubbleChar, createBubble, updateBubble } from "./bubbles";
import { createRng } from "./random";

const bounds = { width: 800, height: 600 };

describe("bubbles", () => {
  it("rise over time", () => {
    const rng = createRng(1);
    const bubble = createBubble(rng, bounds);
    bubble.y = 300;
    updateBubble(bubble, 0.5, bounds, rng);
    expect(bubble.y).toBeLessThan(300);
  });

  it("start again at the bottom after leaving the top", () => {
    const rng = createRng(2);
    const bubble = createBubble(rng, bounds);
    bubble.y = -100;
    updateBubble(bubble, 0.01, bounds, rng);
    expect(bubble.y).toBeGreaterThan(bounds.height);
  });

  it("use dots for small bubbles and rings for big ones", () => {
    expect(bubbleChar(8)).toBe(".");
    expect(bubbleChar(26)).toBe("O");
    expect(bubbleChar(2)).toBe(".");
  });
});
