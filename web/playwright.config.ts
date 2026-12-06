import { defineConfig, devices } from "@playwright/test";

const basePath = "/TejiendoTuPueblo/";
export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.pw.ts",
  timeout: 120_000,
  expect: { timeout: 12_000 },
  workers: 1,
  use: {
    actionTimeout: 15_000,
    channel: process.platform === "win32" ? "msedge" : undefined,
    baseURL: "http://127.0.0.1:4175" + basePath,
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "npm run preview:campaign",
    url: "http://127.0.0.1:4175" + basePath,
    reuseExistingServer: !process.env.CI,
    timeout: 25_000,
  },
});
