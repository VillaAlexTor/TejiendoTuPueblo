// Original stereo Foley, written at the picture edit points. The traveling
// thread moves between the speakers; the weight of the shield stays centered.
import { recoveryScores } from "../archive-recovery/score.mjs";
import { finaleScores } from "../village-finale/score.mjs";
const scores = {
  ...finaleScores,
  ...recoveryScores,
  shield: [
    ["field", 0.02, 7.31, 0.32, 0.08],
    ["stone", 0.46, 0.64, 0.26, 0.5],
    ["stone", 0.74, 0.89, 0.54, 0.42],
    ["iron", 0.81, 0.59, 0.25, 0.61],
    ["sweep", 1.25, 1.24, 0.39, 0.39],
    ["weight", 1.84, 1.22, 0.83, 0.26],
    ["iron", 2.16, 1.26, 0.34, 0.46],
    ["iron", 2.48, 1.02, 0.27, -0.18],
    ["surge", 2.57, 1.41, 0.72, 0.29],
    ["stone", 2.65, 1.14, 0.4, -0.43],
    ["wire", 3.47, 1.93, 0.48, 0.72, -0.72],
    ["sweep", 3.64, 1.33, 0.3, 0.67, -0.61],
    ["wire", 4.71, 1.27, 0.25, 0.44, -0.62],
    ["chime", 5.59, 1.27, 0.4, -0.5],
    ["chime", 5.88, 0.91, 0.18, -0.41],
  ],
  shatter: [
    ["field", 0, 2.91, 0.27, 0.15],
    ["wire", 0.08, 0.72, 0.44, -0.65, -0.22],
    ["sweep", 0.39, 1.02, 0.64, -0.7, 0.52],
    ["chime", 0.57, 0.79, 0.22, -0.51],
    ["cut", 1.29, 0.42, 0.8, -0.16, 0.54],
    ["weight", 1.39, 1.31, 0.74, 0.33],
    ["glass", 1.42, 0.89, 0.53, 0.64],
    ["glass", 1.55, 1.04, 0.33, -0.58],
    ["glass", 1.88, 0.91, 0.22, 0.21],
    ["stone", 2.27, 0.94, 0.56, -0.29],
    ["weight", 2.56, 1.12, 0.59, 0.37],
    ["stone", 2.81, 0.78, 0.33, -0.65],
    ["iron", 3.64, 0.95, 0.19, 0.45],
    ["chime", 3.92, 1.22, 0.25, -0.22],
  ],
  backlash: [
    ["field", 0, 4.15, 0.34, 0.2],
    ["chime", 0.09, 0.75, 0.28, -0.56],
    ["iron", 0.49, 0.87, 0.36, 0.52],
    ["surge", 0.72, 0.73, 0.61, 0.62, -0.14],
    ["sweep", 0.94, 0.58, 0.57, 0.76, -0.8],
    ["weight", 1.46, 1.26, 0.85, -0.62],
    ["stone", 1.61, 1.24, 0.51, -0.62],
    ["stone", 2.15, 0.82, 0.35, -0.72],
    ["wire", 2.55, 1.47, 0.25, -0.61, 0.59],
    ["iron", 3.21, 0.91, 0.2, 0.48],
  ],
};
const tau = 2 * Math.PI,
  rate = 48000;
const clamp01 = (v) => Math.max(0, Math.min(v, 1));
const envelope = (t, d, a, r) => clamp01(t / a) * clamp01((d - t) / r);

