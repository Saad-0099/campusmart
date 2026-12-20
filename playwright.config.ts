import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  timeout: 90_000, // the development server compiles each page on its first visit
  expect: { timeout: 30_000 },
  use: { baseURL: "http://localhost:3000", channel: "chrome" }, // uses the Chrome on this computer
  webServer: { command: "npm run dev", url: "http://localhost:3000/help", reuseExistingServer: true },
});
