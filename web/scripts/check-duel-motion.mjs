import { chromium, expect } from "@playwright/test";

const browser = await chromium.launch(
  process.platform === "win32" ? { channel: "msedge" } : {},
);
const base = "http://127.0.0.1:5173/?preview=";
const rounds = [
  ["attack", 1, "counter"],
  ["shield", 2, "shatter"],
  ["eclipse", 0, "restore"],
];
const errors = [];
const watch = (page) =>
  page.on("pageerror", (error) => errors.push(error.message));

try {
  for (const viewport of [
    { width: 1366, height: 820 },
    { width: 390, height: 780 },
    { width: 360, height: 640 },
  ]) {
    const page = await browser.newPage({
      viewport,
      reducedMotion: "no-preference",
    });
    watch(page);
    await page.goto(base + "beast-ready");
    await page.locator(".beast-collapse__fight").click();
    const stage = page.locator(".duel__stage");
    const skip = () =>
      page.locator(".duel__media-controls button").last().click();
    const playing = stage.locator(".duel__loop");
    const motion = stage.locator(".duel__motion");
    const options = page.locator(".duel__options button");
    for (const [film, correct, response] of rounds) {
      // Exercise the actual end event, including a device where play needs a gesture.
      const attack = stage.locator("video");
      await expect
        .poll(() => attack.evaluate((v) => v.readyState))
        .toBeGreaterThan(0);
      await attack.evaluate(async (v) => {
        v.currentTime = v.duration - 0.2;
        await v.play();
      });
      await expect(playing).toHaveAttribute(
        "src",
        `/assets/video/duel-${film}-hold.mp4`,
      );
      await expect(playing).toHaveJSProperty("muted", true);
      await expect(playing).toHaveJSProperty("loop", true);
      await expect(page.locator("#defense-question")).toBeFocused();
      await expect(options).toHaveCount(3);
      await expect(options.last()).toBeInViewport();
      if (film !== "attack")
        await expect(stage.locator(".duel__reading")).toBeVisible();
      await expect
        .poll(() => playing.evaluate((v) => v.currentTime))
        .toBeGreaterThan(0.2);
      await motion.press("Enter");
      await expect(playing).toHaveJSProperty("paused", true);
      const position = await playing.evaluate((v) => v.currentTime);
      await page
        .locator(".beast-collapse")
        .getByRole("button", { name: "ES", exact: true })
        .click();
      await expect(motion).toHaveAccessibleName(
        "Reanudar la animación de la batalla",
      );
      if (viewport.width <= 660 && film !== "attack") {
        const clue = await stage.locator(".duel__reading").boundingBox();
        const surface = await playing.boundingBox();
        expect(clue.y + clue.height).toBeLessThanOrEqual(surface.y + 1);
        await expect(options.last()).toBeInViewport({ ratio: 0.99 });
      }
      expect(await playing.evaluate((v) => v.currentTime)).toBe(position);
      await playing.evaluate((v) => {
        v.currentTime = v.duration - 0.18;
      });
      await motion.press("Enter");
      await expect
        .poll(() => playing.evaluate((v) => v.currentTime))
        .toBeLessThan(3);
      await expect(playing).toHaveJSProperty("paused", false);
      await expect(options).toHaveCount(3);
      await expect(
        page.locator(".duel__lives--hero [data-full=true]"),
      ).toHaveCount(3);
      await options.nth(correct).press("Enter");
      await expect(playing).toHaveCount(0);
      await expect(stage.locator("video")).toHaveAttribute(
        "src",
        `/assets/video/duel-${response}.mp4`,
      );
      await skip();
      if (film !== "eclipse")
        await page.locator(".duel__decision button").click();
    }
    await page.close();
  }

  const fallback = await browser.newPage({ reducedMotion: "reduce" });
  watch(fallback);
  let requests = 0;
  await fallback.route("**/*-hold.mp4", async (route) => {
    requests++;
    await route.abort();
  });
  await fallback.goto(base + "beast-defeat");
  const poster = fallback.locator(".duel__stage img");
  await expect(poster).toHaveJSProperty("naturalWidth", 1920);
  expect(requests).toBe(0);
  await fallback.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => requests).toBeGreaterThan(0);
  await expect(poster).toHaveJSProperty("naturalWidth", 1920);
  await fallback.locator(".duel__options button").first().click();
  await expect(fallback.locator(".duel__stage video")).toHaveAttribute(
    "src",
    /duel-restore.mp4$/,
  );
  await fallback.close();
  expect(errors).toEqual([]);
  console.log(
    "Three looping decisions, pause, replay, branching, keyboard, ES/EN, desktop, mobile and fallbacks passed.",
  );
} finally {
  await browser.close();
}
