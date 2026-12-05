const villageSlot = { x: 655, y: 300 };
const keyInsertCut = 1.1;
const latchClick = 3.68;

// The first turn hits a stop. The thumb stays loaded through the hold until
// the last quarter-turn releases the shackle on the existing metal click.
function keyTurn(t) {
  return (
    0.78 * ease(t, 2.68, 3.03) -
    0.34 * ease(t, 3.03, 3.2) +
    0.56 * ease(t, 3.46, latchClick)
  );
}

function gripPressure(t) {
  return ease(t, 3.02, 3.46) * (1 - ease(t, latchClick, 3.98));
}
const threadDyes = [
  ["#26754d", "#82cea0"],
  ["#659f88", "#bee6bf"],
  ["#b77a20", "#ffd273"],
  ["#558cb1", "#abdaee"],
  ["#ac447b", "#f3a5bf"],
  ["#bc6533", "#ffb07d"],
  ["#248982", "#86e2c9"],
  ["#766395", "#c2b3dc"],
];

// The cords join the actual knots in the painted case. Behind that case the
// loose ends keep moving; the many loops wrapped around the metal stay tied.
// prettier-ignore
const tethers = [
  [[-.35,-.25],[-.48,-.30],[-.61,-.52],[-1.12,-.56]],
  [[-.41,-.04],[-.65,-.05],[-.74,-.16],[-1.18,-.28]],
  [[-.40,.19],[-.55,.25],[-.76,.49],[-1.14,.51]],
  [[-.29,.31],[-.41,.56],[-.66,.75],[-.90,.85]],
  [[.34,-.24],[.54,-.35],[.79,-.51],[1.26,-.70]],
  [[.41,-.09],[.63,-.16],[.92,-.07],[1.35,-.19]],
  [[.41,.16],[.66,.20],[.80,.38],[1.23,.44]],
  [[.25,.32],[.42,.55],[.72,.59],[1.05,.71]]
];

function villageBackdrop(t, pan, opened, portrait = false) {
  const plate = document.getElementById("village-dawn");
  const frameW = portrait ? 540 : 960,
    frameH = portrait ? 960 : 540;
  const width = portrait
      ? ((frameH * plate.naturalWidth) / plate.naturalHeight) * 1.04
      : 1076 + pan * 13,
    height = (width * plate.naturalHeight) / plate.naturalWidth;
  ctx.fillStyle = "#191b32";
  ctx.fillRect(0, 0, frameW, frameH);
  ctx.drawImage(
    plate,
    (frameW - width) / 2 - pan * (portrait ? 36 : 8),
    (frameH - height) / 2,
    width,
    height,
  );
  const shade = ctx.createLinearGradient(30, 15, frameW - 33, frameH - 131);
  shade.addColorStop(0, "rgba(14,17,36,.67)");
  shade.addColorStop(0.5, "rgba(20,24,46,.57)");
  shade.addColorStop(1, "rgba(34,28,40," + (0.47 - 0.14 * opened) + ")");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, frameW, frameH);
  aura(
    portrait ? 380 : 707,
    portrait ? 390 : 228,
    254,
    "255,204,139",
    0.035 + 0.065 * opened,
  );
  for (let i = 0; i < 10; i++) {
    const x = ((i * 103 + 6 * t + 1000) % 1000) - 18;
    ellipse(
      x,
      83 + ((i * 47) % 266) + 4 * Math.sin(i + t * 0.65),
      0.8,
      0.9,
      "rgba(248,216,180,.42)",
    );
  }
}

function hangingThreads(t, w) {
  const loosen = ease(t, latchClick, 4.59);
  const taut = 0.91 * gripPressure(t);
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  tethers.forEach(([a, b, c, d], i) => {
    // Two longer loops droop below their knots as the steel clears the case.
    const sag = loosen * (i === 1 || i === 5 ? 0.34 : 0.10 + (i % 3) * 0.048);
    const wave = Math.sin(t * 2.4 + i) * 0.011 * (0.25 + 0.75 * loosen);
    const sinceClick = Math.max(0, t - latchClick - (i % 3) * 0.035);
    const recoil =
      Math.sin(sinceClick * 12) * Math.exp(-sinceClick * 4) * 0.065;
    const innerY =
      lerp(b[1], lerp(a[1], d[1], 0.28), taut) + sag + wave + recoil;
    const outerY =
      lerp(c[1], lerp(a[1], d[1], 0.7), taut) + sag - wave - recoil * 0.55;
    ctx.beginPath();
    ctx.moveTo(a[0] * w, a[1] * w);
    ctx.bezierCurveTo(
      b[0] * w,
      innerY * w,
      c[0] * w,
      outerY * w,
      d[0] * w,
      d[1] * w,
    );
    ctx.lineTo(
      (d[0] + 12 * (d[0] - c[0])) * w,
      (d[1] + 12 * (d[1] - outerY)) * w,
    );
    ctx.setLineDash([]);
    ctx.strokeStyle = "#252035";
    ctx.lineWidth = w * 0.013;
    ctx.stroke();
    ctx.strokeStyle = threadDyes[i][0];
    ctx.lineWidth = w * 0.0095;
    ctx.stroke();
    ctx.setLineDash([w * 0.005, w * 0.008]);
    ctx.lineDashOffset = i * w * 0.002;
    ctx.strokeStyle = threadDyes[i][1];
    ctx.lineWidth = w * 0.0055;
    ctx.stroke();
  });
  ctx.restore();
}