export function archiveAudio(kind, duration) {
  const count = Math.round(duration * rate),
    left = new Float32Array(count),
    right = new Float32Array(count);
  for (const [index, cue] of scores[kind].entries()) {
    const [type, start, d, amp, pan0, pan1 = pan0] = cue;
    let seed = (19871 + index * 1973) >>> 0,
      low = 0,
      mid = 0;
    const first = Math.round(start * rate);
    for (let n = 0; n < d * rate && first + n < count; n++) {
      const t = n / rate,
        u = t / d;
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      low += 0.032 * (noise - low);
      mid += 0.23 * (noise - mid);
      const body = (hz) => Math.sin(tau * hz * t);
      let v = 0;
      switch (type) {
        case "weft":
          v = (0.27 * Math.sin(tau * (185 * t + 87 * t * t / d) + 4 * Math.sin(29 * t)) +
            0.37 * mid + 0.32 * low) * Math.sin(Math.PI * u) ** 1.4 * (0.78 + 0.22 * Math.cos(48 * t));
          break;
        case "void":
          v = (0.56 * Math.sin(tau * (96 * t - 28 * t * t / d)) + 0.24 * body(66) + 0.26 * low)
            * envelope(t, d, 0.055, 0.16) * Math.exp(-2.3 * u);
          break;
        case "note1":
        case "note2":
        case "note3":
        case "bassD":
        case "bassG":
        case "upperB":
        case "upperA":
        case "key": {
          const pitch = { note1: 293.66, note2: 369.99, note3: 440, key: 587.33,
            bassD: 146.83, bassG: 196, upperB: 493.88, upperA: 880 }[type];
          v = (0.64 * body(pitch) + 0.21 * body(pitch * 2.005) + 0.13 * body(pitch * 3.02)) *
            Math.exp(-3.1 * u) * envelope(t, d, 0.018, 0.14);
          break;
        }
        case "field":
          v =
            (0.37 * body(55) +
              0.21 * body(82.4) +
              0.11 * body(111.8) +
              0.38 * low) *
            (0.63 + 0.22 * Math.sin(t * 2.9) + 0.15 * Math.sin(t * 5.1)) *
            envelope(t, d, 0.32, 0.49);
          break;
        case "weight":
          v =
            (0.84 * Math.sin(tau * (45 * t + 2.1 * (1 - Math.exp(-19 * t)))) +
              0.25 * body(91) +
              low * 1.9) *
            Math.exp(-4.5 * t) *
            envelope(t, d, 0.008, 0.14);
          break;
        case "stone":
          v =
            (mid * 0.95 + low * 1.5 + 0.21 * body(78)) *
            Math.exp(-4.1 * u) *
            (0.32 +
              0.68 *
                Math.pow(0.5 + 0.5 * Math.cos(t * (62 + 23 * u) + index), 4)) *
            envelope(t, d, 0.013, 0.12);
          break;
        case "iron":
          v =
            (body(163) * 0.42 +
              body(241.7) * 0.28 +
              body(411.3) * 0.2 +
              mid * 0.17) *
            Math.exp(-4.2 * u) *
            envelope(t, d, 0.009, 0.14);
          break;
        case "surge":
          v =
            (0.39 * Math.sin(tau * (68 * t + (30 * t * t) / d)) +
              0.28 * Math.sin(tau * 137 * t + 3 * Math.sin(t * 39)) +
              0.83 * low +
              0.33 * mid) *
            Math.sin(Math.PI * u) ** 1.5;
          break;
        case "sweep":
          v =
            (mid * (0.35 + 1.05 * u) +
              low * 1.4 +
              0.29 * Math.sin(tau * (117 * t + (186 * t * t) / d))) *
            Math.sin(Math.PI * u) ** 1.7;
          break;
        case "wire":
          v =
            (0.4 *
              Math.sin(
                tau * (329 * t + (21 * t * t) / d) + 1.2 * Math.sin(18 * t),
              ) +
              0.19 * body(493.9) +
              mid * 0.23) *
            Math.sin(Math.PI * u) *
            (0.71 + 0.29 * Math.cos(27 * t));
          break;
        case "cut":
          v =
            (0.55 * Math.sin(tau * (880 * t - (590 * t * t) / d)) +
              1.1 * (noise - mid) +
              0.36 * body(129)) *
            Math.exp(-7 * u) *
            envelope(t, d, 0.008, 0.07);
          break;
        case "glass":
          v =
            (0.24 * body(739 + 41 * index) +
              0.17 * body(1277 + 31 * index) +
              0.17 * body(1771 + index * 27) +
              0.38 * mid) *
            Math.exp(-4.7 * u) *
            (0.76 + 0.24 * Math.cos(35 * t)) *
            envelope(t, d, 0.009, 0.09);
          break;
        case "chime":
          v =
            (0.58 * body(index % 2 ? 440 : 330) +
              0.23 * body(index % 2 ? 660 : 494) +
              0.1 * body(990)) *
            Math.exp(-4 * u) *
            envelope(t, d, 0.018, 0.16);
          break;
      }
      const p = ((pan0 + (pan1 - pan0) * u + 1) * Math.PI) / 4;
      left[first + n] += amp * v * Math.cos(p);
      right[first + n] += amp * v * Math.sin(p);
    }
  }
  const out = Buffer.alloc(count * 4);
  for (let n = 0; n < count; n++) {
    const l =
      left[n] + 0.14 * (right[n - 2447] || 0) + 0.07 * (left[n - 4391] || 0);
    const r =
      right[n] + 0.14 * (left[n - 2617] || 0) + 0.07 * (right[n - 4711] || 0);
    const gain = 28000 * clamp01((count - 1 - n) / (rate * 0.075));
    out.writeInt16LE(Math.round(gain * Math.tanh(1.48 * l)), n * 4);
    out.writeInt16LE(Math.round(gain * Math.tanh(1.48 * r)), n * 4 + 2);
  }
  return out;
}
