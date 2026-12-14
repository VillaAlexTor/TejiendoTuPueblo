import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("the GenHacks story and play invitation follow the cover", async ({
  page,
}) => {
  await page.goto("./");
  await expect(
    page.locator(".landing-hero + #genhacks + .landing-finale .landing-start"),
  ).toHaveAttribute("href", "?play");
  await page.locator(".landing-explore").click();
  await expect(page.locator("#mara-title")).toBeInViewport();
});

test("scroll uncovers the route in both directions and its stops also work with the keyboard", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./#journey");
  const journey = page.locator("#journey");
  await expect(journey).toHaveAttribute("data-layout", "scroll");
  await journey.evaluate((el) => {
    const stage = el.querySelector<HTMLElement>(".journey-stage")!;
    const top = parseFloat(getComputedStyle(stage).top);
    const start = window.scrollY + el.getBoundingClientRect().top - top;
    window.scrollTo({
      top: start + (el.clientHeight - stage.offsetHeight) * 0.28,
      behavior: "instant",
    });
  });
  const art = journey.locator(".journey-picture");
  await expect
    .poll(() =>
      art.evaluate((el) =>
        parseFloat(getComputedStyle(el).getPropertyValue("--wipe-1")),
      ),
    )
    .toBeGreaterThan(20);
  await expect(
    journey.getByRole("button", { name: /woven bridge/i }),
  ).toHaveAttribute("aria-current", "step");
  await journey.getByRole("button", { name: /duel/i }).focus();
  await page.keyboard.press("Enter");
  await expect(journey.getByRole("button", { name: /duel/i })).toHaveAttribute(
    "aria-current",
    "step",
  );
  await journey.getByRole("button", { name: /plaza/i }).click();
  await expect(journey.getByRole("button", { name: /plaza/i })).toHaveAttribute(
    "aria-current",
    "step",
  );
  await expect(page.locator(".landing-enter")).toBeInViewport();
});

test("reduced motion and a short viewport offer all three scenes without a scroll animation", async ({
  page,
}) => {
  await page.goto("./#journey");
  const journey = page.locator("#journey");
  await expect(journey).toHaveAttribute("data-layout", "direct");
  await page.getByRole("button", { name: "Español" }).click();
  await journey.getByRole("button", { name: /El duelo/ }).click();
  await expect(journey.getByRole("img")).toHaveAccessibleName(/Mordibyte/);
  await expect(journey.locator("figcaption")).toContainText("Tres corazones");
  await page.setViewportSize({ width: 640, height: 320 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(journey).toHaveAttribute("data-layout", "direct");
  await journey.getByRole("button", { name: /El puente tejido/ }).click();
  await expect(journey.locator("figcaption")).toContainText("martillo");
  await expect(page.locator(".landing-player video")).not.toHaveAttribute(
    "src",
    /.+/,
  );
});

test("the cover opens the saved game and keeps language and sound on back and reload", async ({
  page,
}) => {
  const visited: string[] = [];
  page.on("request", (request) => visited.push(request.url()));
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Weave Your Village",
  );
  await expect(page.locator(".landing-enter")).toBeInViewport();
  expect(
    visited.some((url) =>
      /\/assets\/(?:App-|phaser-|landing\/demo\.mp4)/.test(url),
    ),
  ).toBe(false);
  await page.getByRole("button", { name: "Español" }).click();
  const mute = page.locator(".landing-sound");
  await mute.click();
  await expect(mute).toHaveAttribute("aria-pressed", "true");
  // A returning player may already have visited the plaza.
  const key = "tejiendo-tu-pueblo:position:v1";
  const saved = JSON.stringify({ x: 1600, y: 1360 });
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key, value),
    [key, saved],
  );
  await page.getByRole("link", { name: "Ir al juego" }).click();
  await expect(page).toHaveURL(/\?play$/);
  await expect(page.locator(".door-entry")).toBeVisible();
  await expect(page.locator(".sound-toggle").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await page.reload();
  await expect(page.locator(".door-entry")).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe(
    saved,
  );
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Tejiendo tu Pueblo",
  );
  await expect(mute).toHaveAttribute("aria-pressed", "true");
});