function wovenPadlock(x, y, w, t, turn) {
  const body = document.getElementById("unlock-body");
  const arch = document.getElementById("unlock-shackle");
  const h = (w * body.naturalHeight) / body.naturalWidth;
  // All geometry is relative to the center of the real slit in the painting.
  const left = -0.497 * w,
    top = -0.484 * h;
  const socketX = left + 0.268 * w,
    socketY = top + 0.055 * h;
  const release = Math.max(0, t - latchClick);
  const rise = ease(t, latchClick, 4.11),
    swing = ease(t, 4.01, 4.88);
  ctx.save();
  ctx.translate(x, y);
  // The body takes the torque around the seated shaft before springing back.
  ctx.rotate(
    -0.056 * gripPressure(t) +
      0.024 * Math.sin(release * 14) * Math.exp(-5 * release),
  );
  // The front faces the approaching hand, with the upper edge receding.
  ctx.transform(0.85, -0.043, 0, 1, 0, 0);
  hangingThreads(t, w);
  ctx.drawImage(body, left, top, w, h);
  ctx.save();
  ctx.translate(socketX, socketY);
  // The back rim sits behind the steel. The front lip hides its bottom edge.
  ctx.beginPath();
  ctx.rect(-2 * w, -2 * w, 4 * w, 2 * w);
  for (const center of [0, 0.467 * w]) {
    ctx.moveTo(center + 0.064 * w, 0);
    ctx.ellipse(center, 0, 0.064 * w, 0.017 * w, 0, 0, tau);
  }
  ctx.clip();
  const lift = w * 0.112 * rise;
  if (lift > 0) {
    const r = w * 0.048;
    const neck = r * Math.cos(swing * 0.99);
    const steel = ctx.createLinearGradient(-r, 0, r, 0);
    steel.addColorStop(0, "#45434b");
    steel.addColorStop(0.32, "#b2a394");
    steel.addColorStop(0.57, "#ede0c4");
    steel.addColorStop(1, "#444651");
    ctx.fillStyle = steel;
    ctx.beginPath();
    ctx.moveTo(-r, w * 0.022);
    ctx.lineTo(-neck, -lift - 2);
    ctx.lineTo(neck, -lift - 2);
    ctx.lineTo(r, w * 0.022);
    ctx.closePath();
    ctx.fill();
  }
  ctx.translate(0, -lift + w * 0.007);
  ctx.transform(Math.cos(swing * 0.99), -0.16 * swing, 0, 1, 0, 0);
  const aw = w * 0.598,
    ah = (aw * arch.naturalHeight) / arch.naturalWidth;
  ctx.drawImage(arch, -aw * 0.112, -ah * 0.942, aw, ah);
  ctx.restore();
  if (turn > 0) {
    // Rotate only the painted inner cylinder. Its outer brass bezel and
    // the yarn stay still. The insertion point is the rotation pivot.
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -0.004 * h, 0.049 * w, 0, tau);
    ctx.clip();
    ctx.rotate(1.23 * turn);
    ctx.drawImage(body, left, top, w, h);
    ctx.restore();
  }
  // A nick on the face of the plug follows the wrist inside the fixed bezel.
  ctx.save();
  ctx.rotate(1.23 * turn);
  ctx.beginPath();
  ctx.moveTo(0.012 * w, -0.048 * w);
  ctx.lineTo(0.020 * w, -0.046 * w);
  ctx.lineTo(0.014 * w, -0.028 * w);
  ctx.closePath();
  ctx.fillStyle = "#634525";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0.019 * w, -0.046 * w);
  ctx.lineTo(0.014 * w, -0.029 * w);
  ctx.strokeStyle = "#ffda90";
  ctx.lineWidth = 0.0038 * w;
  ctx.stroke();
  ctx.restore();
  // The round shaft seats in the top of the slot. Leave a narrow dark rim
  // visible beside it so the metal reads as recessed at both camera distances.
  const bore = 0.023 * w;
  const interior = ctx.createLinearGradient(-bore, 0, bore * 0.75, 0);
  interior.addColorStop(0, "#563720");
  interior.addColorStop(0.42, "#211912");
  interior.addColorStop(1, "#110f13");
  ctx.beginPath();
  ctx.ellipse(0, 0, bore * 0.77, bore, 0, 0, tau);
  ctx.fillStyle = interior;
  ctx.fill();
  ctx.lineWidth = 0.0028 * w;
  ctx.strokeStyle = "#cd9c58";
  ctx.stroke();
  ctx.restore();
}

