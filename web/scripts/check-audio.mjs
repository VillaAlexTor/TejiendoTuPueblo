import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://127.0.0.1:5173/";
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const context = await chromium.launchPersistentContext("", {
  channel:
    !executablePath && process.platform === "win32" ? "msedge" : undefined,
  executablePath,
  headless: true,
});
const tracks = ["runner-corp.mp3", "door-opening.mp3", "door-zoom-whoosh.mp3"];

try {
  // Revalidate a saved byte range using the same validators as a warm browser.
  for (const track of tracks) {
    const url = new URL(`audio/${track}`, base).href;
    const head = await context.request.head(url);
    assert.equal(head.status(), 200);
    const headers = head.headers();
    assert.ok(headers.etag);
    const part = await context.request.get(url, {
      headers: {
        Range: "bytes=64-191",
        "If-None-Match": headers.etag,
        "If-Modified-Since": headers["last-modified"],
      },
    });
    assert.equal(part.status(), 206, track);
    assert.equal(
      part.headers()["content-range"],
      `bytes 64-191/${headers["content-length"]}`,
    );
    assert.equal((await part.body()).length, 128);
    assert.match(part.headers()["cache-control"], /no-store/);
  }

  const page = context.pages()[0];
  const errors = [];
  const requests = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      message.text().includes("net::ERR_CACHE_")
    ) {
      errors.push(message.text());
    }
  });
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.startsWith("/audio/")) requests.push(r.url());
  });
  page.on("requestfailed", (r) => {
    if (
      r.url().includes("/audio/") &&
      r.failure()?.errorText !== "net::ERR_ABORTED"
    ) {
      errors.push(`${r.url()}: ${r.failure()?.errorText}`);
    }
  });
  await page.addInitScript(() => {
    window.tracks = [];
    window.playedTracks = new Set();
    window.Audio = new Proxy(Audio, {
      construct(target, args) {
        const audio = new target(...args);
        audio.addEventListener("playing", () =>
          window.playedTracks.add(audio.currentSrc.split("/").pop()),
        );
        window.tracks.push(audio);
        return audio;
      },
    });
  });

  await page.goto(new URL("?play", base).href);
  const musicPlaying = () =>
    page.waitForFunction(() =>
      window.tracks.some(
        (a) => a.loop && !a.muted && !a.paused && a.currentTime > 0,
      ),
    );
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await musicPlaying();
  await page.reload();
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await musicPlaying();
  const sources = await page.evaluate(() =>
    window.tracks.filter((a) => a.src).map((a) => a.src),
  );
  assert.equal(sources.length, tracks.length);
  assert.equal(new Set(sources).size, tracks.length);

  await page.getByRole("button", { name: "Mute sound" }).click();
  await page.waitForFunction(() =>
    window.tracks.every((a) => a.paused && (!a.src || a.muted)),
  );
  requests.length = 0;
  await page.reload();
  await page.getByRole("button", { name: "Turn sound on" }).waitFor();
  await page.locator(".door-entry").press("Enter");
  await page.locator(".presentation-screen").waitFor();
  assert.deepEqual(requests, []);
  assert.equal(await page.evaluate(() => window.playedTracks.size), 0);

  await page.reload();
  await page.getByRole("button", { name: "Turn sound on" }).click();
  await musicPlaying();
  await page.locator(".door-entry").press("Enter");
  await page.waitForFunction(
    (names) => names.every((name) => window.playedTracks.has(name)),
    tracks,
  );
  await page.locator(".presentation-screen").waitFor();
  await page.getByRole("button", { name: "Mute sound" }).click();
  await page.waitForFunction(() =>
    window.tracks.every((a) => a.paused && (!a.src || a.muted)),
  );
  assert.deepEqual(errors, []);
  console.log(
    "Audio passed: conditional range requests, warm reload, audible entry and persistent global mute.",
  );
} finally {
  await context.close();
}
