import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const edgePath =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const outputDir = path.resolve("..", ".impeccable", "review");
const frames = [
  { name: "entry-180.png", delay: 180 },
  { name: "entry-600.png", delay: 600 },
  { name: "entry-1000.png", delay: 1000 },
  { name: "entry-1220.png", delay: 1220 },
];

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: edgePath,
  headless: true,
});

for (const frame of frames) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("http://127.0.0.1:5173/?play", {
    waitUntil: "domcontentloaded",
  });
  await page.evaluate(() => document.fonts.ready);
  await page
    .getByRole("button", { name: "Entrar por la puerta" })
    .click({ force: true });
  await page.waitForTimeout(frame.delay);
  await page.screenshot({ path: path.join(outputDir, frame.name) });
  await page.close();
}

await browser.close();
