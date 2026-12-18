import { defineConfig } from "vitest/config";
import vercel from "./vercel.json" with { type: "json" };

// `vite preview` sends the same headers as production, so the CSP can be tested locally.
const sitewide = vercel.headers.find((rule) => rule.source === "/(.*)");
const previewHeaders = Object.fromEntries(
  (sitewide?.headers ?? []).map(({ key, value }) => [key, value]),
);

export default defineConfig({
  preview: {
    headers: previewHeaders,
  },
  test: {
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      reporter: ["text", "html"],
    },
  },
});
