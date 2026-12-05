import { chromium, expect } from "@playwright/test";

const browser = await chromium.launch(
  process.platform === "win32" ? { channel: "msedge" } : {},
);
const portrait = { width: 390, height: 780 };
const landscape = { width: 810, height: 390 };

try {
  const page = await browser.newPage({
    viewport: portrait,
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await page.goto("http://127.0.0.1:5173/?preview=beast-ending");
  await page.getByRole("button", { name: "Unlock the village" }).click();
  const ending = page.locator(".village-ending");
  const video = ending.locator("video");
  const canvas = page.locator(".game-canvas canvas");

  await expect.poll(() => video.evaluate((v) => v.videoWidth)).toBe(1080);
  await expect(video).toHaveJSProperty("paused", true);
  await video.evaluate((v) => {
    v.currentTime = 3.2;
  });

  // The film and the village underneath must both follow every rotation.
  for (const viewport of [landscape, portrait]) {
    await page.setViewportSize(viewport);
    const expectedWidth = viewport === portrait ? 1080 : 1920;
    await expect
      .poll(() => video.evaluate((v) => v.videoWidth))
      .toBe(expectedWidth);
    await expect
      .poll(() => video.evaluate((v) => v.currentTime))
      .toBeCloseTo(3.2, 1);
    await expect(video).toHaveJSProperty("paused", true);
    await expect
      .poll(() => canvas.evaluate((c) => [c.width, c.height]))
      .toEqual([viewport.width, viewport.height]);
  }

  await ending.getByRole("button", { name: "Skip clip" }).click();
  const greeting = ending.locator(".village-ending__greeting");
  await expect(greeting).toContainText("Elio");
  await expect(ending.locator("audio")).toHaveJSProperty("paused", true);
  await ending.getByRole("button", { name: "ES", exact: true }).click();
  await expect(greeting).toContainText("te guardé un sitio");
  await expect
    .poll(() => ending.locator("audio").evaluate((a) => a.currentTime), {
      timeout: 10_000,
    })
    .toBeGreaterThan(0);
  await ending
    .getByRole("button", { name: "Seguir explorando" })
    .click({ timeout: 10_000 });
  await expect(ending).toHaveCount(0);
  console.log(
    "Ending passed: both film cuts, village resizing, bilingual greeting and fanfare.",
  );
} finally {
  await browser.close();
}
