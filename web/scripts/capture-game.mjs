import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const edgePath =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const outputDir = path.resolve("..", ".impeccable", "review");
const targets = [
  { name: "game-desktop.png", width: 1440, height: 900 },
  { name: "game-mobile.png", width: 390, height: 844 },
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
    .getByRole("button", { name: "Enter through the door" })
    .click({ force: true });
  await page.locator(".presentation-screen").waitFor();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Go to why it exists" }).click();
  await page.getByRole("button", { name: "Go to how to play" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page
    .getByRole("button", { name: "Enter the village" })
    .click({ force: true });
  await page.locator(".game-preview").waitFor();
  await page.locator(".game-canvas canvas").waitFor();
  await page.getByText("Restore the first thread").waitFor();
  await page.waitForTimeout(750);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  if (overflow) throw new Error(`Horizontal overflow at ${target.width}px`);

  await page.screenshot({
    path: path.join(outputDir, target.name),
    fullPage: true,
  });

  const beforeMove = await page.locator(".game-canvas").screenshot();
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(260);
  await page.keyboard.up("ArrowRight");
  await page.waitForTimeout(80);
  const afterMove = await page.locator(".game-canvas").screenshot();
  if (Buffer.compare(beforeMove, afterMove) === 0) {
    throw new Error(
      `Keyboard movement did not change the scene at ${target.width}px`,
    );
  }

  if (target.name === "game-desktop.png") {
    await page.keyboard.down("KeyA");
    await page.waitForTimeout(7200);
    await page.keyboard.up("KeyA");
    await page.keyboard.down("KeyS");
    await page.waitForTimeout(4300);
    await page.keyboard.up("KeyS");
    await page.keyboard.down("KeyD");
    await page.waitForTimeout(800);
    await page.keyboard.up("KeyD");
    await page.getByRole("dialog", { name: "Mission 1 unlocked" }).waitFor();
    await page.screenshot({
      path: path.join(outputDir, "game-first-mission.png"),
      fullPage: true,
    });
  }
  await page.close();
}

await browser.close();
