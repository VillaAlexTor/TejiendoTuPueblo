import { chromium } from "@playwright/test";
import assert from "node:assert/strict";

const edgePath =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const browser = await chromium.launch({
  executablePath: edgePath,
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

await page.addInitScript(() => {
  window.__audioInstances = [];

  class MockAudio {
    constructor(src) {
      this.src = src;
      this.currentTime = 0;
      this.loop = false;
      this.muted = false;
      this.pauseCalls = 0;
      this.paused = true;
      this.playCalls = 0;
      this.preload = "";
      this.volume = 1;
      window.__audioInstances.push(this);
    }

    pause() {
      this.pauseCalls += 1;
      this.paused = true;
    }

    play() {
      this.playCalls += 1;
      this.paused = false;
      return Promise.resolve();
    }
  }

  window.Audio = MockAudio;
});

await page.goto("http://127.0.0.1:5173/", {
  waitUntil: "domcontentloaded",
});
await page.waitForFunction(() => window.__audioInstances?.length >= 3);

await page.getByRole("button", { name: "Silenciar sonido" }).click();

let allState = await page.evaluate(() =>
  window.__audioInstances.map((audio) => ({
    muted: audio.muted,
    pauseCalls: audio.pauseCalls,
    paused: audio.paused,
    playCalls: audio.playCalls,
    src: audio.src,
  })),
);
let state = allState.slice(-3);

assert.equal(state.length, 3);
assert.ok(state.every((audio) => audio.muted));
assert.ok(state.every((audio) => audio.paused));
assert.ok(state.every((audio) => audio.pauseCalls > 0));
assert.ok(allState.every((audio) => audio.paused));

await page
  .getByRole("button", { name: "Entrar por la puerta" })
  .click({ force: true });
await page.waitForTimeout(80);

allState = await page.evaluate(() =>
  window.__audioInstances.map((audio) => ({
    paused: audio.paused,
    playCalls: audio.playCalls,
    src: audio.src,
  })),
);
state = allState.slice(-3);

const door = state.find((audio) => audio.src.includes("door-opening"));
const zoom = state.find((audio) => audio.src.includes("door-zoom"));
assert.equal(door?.playCalls, 0);
assert.equal(zoom?.playCalls, 0);
assert.ok(state.every((audio) => audio.paused));
assert.ok(allState.every((audio) => audio.paused));

await browser.close();
console.log("audio mute: music, door, and zoom stay paused");