test("changing language selects the narrated cut, its chapters, captions and script", async ({
  page,
}) => {
  await page.goto("./");
  const film = page.locator(".landing-player video");
  await expect(page.locator(".landing-length")).toHaveText("2:51");
  await expect(page.locator(".landing-watch small")).toHaveText("2:51");
  await page.getByRole("link", { name: /Watch the demo/ }).click();
  await expect
    .poll(() => film.evaluate((el: HTMLVideoElement) => el.currentTime))
    .toBeGreaterThan(0);
  await expect(film).toHaveJSProperty("paused", false);
  await expect(film).toHaveAttribute(
    "src",
    /\/demo\.mp4\?cut=villa-bilingual$/,
  );
  await expect(film).toHaveJSProperty("duration", 171);
  const englishDownload = page.waitForEvent("download");
  await page.getByRole("link", { name: "English video script" }).click();
  const english = await englishDownload;
  expect(english.suggestedFilename()).toMatch(/\.en\.md$/);
  const narration = await readFile((await english.path())!, "utf8");
  expect(narration).toContain("I’m Villa");
  expect(narration).toContain("Enter the game and free your village.");
  await expect
    .poll(() =>
      film.evaluate(
        (el: HTMLVideoElement) =>
          Array.from(el.textTracks).find((track) => track.mode === "showing")
            ?.language,
      ),
    )
    .toBe("en");
  await page.getByRole("button", { name: /1:25.*AI/ }).click();
  await expect
    .poll(() => film.evaluate((el: HTMLVideoElement) => el.currentTime))
    .toBeGreaterThanOrEqual(85.733);
  await page.getByRole("button", { name: "Español" }).click();
  await expect(film).toHaveAttribute(
    "src",
    /\/demo-es\.mp4\?cut=villa-bilingual$/,
  );
  await expect(film).toHaveJSProperty("duration", 171);
  await expect(film).toHaveJSProperty("paused", false);
  await expect(page.getByRole("button", { name: /1:25.*IA/ })).toHaveAttribute(
    "aria-current",
    "time",
  );
  await expect
    .poll(() =>
      film.evaluate((el: HTMLVideoElement) => {
        const track = Array.from(el.textTracks).find(
          (track) => track.mode === "showing",
        );
        return (
          track?.language === "es" &&
          (track.cues?.[0] as VTTCue | undefined)?.text.includes("estafa")
        );
      }),
    )
    .toBe(true);
  const mordibyte = page.getByRole("button", { name: /2:30.*Mordibyte/ });
  const village = page.getByRole("button", { name: /2:06.*retos/ });
  await village.click();
  await expect(village).toHaveAttribute("aria-current", "time");
  await mordibyte.click();
  await expect(mordibyte).toHaveAttribute("aria-current", "time");
  await expect
    .poll(() => film.evaluate((el: HTMLVideoElement) => el.currentTime))
    .toBeGreaterThanOrEqual(150.4);
  await page.locator(".landing-sound").click();
  await expect(film).toHaveJSProperty("muted", true);
  await film.evaluate((el: HTMLVideoElement) => {
    el.muted = false;
  });
  await expect(page.locator(".landing-sound")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Guion del video en español" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/\.es\.md$/);
  const path = await file.path();
  const script = await readFile(path!, "utf8");
  expect(script).toContain(
    "Soy Villa, estudiante y creador de Tejiendo tu Pueblo.",
  );
  expect(script).toContain("Entra al juego y libera a tu pueblo.");
  await film.evaluate((el: HTMLVideoElement) => {
    el.pause();
    el.currentTime = 158.5;
  });
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(film).toHaveAttribute(
    "src",
    /\/demo\.mp4\?cut=villa-bilingual$/,
  );
  await expect(film).toHaveJSProperty("paused", true);
  await expect
    .poll(() => film.evaluate((el: HTMLVideoElement) => el.currentTime))
    .toBeCloseTo(158.5, 1);
  await expect(
    page.getByRole("button", { name: /2:30.*Mordibyte/ }),
  ).toHaveAttribute("aria-current", "time");
  await page.getByRole("button", { name: "Español" }).click();
  await page.reload();
  await expect(page.locator(".landing-length")).toHaveText("2:51");
  await expect(page.locator(".landing-watch small")).toHaveText("2:51");
  await expect(film).not.toHaveAttribute("src", /.+/);
  await page.getByRole("button", { name: /0:00.*ciberseguridad/ }).click();
  await expect(film).toHaveAttribute(
    "src",
    /\/demo-es\.mp4\?cut=villa-bilingual$/,
  );
  await expect(film).toHaveJSProperty("paused", false);
});

test("the eight threads can be explored with a pointer and keyboard", async ({
  page,
}) => {
  await page.goto("./#threads");
  await expect(
    page.getByRole("heading", { name: "Follow a thread" }),
  ).toBeInViewport();
  const sixth = page.getByRole("tab", { name: /^Thread 6 / });
  await sixth.click();
  await expect(page.getByRole("tabpanel")).toContainText("Mara");
  await expect(page.getByRole("tabpanel").locator("video")).toHaveAttribute(
    "src",
    /thread-6\.mp4/,
  );
  await sixth.press("End");
  await expect(page.getByRole("tabpanel")).toContainText("backup");
  await page.getByRole("tab", { selected: true }).press("ArrowRight");
  await expect(page.getByRole("tabpanel")).toContainText("noticeboard");
  expect(
    await page
      .locator("html")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
});

test("Mara's practice, GenHacks and the duel preview leave progress untouched", async ({
  page,
}) => {
  await page.goto("./#mara");
  const preview = page.locator("#mara");
  const storageKey = "tejiendo-tu-pueblo:sixth-thread:v1";
  await page.evaluate(
    (key) => localStorage.setItem(key, "existing-save"),
    storageKey,
  );
  await preview.locator(".landing-clue").press("Enter");
  await expect(preview.locator("#mara-clue")).toBeVisible();
  await preview.locator(".landing-choices button").first().press("Enter");
  await expect(
    preview.locator(".landing-chat").getByRole("heading", { level: 3 }),
  ).toContainText("impostor");
  const trip = preview.getByRole("group", { name: /teacher tomorrow/ });
  await trip.getByRole("button", { name: /Pay if/ }).press("Enter");
  await expect(trip.getByRole("status")).toContainText("another account");
  await trip.getByRole("button", { name: /Call the school/ }).press("Enter");
  await expect(trip.getByRole("status")).toContainText("before paying");
  await preview.locator(".landing-again").press("Enter");
  await expect(trip).toHaveCount(0);
  await expect(preview.locator("#mara-clue")).toBeHidden();
  await preview.locator(".landing-choices button").last().click();
  await expect(
    preview.locator(".landing-chat").getByRole("heading", { level: 3 }),
  ).toContainText("never asked");
  await page.getByRole("button", { name: "Español" }).click();
  await expect(
    preview.locator(".landing-chat").getByRole("heading", { level: 3 }),
  ).toContainText("no te pidió");
  await preview.getByRole("button", { name: /Llamar al colegio/ }).click();
  await expect(preview.getByRole("status")).toContainText("otro canal");
  await expect(page.locator("#genhacks")).toContainText("Groq");
  await expect(page.locator(".landing-creator")).toContainText(
    "Estudiante y creador",
  );
  await page.locator("#genhacks summary").nth(1).press("Enter");
  await expect(
    page.locator("#genhacks p").filter({ hasText: "Phaser" }),
  ).toBeVisible();
  const scene = page.locator(".landing-finale video");
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveJSProperty("paused", true);
  await page.locator(".landing-finale button").click();
  await expect(scene).toHaveJSProperty("paused", false);
  await page.locator(".landing-finale button").click();
  await expect(scene).toHaveJSProperty("paused", true);
  await expect(page.locator(".landing-start")).toHaveAttribute("href", "?play");
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  expect(
    await page.evaluate((key) => localStorage.getItem(key), storageKey),
  ).toBe("existing-save");
});
