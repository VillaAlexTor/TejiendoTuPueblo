import { chromium, expect } from "@playwright/test";

const browser = await chromium.launch(
  process.platform === "win32" ? { channel: "msedge" } : {},
);
const base =
  (process.env.DUEL_TEST_URL ?? "http://127.0.0.1:5173/") + "?preview=";
const rounds = [
  { preview: "beast-ready", damage: "hit", wrong: [0, 2, 0] },
  { preview: "beast-shield", damage: "backlash", wrong: [2, 0, 2] },
  { preview: "beast-final", damage: "overwrite", wrong: [0, 1, 0] },
];
const errors = [];
const watch = (page) =>
  page.on("pageerror", (error) => errors.push(error.message));
const skip = (page) =>
  page.locator(".duel__media-controls button").last().click();
const hearts = (page, side) =>
  page.locator(`.duel__lives--${side} svg[data-full="true"]`);

try {
  for (const [index, { preview, damage, wrong }] of rounds.entries()) {
    const page = await browser.newPage();
    watch(page);
    await page.goto(base + preview);
    if (index === 0) await page.locator(".beast-collapse__fight").click();
    if (index === 2) await page.locator(".duel__decision button").click();
    for (const [attempt, option] of wrong.entries()) {
      await skip(page);
      await page.locator(".duel__options button").nth(option).click();
      await expect(hearts(page, "hero")).toHaveCount(2 - attempt);
      await expect(hearts(page, "boss")).toHaveCount(3 - index);
      if (attempt < 2) {
        await expect(page.locator(".duel__stage video")).toHaveAttribute(
          "src",
          `/assets/video/duel-${damage}.mp4`,
        );
        await skip(page);
        await page.locator(".duel__decision button").click();
      }
    }
    const fall = page.locator(".duel__defeat video");
    const result = page.locator(".duel__defeat-result");
    await expect(fall).toHaveAttribute("src", "/assets/video/duel-defeat.mp4");
    await expect(result.locator("button")).toHaveCount(0);
    await expect
      .poll(() => fall.evaluate((v) => v.currentTime))
      .toBeGreaterThan(0);
    await expect(
      result.getByRole("heading", { name: "You Lose" }),
    ).toBeFocused();
    await expect(result.getByRole("button")).toHaveCount(1);
    await page
      .locator(".beast-collapse")
      .getByRole("button", { name: "ES", exact: true })
      .click();
    await expect(result.getByRole("heading")).toHaveText("Perdiste");
    await result
      .getByRole("button", { name: "Volver al inicio de la pelea" })
      .press("Enter");
    const fight = page.locator(".beast-collapse--ready .beast-collapse__fight");
    await expect(fight).toBeFocused();
    await fight.press("Enter");
    await expect(page.locator(".duel__hud h2")).toHaveText("Ronda 1");
    await expect(hearts(page, "hero")).toHaveCount(3);
    await expect(hearts(page, "boss")).toHaveCount(3);
    await page.close();
  }

  for (const reduced of [true, false]) {
    const page = await browser.newPage({
      reducedMotion: reduced ? "reduce" : "no-preference",
      viewport: { width: 390, height: 780 },
    });
    watch(page);
    let requests = 0;
    await page.route("**/duel-defeat.mp4", async (route) => {
      requests++;
      await route.abort();
    });
    await page.goto(base + "beast-defeat");
    await page.locator(".duel__options button").first().click();
    await expect(page.locator(".duel__defeat-result button")).toBeInViewport();
    await expect(page.locator(".duel__defeat > img")).toHaveJSProperty(
      "naturalWidth",
      1280,
    );
    await expect(page.locator(".duel__defeat video")).toHaveCount(0);
    expect(requests).toBe(reduced ? 0 : 1);
    await page.close();
  }
  const stalled = await browser.newPage();
  watch(stalled);
  // Hold the media request open to model a connection that never delivers a frame.
  await stalled.route("**/duel-defeat.mp4", () => {});
  const startPoster = stalled.waitForResponse("**/duel-defeat-start.webp");
  await stalled.goto(base + "beast-defeat");
  expect((await startPoster).ok()).toBe(true);
  await stalled.locator(".duel__options button").first().click();
  await expect(stalled.locator(".duel__defeat video")).toHaveAttribute(
    "poster",
    "/assets/video/duel-defeat-start.webp",
  );
  await expect(stalled.locator(".duel__defeat-result button")).toBeVisible();
  await stalled.close();
  expect(errors).toEqual([]);
  console.log(
    "Passed all three defeats, keyboard retries, both languages, reduced motion and video fallbacks.",
  );
} finally {
  await browser.close();
}
