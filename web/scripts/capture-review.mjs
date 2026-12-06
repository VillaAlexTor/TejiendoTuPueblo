import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const edgePath =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const outputDir = path.resolve("..", ".impeccable", "review");
const targets = [
  { name: "desktop.png", width: 1440, height: 900 },
  { name: "mobile.png", width: 390, height: 844 },
  { name: "hero-repro.png", width: 1672, height: 941 },
];

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: edgePath,
  headless: true,
});

for (const target of targets) {
  const page = await browser.newPage({
    viewport: { width: target.width, height: target.height },
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://127.0.0.1:5173/?play", { waitUntil: "networkidle" });
  await page.screenshot({
    path: path.join(outputDir, target.name),
    fullPage: true,
  });
  await page.close();
}

await browser.close();
