import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const edgePath =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const outputDir = path.resolve("..", ".impeccable", "review");
const targets = [
  {
    name: "presentation-desktop.png",
    walkName: "presentation-walk-desktop.png",
    historyName: "presentation-history-desktop.png",
    width: 1440,
    height: 900,
  },
  {
    name: "presentation-mobile.png",
    walkName: "presentation-walk-mobile.png",
    historyName: "presentation-history-mobile.png",
    width: 390,
    height: 844,
  },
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
  const defaultLanguage = await page.locator("html").getAttribute("lang");
  if (defaultLanguage !== "en") {
    throw new Error(`Expected English by default, received ${defaultLanguage}`);
  }
  await page
    .getByRole("button", { name: "Enter through the door" })
    .click({ force: true });
  await page.locator(".presentation-screen").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(450);
  await page.screenshot({
    path: path.join(outputDir, target.name),
    fullPage: true,
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForTimeout(950);
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(260);
  const alternateAnimation = await page
    .locator(".presentation-character__frame--alternate")
    .evaluate((element) => getComputedStyle(element).animationName);
  if (alternateAnimation !== "presentation-step-alternate") {
    throw new Error(`Walk cycle did not start: ${alternateAnimation}`);
  }
  await page.screenshot({
    path: path.join(outputDir, target.walkName),
    fullPage: true,
  });
  await page.waitForTimeout(600);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Next" }).click();
  await page
    .getByRole("heading", { name: "What is this game about?" })
    .waitFor();
  await page.getByRole("button", { name: "Go to why it exists" }).click();
  await page
    .getByText(
      "Because protecting digital life goes far beyond avoiding scams: it also means securing accounts, passwords, devices, networks, payments, and trusted relationships.",
    )
    .waitFor();
  await page.getByRole("button", { name: "Go to how to play" }).click();
  await page
    .getByRole("heading", { name: "How will you protect it?" })
    .waitFor();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("heading", { name: "The village story" }).waitFor();
  await page.screenshot({
    path: path.join(outputDir, target.historyName),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Enter the village" })
    .click({ force: true });
  await page.locator(".game-preview").waitFor();
  await page.close();
}

await browser.close();
