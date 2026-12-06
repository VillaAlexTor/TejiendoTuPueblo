import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const edgePath =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const outputDir = path.resolve("..", ".impeccable", "review");
const allTargets = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];
const captureTarget = process.env.CAPTURE_TARGET;
const targets = captureTarget
  ? allTargets.filter((target) => target.name === captureTarget)
  : allTargets;

const completedFirstThread = JSON.stringify({
  version: 3,
  state: {
    phase: "complete",
    activeFile: "drafts/green-thread.txt",
    openedFiles: [
      "page",
      "index.html",
      "style.css",
      "robots.txt",
      "drafts/green-thread.txt",
    ],
    collectedFragments: ["client", "side", "public"],
    hintLevel: 0,
    pathStatus: "idle",
    inspectorOpen: true,
  },
});

async function enterVillage(page) {
  await page
    .getByRole("button", { name: "Enter through the door" })
    .click({ force: true });
  await page.locator(".presentation-screen").waitFor();
  await page.getByRole("button", { name: "Go to how to play" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page
    .getByRole("button", { name: "Enter the village" })
    .click({ force: true });
  await page.locator(".game-canvas canvas").waitFor();
  await page.getByText("Restore the second thread").waitFor();
}

async function walkToMintHouse(page) {
  await page.keyboard.down("KeyS");
  await page.waitForTimeout(5700);
  await page.keyboard.up("KeyS");
  await page.keyboard.down("KeyD");
  await page.waitForTimeout(6500);
  await page.keyboard.up("KeyD");
}

async function completeSecondThread(page, suffix) {
  await page
    .getByRole("heading", { name: "Thread 2 — The Borrowed Label" })
    .waitFor();
  const worldIsInert = await page
    .locator(".game-preview__world")
    .evaluate((element) => element.inert);
  if (!worldIsInert)
    throw new Error(`Village remained interactive at ${suffix}`);

  await page.screenshot({
    path: path.join(outputDir, `second-lesson-${suffix}.png`),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Open the pantry page" }).click();
  const pantryPage = page.locator(".pantry-page");
  if ((await page.locator(".developer-tools").count()) !== 0) {
    throw new Error(`DevTools opened before Inspect at ${suffix}`);
  }
  await pantryPage.click({ button: "right" });
  await page.getByRole("menuitem", { name: "Inspect" }).click();
  const elementsTab = page.getByRole("tab", { name: "Elements" });
  await elementsTab.waitFor();
  await page.getByRole("button", { name: "Close Developer Tools" }).click();
  const closeFocus = await pantryPage.evaluate(
    (element) => document.activeElement === element,
  );
  if (!closeFocus) {
    throw new Error(
      `Closing DevTools did not restore pantry focus at ${suffix}`,
    );
  }
  await page.keyboard.press("Shift+F10");
  await page.getByRole("menu").waitFor();
  await page.keyboard.press("Enter");
  await elementsTab.waitFor();
  await page.getByRole("tab", { name: "Application" }).click();
  await page.getByRole("button", { name: "Cookies", exact: true }).click();
  await page
    .getByRole("button", { name: "https://pantry.village", exact: true })
    .click();
  await page
    .getByRole("button", { name: "village_session", exact: true })
    .click();
  await page.screenshot({
    path: path.join(outputDir, `${suffix}.png`),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Decode Base64" }).click();
  const editor = page.getByLabel("Edit the JSON session");
  await editor.fill('{"user":"weaver","role":"admin"}');
  await page.getByRole("button", { name: "Encode and save cookie" }).click();
  await page.getByRole("button", { name: "Refresh fictional page" }).click();
  await page.getByRole("heading", { name: "Second thread restored" }).waitFor();
  await page.screenshot({
    path: path.join(outputDir, `second-success-${suffix}.png`),
    fullPage: true,
  });
}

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
  await page.addInitScript(
    ({ firstThread }) => {
      window.localStorage.setItem(
        "tejiendo-tu-pueblo:first-thread:v1",
        firstThread,
      );
      window.localStorage.removeItem("tejiendo-tu-pueblo:second-thread:v1");
    },
    { firstThread: completedFirstThread },
  );
  await page.goto("http://127.0.0.1:5173/?play", { waitUntil: "networkidle" });
  await enterVillage(page);
  await page.waitForTimeout(500);
  await page.screenshot({
    path: path.join(outputDir, `second-map-${target.name}.png`),
    fullPage: true,
  });
  await walkToMintHouse(page);
  await completeSecondThread(page, target.name);
  await page.close();
}

await browser.close();
