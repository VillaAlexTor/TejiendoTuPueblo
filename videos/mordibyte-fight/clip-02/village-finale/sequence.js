const liberatedThreads = [
  "#8ee798",
  "#bcffc9",
  "#fbd466",
  "#9adaff",
  "#f995d0",
  "#ffa97c",
  "#62d9ce",
  "#bca4fc",
];
// Actual windows in the 720-unit reference painting, read left to right.
const villageLights = [
  [34, 42],
  [20, 123],
  [130, 151],
  [221, 172],
  [503, 200],
  [638, 174],
  [683, 128],
  [694, 52],
];

function causeway(t, open, pan, zoom) {
  const plate = document.getElementById("village-dawn");
  ctx.fillStyle = "#1c2137";
  ctx.fillRect(0, 0, 960, 540);
  const w = 1000 * zoom,
    h = (w * plate.naturalHeight) / plate.naturalWidth;
  ctx.drawImage(plate, 480 - w / 2 + pan, 270 - h / 2, w, h);
  const shade = ctx.createLinearGradient(0, 0, 960, 420);
  shade.addColorStop(0, `rgba(13,17,43,${0.45 - 0.24 * open})`);
  shade.addColorStop(0.64, `rgba(26,29,55,${0.42 - 0.27 * open})`);
  shade.addColorStop(1, `rgba(59,34,47,${0.2 - 0.15 * open})`);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 960, 540);
  for (let i = 0; i < 19; i++) {
    const x = ((i * 109 + 8 * t) % 1010) - 25,
      y = 111 + ((i * 47) % 277) + Math.sin(t * 0.8 + i) * 5;
    ellipse(x, y, 0.8, 1.2, "rgba(255,216,164,.6)");
  }
}

// (x,y) is the center of the brass keyway. The left socket carries the
// axial extension while the arch rotates in depth around that same leg.
function brassLock(x, y, w, t) {
  const body = document.getElementById("unlock-body"),
    arch = document.getElementById("unlock-shackle");
  const h = (w * body.naturalHeight) / body.naturalWidth,
    left = x - w * 0.487,
    top = y - h * 0.446;
  const socketX = left + 0.268 * w,
    socketsY = top + 0.053 * h;
  const rise = ease(t, 5.38, 5.94),
    swing = ease(t, 5.79, 6.73);
  ctx.save();
  ctx.translate(socketX, socketsY);
  const lift = w * 0.13 * rise;
  if (rise > 0) {
    const legWidth = w * 0.093;
    const metal = ctx.createLinearGradient(-legWidth / 2, 0, legWidth / 2, 0);
    metal.addColorStop(0, "#363c46");
    metal.addColorStop(0.3, "#969094");
    metal.addColorStop(0.58, "#e1cda6");
    metal.addColorStop(1, "#43454c");
    ctx.fillStyle = metal;
    ctx.fillRect(-legWidth / 2, -lift - 3, legWidth, lift + 6);
  }
  ctx.translate(0, -lift + w * 0.006);
  const perspective = Math.cos(swing * 1.04);
  ctx.transform(perspective, -0.19 * swing, 0, 1, 0, 0);
  const aw = w * 0.582,
    ah = (aw * arch.naturalHeight) / arch.naturalWidth;
  ctx.drawImage(arch, -aw * 0.112, -ah * 0.942, aw, ah);
  ctx.restore();
  ctx.drawImage(body, left, top, w, h);
  // An inset brass cylinder gives the teeth a receiving lip. Its engraved
  // mark and asymmetric slot rotate with the key about the same axle.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.76, 1);
  const r = w * 0.051;
  const rim = ctx.createLinearGradient(-r, -r, r, r);
  rim.addColorStop(0, "#ffe2a0");
  rim.addColorStop(0.35, "#967749");
  rim.addColorStop(0.72, "#3c4140");
  rim.addColorStop(1, "#bd9863");
  ellipse(0, 0, r * 1.14, r * 1.14, "#233a39");
  ellipse(0, 0, r, r, rim);
  ctx.rotate(1.22 * ease(t, 4.45, 5.35));
  ellipse(0, 0, r * 0.22, r * 0.56, "#1e2123");
  ctx.fillStyle = "#242427";
  ctx.fillRect(0, -r * 0.19, r * 0.33, r * 0.19);
  line(
    [
      [r * 0.53, -r * 0.38],
      [r * 0.72, -r * 0.48],
    ],
    "#ffde9e",
    Math.max(0.7, w * 0.0035),
  );
  ctx.restore();
  if (rise > 0)
    aura(
      left + w * 0.72,
      socketsY,
      w * 0.09,
      "255,216,140",
      0.24 * pulse(t, 5.4, 5.68, 6.18),
    );
}