function keyDepth(t) {
  return ease(t, 1.96, 2.67) * (1 - 0.1 * ease(t, 5.05, 5.7));
}

function villageLockMedium(t) {
  const establish = ease(t, -2.07, 0);
  const reach = ease(t, 0.06, 1.98);
  const turn = keyTurn(t);
  const open = ease(t, 3.69, 4.83);
  const push = ease(t, 0, 2.05),
    settle = ease(t, 3.85, 5.6);
  villageBackdrop(t, push - 0.48 * settle, open);
  // Cut just after the latch click to its moving steel leg, then ease back to the
  // keeper. The wrist can relax off screen as the shackle springs open.
  const latchClose = t >= 3.87 ? 1 - ease(t, 4.02, 5.27) : 0;
  const zoom =
    1.065 +
    (1 - establish) * 0.16 +
    0.095 * push -
    0.144 * settle +
    0.9 * latchClose;
  const cx =
    472 - (1 - establish) * 60 + 28 * push + 7 * settle + 118 * latchClose;
  const cy = 271 + 3 * push - 12 * settle - 145 * latchClose;
  ctx.save();
  ctx.translate(480, 270);
  ctx.scale(zoom, zoom);
  ctx.translate(-cx, -cy);
  wovenPadlock(villageSlot.x, villageSlot.y, 294, t, turn);
  keeperReaches(t, reach, keyDepth(t));
  ctx.restore();
}

function villageLockInsert(t) {
  const turn = keyTurn(t),
    back = ease(t, 3.5, 3.95);
  villageBackdrop(t, 1, 0);
  ctx.save();
  const zoom = 1.01 + 0.055 * ease(t, 1.94, 2.72) - 0.075 * back;
  ctx.translate(480 - 12 * turn, 269 + 10 * back);
  ctx.scale(zoom, zoom);
  ctx.translate(-480, -269);
  const x = 625,
    y = 284;
  wovenPadlock(x, y, 456, t, turn);
  turnPaintedKey(t, x, y, keyDepth(t), turn);
  ctx.restore();
}

// The tall edit is staged from the original layers at their native scale.
// It follows the keeper's gaze, then keeps the hand and bore on the same
// side of the frame as the camera tilts up with the rising steel.
function portraitVillageLock(t) {
  const approach = ease(t, 0.13, keyInsertCut);
  const seated = ease(t, keyInsertCut, 2.56);
  const rise = ease(t, latchClick, 4.54);
  const settle = ease(t, 4.52, 5.83);
  const turn = keyTurn(t);
  villageBackdrop(t, approach + seated - rise * 0.42, rise, true);
  ctx.save();
  ctx.translate(270, 480);
  if (t < keyInsertCut) {
    const zoom = 1.83 - 0.35 * approach;
    ctx.scale(zoom, zoom);
    ctx.translate(-355 - 151 * approach, -237 - 26 * approach);
    wovenPadlock(villageSlot.x, villageSlot.y, 294, t, turn);
    keeperReaches(t, ease(t, 0.06, 1.98), keyDepth(t));
  } else if (t < 5.18) {
    const zoom = 1.28 + 0.13 * seated - 0.14 * rise - 0.09 * settle;
    ctx.scale(zoom, zoom);
    ctx.translate(
      -448 - 81 * seated - 91 * rise,
      -283 + 177 * rise - 32 * settle,
    );
    const x = 625,
      y = 284;
    wovenPadlock(x, y, 456, t, turn);
    turnPaintedKey(t, x, y, keyDepth(t), turn);
  } else {
    // Match the size and position of the brass plug before pulling back
    // to see the keeper's expression and the daylight under the open arch.
    const returnToKeeper = ease(t, 5.18, 6.25);
    const zoom = lerp(1.92, 1.27, returnToKeeper);
    ctx.scale(zoom, zoom);
    ctx.translate(
      -lerp(652, 530, returnToKeeper),
      -194,
    );
    wovenPadlock(villageSlot.x, villageSlot.y, 294, t, turn);
    keeperReaches(t, 1, keyDepth(t));
  }
  ctx.restore();
}

function openVillageLock(t) {
  if (t >= keyInsertCut && t < 3.87) villageLockInsert(t);
  else villageLockMedium(t);
}
