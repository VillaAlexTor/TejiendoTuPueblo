import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const edgePath =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const outputDir = path.resolve("..", ".impeccable", "review");
const targets = [
  { name: "presentation-desktop.png", width: 1440, height: 900 },
  { name: "presentation-mobile.png", width: 390, height: 844 },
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
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Entrar por la puerta" })
    .click({ force: true });
  await page.locator(".presentation-screen").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(450);
  await page.screenshot({
    path: path.join(outputDir, target.name),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Siguiente" }).click();
  await page.getByRole("heading", { name: "¿Qué es este juego?" }).waitFor();
  await page.keyboard.press("ArrowRight");
  await page.getByRole("button", { name: "Ir a cómo se juega" }).click();
  await page
    .getByRole("heading", { name: "¿Cómo vas a protegerlo?" })
    .waitFor();
  await page.getByRole("button", { name: "Entrar al pueblo" }).click();
  await page.locator(".game-preview").waitFor();
  await page.close();
}

await browser.close();
