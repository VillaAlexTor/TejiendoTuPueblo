// Render the local seekable composition and synthesize synchronized original SFX.
import { chromium } from "../../../web/node_modules/playwright/index.mjs";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { archiveAudio } from "./archive-shield/sound.mjs";
const base = new URL(".", import.meta.url);
const videoAssets = new URL("../../../web/public/assets/video/", base);
const requested = process.argv.slice(2);

function saveFrame(output, edge) {
  const seek = edge === "start" ? [] : ["-sseof", "-0.04"];
  const suffix = edge === "start" ? "-start.webp" : ".webp";
  execFileSync("ffmpeg", [
    "-loglevel", "error", "-y", ...seek, "-i", output,
    "-frames:v", "1", "-quality", "86", output.replace(/\.mp4$/, suffix),
  ]);
}

const browser = await chromium.launch({
  channel: process.env.BATTLE_BROWSER || "msedge",
});
const root = new URL("../../../", base);
const page = await browser.newPage();
await page.route("http://duel.test/**", async (route) => {
  const pathname = new URL(route.request().url()).pathname.slice(1);
  const file = new URL(pathname, root);
  if (!file.href.startsWith(root.href)) return route.abort();
  const ext = pathname.split(".").pop();
  await route.fulfill({
    body: await readFile(file),
    contentType: {
      html: "text/html",
      js: "application/javascript",
      png: "image/png",
      webp: "image/webp",
    }[ext],
  });
});
try {
  const compositionUrl = "http://duel.test/videos/mordibyte-fight/clip-02/index.html";
  const tone = (freq, t, decay) =>
    `sin(2*PI*${freq}*(t-${t}))*exp(-${decay}*(t-${t}))*gte(t,${t})`;
  const thump = (t) =>
    `0.5*sin(2*PI*(48*(t-${t})+6*(1-exp(-20*(t-${t})))))*exp(-9*(t-${t}))*gte(t,${t})`;
  const sweep = (t, d) =>
    `0.13*sin(2*PI*(130*(t-${t})+400*(t-${t})^2))*sin(PI*(t-${t})/${d})^2*between(t,${t},${t + d})`;
  for (const [kind, length, sound] of [
    [
      "attack",
      5.2,
      [
        sweep(0.19, 0.57),
        thump(0.91),
        "0.16*sin(2*PI*89*t+2.8*sin(2*PI*53*t))*min(1,max(0,(t-0.92)/0.02))*exp(-13*max(0,t-0.92))",
        "0.40*sin(2*PI*(69*t+13*t^2))*min(1,max(0,(t-0.43)/1.72))*min(1,max(0,(2.59-t)/0.14))",
        sweep(0.89, 1.65),
        thump(2.51),
        "0.24*(sin(2*PI*65*t+3.6*sin(2*PI*48*t))+0.35*sin(2*PI*161*t+4*sin(2*PI*91*t)))*min(1,max(0,(t-2.53)/0.11))*min(1,max(0,(5.15-t)/0.52))",
        "0.34*sin(2*PI*(46*t+4*sin(2*PI*3.3*t)))*exp(-3.8*max(0,t-2.52))*min(1,max(0,(t-2.52)/0.025))",
        "0.16*sin(2*PI*583*t+11*sin(2*PI*117*t)+7*sin(2*PI*41*t))*min(1,max(0,(t-2.5)/0.065))*exp(-1.7*max(0,t-2.57))",
        "0.35*sin(2*PI*(310*(t-2.54)-47*(t-2.54)^2)+3*sin(2*PI*37*t))*exp(-0.8*max(0,t-2.54))*min(1,max(0,(t-2.54)/0.04))*min(1,max(0,(4.92-t)/0.33))",
      ],
    ],
    [
      "hit",
      4,
      [
        sweep(0, 0.48),
        thump(0.5),
        thump(1.15),
        tone(96, 1.21, 3),
        tone(146, 2.7, 5),
      ],
    ],
    [
      "counter",
      3.8,
      [
        tone(524, 0.18, 4),
        tone(786, 0.38, 3),
        sweep(0.94, 0.62),
        thump(1.56),
        tone(392, 1.66, 2.5),
      ],
    ],
    ["shield", 7.4, null],
    ["shatter", 5.2, null],
    ["backlash", 4.2, null],
    ["eclipse", 7.6, null],
    ["restore", 5.8, null],
    ["overwrite", 4.2, null],
    ["unlock", 6.4, null],
    ["unlock-portrait", 6.4, null],
    ["attack-hold", 6, null],
    ["shield-hold", 6, null],
    ["eclipse-hold", 6, null],
  ]) {
    const hold = kind.endsWith("-hold");
    const portrait = kind === "unlock-portrait";
    const scoreKind = portrait ? "unlock" : kind;
    if (requested.length && !requested.includes(kind) && !requested.includes(scoreKind)) continue;
    const sceneUrl = compositionUrl + (portrait ? "?framing=portrait" : "");
    if (page.url() !== sceneUrl) {
      await page.goto(sceneUrl);
      await page.evaluate(() => window.framesReady);
    }
    const output = fileURLToPath(new URL("duel-" + kind + ".mp4", videoAssets));
    const ff = spawn(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        "30",
        "-i",
        "pipe:0",
        ...(hold ? ["-an"] : sound
          ? ["-f", "lavfi", "-i", `aevalsrc=exprs='0.52*(${sound.join("+")})':s=48000:d=${length}`]
          : ["-f", "s16le", "-ar", "48000", "-ac", "2", "-i", "pipe:3"]),
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        hold ? "22" : "19",
        "-pix_fmt",
        "yuv420p",
        ...(hold
          ? ["-vf", "scale=1280:720:flags=lanczos", "-g", "90"]
          : ["-c:a", "aac", "-b:a", "128k"]),
        "-movflags",
        "+faststart",
        "-shortest",
        output,
      ],
      { stdio: ["pipe", "ignore", "inherit", sound || hold ? "ignore" : "pipe"] },
    );
    const closed = once(ff, "close");
    if (!sound && !hold) ff.stdio[3].end(archiveAudio(scoreKind, length));
    for (let i = 0; i < Math.round(length * 30); i++) {
      const frame = await page.evaluate(
        ([k, t]) => {
          shot(t, k);
          return canvas.toDataURL("image/jpeg", 0.94).split(",")[1];
        },
        [kind, i / 30],
      );
      if (!ff.stdin.write(Buffer.from(frame, "base64")))
        await once(ff.stdin, "drain");
    }
    ff.stdin.end();
    if ((await closed)[0] !== 0) throw Error("Failed to encode " + kind);
    console.log(kind, output);
    if (hold) continue;
    if (kind === "unlock") {
      const score = new URL("../../../web/public/audio/plaza-reunion.m4a", base);
      execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "s16le", "-ar", "48000",
        "-ac", "2", "-i", "pipe:0", "-c:a", "aac", "-b:a", "128k", fileURLToPath(score)],
        {input: archiveAudio("reunion", 5.6)});
    }
    if (portrait) saveFrame(output, "start");
    saveFrame(output, "end");
  }
  if (!requested.length || requested.includes("hit") || requested.includes("defeat")) {
    // Reuse the original recoil, landing and Foley. End on the planted
    // elbow, before the ordinary hit sequence has the keeper stand up.
    const hit = fileURLToPath(new URL("duel-hit.mp4", videoAssets));
    const defeat = fileURLToPath(new URL("duel-defeat.mp4", videoAssets));
    execFileSync("ffmpeg", [
      "-loglevel", "error", "-y", "-ss", "0.566667", "-i", hit, "-t", "1.333333",
      "-vf", "scale=1280:-2", "-af", "afade=t=in:d=0.025,afade=t=out:st=1.1:d=0.22",
      "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac",
      "-b:a", "96k", "-movflags", "+faststart", defeat,
    ]);
    saveFrame(defeat, "start");
    saveFrame(defeat, "end");
  }
} finally {
  await browser.close();
}