function eightStrands(t, x, y) {
  const release = ease(t, 5.5, 7.59);
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const side = i < 4 ? -1 : 1,
      j = i % 4,
      startX = x + side * (61 + j * 2),
      startY = y - 23 + j * 12;
    const endX = side < 0 ? -100 : 1050,
      endY = 117 + j * 75;
    const u = (k) => {
      const sag = Math.sin(Math.PI * k);
      return [
        lerp(startX, endX, k),
        lerp(startY, endY, k) +
          sag *
            (7 +
              release * (46 + 12 * j) +
              release * 13 * Math.sin(8 * k - t * 2 + i)),
      ];
    };
    const travel = ease(t, 5.67 + i * 0.09, 7.75 + i * 0.07);
    const p = [];
    for (let k = 0; k <= 30; k++) p.push(u(travel + ((1 - travel) * k) / 30));
    ctx.globalAlpha = (0.46 - 0.23 * release) * (1 - travel);
    line(p, "#282431", 3.0);
    line(p, liberatedThreads[i], 1.5);
    if (release > 0 && travel < 1) {
      const [px, py] = u(travel);
      ctx.globalAlpha = 0.92 * (1 - travel);
      ellipse(px, py, 3.6, 2.1, liberatedThreads[i]);
    }
  }
  ctx.restore();
}

function causewayWide(t) {
  const open = ease(t, 5.5, 8.02),
    reach = ease(t, 0.72, 2.99) * (1 - 0.94 * ease(t, 6.78, 8.48));
  const tipAngle =
    -0.28 - 1.28 * ease(t, 0.94, 3.04) + 0.78 * ease(t, 6.86, 8.56);
  const push = ease(t, 0.45, 3.35),
    pull = ease(t, 6.58, 8.75);
  causeway(t, open, 7 * push - 16 * pull, 1.018 + 0.028 * push - 0.037 * pull);
  const zoom = 1 + 0.115 * push - 0.215 * pull;
  ctx.save();
  ctx.translate(484 - 23 * push + 15 * pull, 277 + 5 * push - 12 * pull);
  ctx.scale(zoom, zoom);
  ctx.translate(-480, -270);
  const lockX = 559,
    lockY = 223;
  eightStrands(t, lockX, lockY);
  ellipse(544, 429, 78, 8, "rgba(18,28,48,.27)");
  ellipse(393, 442, 86, 7, "rgba(14,23,45,.34)");
  const seat = ctx.createRadialGradient(557, 349, 0, 557, 349, 190);
  seat.addColorStop(0, "rgba(114,238,223,.12)");
  seat.addColorStop(1, "rgba(110,225,230,0)");
  ctx.fillStyle = seat;
  ctx.fillRect(365, 159, 384, 381);
  brassLock(lockX, lockY, 209, t);
  ctx.save();
  ctx.translate(193 + 32 * reach, 103 - 5 * reach);
  ctx.scale(0.98, 0.98);
  keeperAtLock(
    t,
    reach,
    68,
    tipAngle,
    1.18 * ease(t, 4.54, 5.35) * (1 - ease(t, 6.84, 8.43)),
  );
  ctx.restore();
  ctx.restore();
  lightTheVillage(t, push, pull, zoom);
}

