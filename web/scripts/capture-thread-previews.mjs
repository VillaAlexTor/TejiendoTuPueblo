// Record the actual village renderer in isolated browser contexts, without the HTML HUD.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import checkpoint from "../e2e/fixtures/bridge-checkpoint.json" with { type: "json" };

const base = process.env.GAME_URL || "http://127.0.0.1:5173/";
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : undefined,
  args: ["--mute-audio"],
});
const output = "public/assets/landing";
await mkdir("test-results", { recursive: true });
try {
  for (const [index, name] of [
    "first",
    "second",
    "third",
    "fourth",
    "fifth",
    "sixth",
    "seventh",
    "eighth",
  ].entries()) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      reducedMotion: "reduce",
    });
    await page.goto(base + "?play");
    const dir = [1, -1, 1, 1, -1, -1, 1, -1][index];
    await page.evaluate(
      async ({ checkpoint, name, dir }) => {
        const { MISSION_DOORS } = await import("/src/engine/navigation.ts");
        const door = MISSION_DOORS.find(
          (x) => x.missionId === name + "-thread",
        );
        for (const [key, value] of Object.entries(checkpoint)) {
          if (key.includes(":" + name + "-thread:")) break;
          localStorage.setItem(key, JSON.stringify(value));
        }
        if (name === "first")
          localStorage.setItem(
            "tejiendo-tu-pueblo:first-thread:v1",
            JSON.stringify({ version: 5, state: { phase: "lesson" } }),
          );
        localStorage.setItem(
          "tejiendo-tu-pueblo:position:v1",
          JSON.stringify({ x: door.x - dir * 227, y: door.y + 44 }),
        );
      },
      { checkpoint, name, dir },
    );
    await page.reload();
    await page.locator(".door-entry").press("Enter");
    await page.locator(".game-canvas canvas").waitFor({ timeout: 10000 });
    await page.waitForTimeout(1350);
    await page.evaluate(() => {
      const canvas = document.querySelector(".game-canvas canvas");
      const recorder = new MediaRecorder(canvas.captureStream(30), {
        mimeType: "video/webm;codecs=vp8",
        videoBitsPerSecond: 12000000,
      });
      const data = [];
      recorder.ondataavailable = (event) => data.push(event.data);
      window.recording = new Promise((resolve) => {
        recorder.onstop = async () => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(",")[1]);
          reader.readAsDataURL(new Blob(data));
        };
      });
      recorder.start();
      window.recorder = recorder;
    });
    await page.waitForTimeout(220);
    await page.keyboard.press(dir > 0 ? "ArrowRight" : "ArrowLeft", {
      delay: 980,
    });
    await page.waitForTimeout(900);
    const encoded = await page.evaluate(() => {
      window.recorder.stop();
      return window.recording;
    });
    await page.close();
    const temp = "test-results/thread-" + name + ".webm";
    await writeFile(temp, Buffer.from(encoded, "base64"));
    const clip = output + "/thread-" + (index + 1);
    const shift = [0, 0, 205, 205, 0, 0, 0, 0][index];
    const ffmpeg = (...args) =>
      execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args]);
    ffmpeg(
      "-i",
      temp,
      "-vf",
      `crop=800:450:(iw-800)/2+${shift}:(ih/2-380),fps=24,scale=656:368`,
      "-pix_fmt",
      "yuv420p",
      "-c:v",
      "libx264",
      "-crf",
      "19",
      "-movflags",
      "+faststart",
      "-an",
      clip + ".mp4",
    );
    ffmpeg(
      "-sseof",
      "-0.2",
      "-i",
      clip + ".mp4",
      "-frames:v",
      "1",
      "-quality",
      "90",
      clip + ".webp",
    );
    console.log(name);
  }
} finally {
  await browser.close();
}
