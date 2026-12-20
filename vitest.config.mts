import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": `${import.meta.dirname}/src` } }, // the same "@" as in tsconfig.json
  test: { include: ["tests/*.test.ts"] }, // the *.spec.ts files belong to Playwright
});
