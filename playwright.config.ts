import { defineConfig } from "@playwright/test";
export default defineConfig({
  fullyParallel: true,
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  timeout: 60000,
  expect: { timeout: 4000 },
  use: {
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    baseURL: "http://127.0.0.1:4174",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4174 --strictPort",
    url: "http://127.0.0.1:4174",
    reuseExistingServer: true,
  },
});