function lightTheVillage(t, push, pull, zoom) {
  if (t < 6.69) return;
  const w = 1000 * (1.018 + 0.028 * push - 0.037 * pull),
    h = (w * 941) / 1672;
  const lockX = 484 - 23 * push + 15 * pull + (559 - 480) * zoom;
  const lockY = 277 + 5 * push - 12 * pull + (223 - 270) * zoom;
  for (let i = 0; i < 8; i++) {
    const endX =
      480 - w / 2 + 7 * push - 16 * pull + (villageLights[i][0] * w) / 720;
    const endY = 270 - h / 2 + (villageLights[i][1] * h) / 405;
    const go = ease(t, 6.7 + i * 0.087, 7.72 + i * 0.095);
    const path = (u) => [
      lerp(lockX, endX, u),
      lerp(lockY, endY, u) - Math.sin(Math.PI * u) * (40 + (i % 4) * 12),
    ];
    if (go > 0 && go < 1) {
      const tail = Math.max(0, go - 0.22);
      const points = Array.from({ length: 16 }, (_, j) =>
        path(lerp(tail, go, j / 15)),
      );
      ctx.save();
      ctx.globalAlpha = 0.84 * Math.sin(Math.PI * go);
      line(points, liberatedThreads[i], 2.4);
      const [px, py] = path(go);
      aura(px, py, 13, "255,226,171", 0.72);
      ellipse(px, py, 3.4, 2.1, "#fff0c6");
      ctx.restore();
    }
    const on = ease(go, 0.81, 1);
    if (on <= 0) continue;
    aura(endX, endY, 19, "255,196,103", 0.63 * on);
    ctx.fillStyle = "rgba(255,225,159," + on * 0.95 + ")";
    ctx.fillRect(endX - 2.7, endY - 1.3, 2.1, 2.7);
    ctx.fillRect(endX + 1, endY - 1.3, 1.6, 2.7);
  }
}

function turnInTheLock(t) {
  const insert = ease(t, 3.53, 4.32),
    roll = ease(t, 4.45, 5.35),
    arch = ease(t, 5.38, 6.68);
  causeway(t, arch, 9, 1.17);
  // A moving shoulder-to-key close-up, followed by a tilt to the open arch.
  const pull = ease(t, 5.31, 6.62);
  const scale = 1.05 + 0.08 * ease(t, 3.3, 4.46) - 0.31 * pull;
  ctx.save();
  ctx.translate(493 - 12 * insert, 275 + 82 * pull);
  ctx.scale(scale, scale);
  ctx.translate(-480, -265);
  const slotX = 654,
    slotY = 274,
    w = 516;
  brassLock(slotX, slotY, w, t);
  const withdraw = ease(t, 5.75, 6.65);
  const gripX = slotX - 170 + 105 * insert - 72 * withdraw;
  const gripY = slotY + 2 + 8 * (1 - insert) + 3 * withdraw;
  const length = 181;
  ctx.save();
  ctx.beginPath();
  ctx.rect(-1200, -1100, 1200 + slotX + 1, 2200);
  ctx.clip();
  const angle = -Math.PI / 2 - 0.035 * (1 - insert) - 0.02 * withdraw;
  heldVillageKey(gripX, gripY, length, angle, roll * 1.22, t);
  ctx.restore();
  keeperGrip(t, gripX + 2, gripY + 2, roll);
  // The far piece of the woven bow wraps in front of the pinching fingers.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(gripX - 16, gripY - 7, 18, 10, 0.25, 0, tau);
  ctx.clip();
  heldVillageKey(gripX, gripY, length, angle, roll * 1.22, t);
  ctx.restore();
  ctx.restore();
}

function openVillageLock(t) {
  if (t < 0.5) {
    receiveKey(5.8 - 1 / 30 + t * 0.35);
    return;
  }
  if (t >= 3.3 && t < 6.69) {
    turnInTheLock(t);
    return;
  }
  causewayWide(t);
}
