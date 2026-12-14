// From web with Vite running, use node scripts/capture-demo-walks.mjs [output] [--preview].
// The scene hook exists only in this isolated page. No game files or browser saves change.
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import checkpoint from "../e2e/fixtures/bridge-checkpoint.json" with { type: "json" };

const output =
  process.argv.slice(2).find((s) => !s.startsWith("--")) ?? "test-results/demo";
const preview = process.argv.includes("--preview");
const base = process.env.GAME_URL ?? "http://127.0.0.1:5173/";
if (!["localhost", "127.0.0.1"].includes(new URL(base).hostname))
  throw Error("Local Vite server required");
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : undefined,
  args: ["--mute-audio"],
});
const takes = [
  // Camera paths follow the threads in village coordinates. The frame counts
  // match the narration and the original cuts of the two films.
  {
    name: "square",
    frames: 63,
    zoom: 1.5,
    start: [1430, 1306],
    end: [1776, 1306],
    offset: [75, 45],
  },
  {
    name: "pharmacy",
    frames: 72,
    zoom: 2,
    start: [2377, 856],
    end: [2825, 850],
    offset: [95, -33],
  },
  {
    name: "green",
    frames: 199,
    zoom: 1.5,
    start: [1600, 1320],
    end: [403, 2187],
    offset: [0, 0],
  },
  {
    name: "resume",
    frames: 111,
    zoom: 1.5,
    start: [1600, 1430],
    end: [1600, 2080],
    offset: [0, 0],
  },
  {
    name: "mail",
    frames: 125,
    zoom: 1.5,
    start: [3140, 1195],
    end: [3827, 1195],
    offset: [115, -50],
  },
  {
    name: "bridge",
    frames: 56,
    zoom: 2,
    start: [700, 2750],
    end: [700, 3135],
    offset: [0, 12],
  },
  {
    name: "arrive",
    frames: 22,
    zoom: 1.5,
    start: [1495, 1300],
    end: [1615, 1300],
    offset: [0, 0],
  },
  {
    name: "guide",
    frames: 55,
    zoom: 1.5,
    start: [1600, 1360],
    end: [1600, 1430],
    offset: [0, 0],
  },
];

try {
  await mkdir(output, { recursive: true });
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
    reducedMotion: "reduce",
  });
  page.on("pageerror", (error) => console.error(error));
  await page.route("**/src/game/GameCanvas.tsx*", async (route) => {
    const response = await route.fetch();
    const source = (await response.text())
      .replace(
        "this.drawTerrain();",
        "window.filmVillage = this; this.drawTerrain();",
      )
      .replace(/type: (\w+)\.AUTO,/, "type: $1.CANVAS,");
    if (!source.includes("window.filmVillage"))
      throw Error("Village scene not found");
    await route.fulfill({ response, body: source });
  });
  await page.addInitScript((save) => {
    for (const [key, value] of Object.entries(save))
      localStorage.setItem(key, JSON.stringify(value));
    localStorage.setItem("tejiendo-tu-pueblo:language:v1", "es");
  }, checkpoint);
  await page.goto(base + "?play");
  await page.locator(".door-entry").press("Enter");
  await page.waitForFunction(
    () =>
      window.filmVillage?.player && window.filmVillage?.villageBridge?.visible,
    undefined,
    { timeout: 15000 },
  );
  console.log(
    await page.evaluate(async () => {
      const scene = window.filmVillage;
      const game = scene.game;
      game.loop.sleep();
      const camera = scene.cameras.main;
      camera.stopFollow();
      camera.roundPixels = false;
      scene.reducedMotion = false;
      const nav = await import("/src/engine/navigation.ts");
      const { PIXEL_TEXTURES } = await import("/src/game/pixelTextures.ts");
      const textures = PIXEL_TEXTURES.characters.player;
      const snap = (v, z) => Math.round(v * z) / z;
      const clamp = (t) => Math.max(0, Math.min(1, t));
      const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
      // Brake in the last part of the shot while keeping the start at a steady speed.
      const brake = (t, ramp) =>
        t < 1 - ramp
          ? t / (1 - ramp / 2)
          : 1 - (1 - t) ** 2 / (2 * ramp * (1 - ramp / 2));
      window.shoot = ({ name, frames, zoom: z, start, end, offset }, index) => {
        const t = index / (frames - 1);
        const u = ["pharmacy", "mail", "green", "guide"].includes(name)
          ? brake(t, 0.11)
          : t;
        const x = start[0] + (end[0] - start[0]) * u;
        let y = start[1] + (end[1] - start[1]) * u;
        if (name === "green" && u > 0.58) {
          // Round the corner onto the path in front of the green door.
          const k = clamp((u - 0.58) / 0.31);
          y =
            start[1] +
            (end[1] - start[1]) *
              (0.58 + 0.42 * smooth(k) + 0.31 * k * (1 - k) ** 2);
        }
        scene.villageBridge.setVisible(name === "bridge");
        const point = nav.readVillagePosition(JSON.stringify({ x, y }), true);
        if (point.x !== x || point.y !== y)
          throw Error(name + " invalid position " + x + "," + y);
        let cx = x + offset[0],
          cy = y + offset[1];
        if (name === "green") {
          const bend = smooth((u - 0.58) / 0.42);
          cx = x - 62 + 311 * bend;
          cy = y + 28 - 88 * bend;
        }
        if (name === "pharmacy" || name === "mail")
          cx -= offset[0] * smooth((t - 0.45) / 0.55);
        camera.setZoom(z).centerOn(snap(cx, z), snap(cy, z));
        const px = snap(x, z),
          py = snap(y, z);
        scene.player.setPosition(px, py).setDepth(18 + y / 100);
        scene.playerMarker.setPosition(px, py + 40);
        // Use the game's neutral stance for the passing pose between strides.
        const distance =
          Math.hypot(x - start[0], y - start[1]) + (name === "resume" ? 70 : 0);
        const phase = Math.floor(distance / 7) % 8;
        const pose =
          phase === 0 || phase === 4 ? "idle" : phase < 4 ? "walkA" : "walkB";
        scene.playerSprite
          .setY(pose === "idle" ? 2 : 0)
          .setTexture(textures[pose])
          .setFlipX(end[0] < start[0]);
        scene.updateVillagers(
          3950 + ((index + (name === "resume" ? 54 : 0)) * 1000) / 30,
        );
        game.renderer.preRender();
        scene.sys.render(game.renderer);
        game.renderer.postRender();
        return game.canvas.toDataURL("image/png").split(",")[1];
      };
      return [
        game.canvas.width,
        game.canvas.height,
        game.renderer.constructor.name,
      ];
    }),
  );
  for (const take of takes) {
    if (process.env.TAKES && !process.env.TAKES.split(",").includes(take.name))
      continue;
    const dir = join(output, take.name);
    await mkdir(dir, { recursive: true });
    const indices = preview
      ? [0, Math.floor(take.frames / 2), take.frames - 1]
      : Array.from({ length: take.frames }, (_, i) => i);
    for (const index of indices) {
      const frame = await page.evaluate(
        ([take, index]) => window.shoot(take, index),
        [take, index],
      );
      await writeFile(join(dir, index + ".png"), Buffer.from(frame, "base64"));
    }
    console.log(take.name, indices.length);
  }
} finally {
  await browser.close();
}
