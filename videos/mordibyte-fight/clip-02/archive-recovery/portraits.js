// Corresponding points in the two 887px exposures: hood/eyes, shoulders,
// wrists and fingertips, then the trailing cables or hair and tie.
const tearGesture = [
  [
    [293, 347],
    [375, 329],
    [334, 11],
    [109, 349],
    [510, 342],
    [324, 407],
    [115, 486],
    [43, 647],
    [177, 565],
    [236, 488],
    [352, 480],
    [357, 542],
    [665, 415],
    [751, 557],
    [605, 587],
    [526, 524],
    [396, 477],
    [403, 528],
    [533, 563],
    [391, 673],
    [679, 120],
    [787, 57],
    [806, 249],
    [38, 827],
  ],
  [
    [288, 251],
    [402, 211],
    [383, 7],
    [150, 354],
    [585, 289],
    [341, 317],
    [130, 484],
    [4, 579],
    [49, 529],
    [71, 444],
    [124, 366],
    [150, 497],
    [708, 399],
    [831, 527],
    [752, 592],
    [672, 512],
    [545, 466],
    [529, 532],
    [620, 590],
    [362, 646],
    [691, 129],
    [792, 63],
    [840, 235],
    [21, 826],
  ],
];
const keyGesture = [
  [
    [432, 337],
    [565, 312],
    [411, 19],
    [158, 182],
    [642, 246],
    [528, 402],
    [522, 454],
    [361, 386],
    [155, 409],
    [81, 696],
    [357, 694],
    [446, 580],
    [529, 586],
    [660, 506],
    [707, 678],
    [649, 569],
    [601, 513],
    [725, 555],
    [782, 392],
    [852, 443],
    [826, 505],
    [708, 607],
    [409, 524],
    [262, 629],
    [21, 673],
    [713, 561],
  ],
  [
    [444, 357],
    [562, 336],
    [417, 17],
    [164, 185],
    [642, 251],
    [527, 413],
    [511, 458],
    [359, 394],
    [155, 412],
    [93, 718],
    [368, 766],
    [432, 674],
    [531, 675],
    [664, 514],
    [693, 682],
    [670, 581],
    [662, 517],
    [716, 528],
    [740, 424],
    [790, 410],
    [838, 469],
    [727, 604],
    [413, 529],
    [271, 650],
    [18, 676],
    [716, 549],
  ],
];

function recoveryPortrait(id, poses, time, mix) {
  const art = paintings(id);
  const pins = poses[0].map(([x, y], i) => {
    const drag =
      (i > 19 ? -0.047 : i < 7 ? 0.028 : -0.014) * Math.sin(Math.PI * mix);
    const amount = mix + drag;
    return [
      lerp(x, poses[1][i][0], amount) +
        Math.sin(time * 2.4 + i * 0.18) * (i > 19 ? 4.9 : 1.2),
      lerp(y, poses[1][i][1], amount) +
        Math.sin(time * 3.2 + i * 0.11) * (i > 19 ? 3.5 : 1.4),
    ];
  });
  exposePortrait(art, poses, pins, mix);
  ctx.drawImage(art.surface, -art.celPad, -art.celPad);
  return { pins, art };
}

function pryOpenSky(t) {
  const movement = ease(t, 0.82, 1.86);
  const push = ease(t, 0.7, 2.1);
  portraitBackdrop(t, 93 * push, 508);
  ctx.save();
  ctx.translate(473 - 47 * push, 270 + 14 * push);
  ctx.rotate(-0.064 + push * 0.105);
  const zoom = 0.76 + push * 0.19;
  ctx.scale(zoom, zoom);
  ctx.translate(-385, -421);
  const { pins } = recoveryPortrait("eclipse-close", tearGesture, t, movement);
  const [lx, ly] = pins[10],
    [rx, ry] = pins[16];
  const cx = (lx + rx) / 2,
    cy = (ly + ry) / 2;
  const open = ease(t, 0.85, 1.85);
  aura(cx, cy, 63 + open * 140, "246,95,69", 0.14 + open * 0.21);
  const lip = [];
  for (let i = 0; i <= 35; i++) {
    const u = i / 35,
      a = Math.sin(u * Math.PI);
    lip.push([
      lerp(lx, rx, u),
      lerp(ly, ry, u) + a * (Math.sin(u * 27 + t * 3) * 3.4 - open * 12),
    ]);
  }
  ctx.beginPath();
  ctx.moveTo(...lip[0]);
  for (const p of lip.slice(1)) ctx.lineTo(...p);
  for (let i = 35; i >= 0; i--) {
    const u = i / 35;
    ctx.lineTo(lip[i][0], lip[i][1] + Math.sin(u * Math.PI) * open * 26);
  }
  ctx.closePath();
  ctx.fillStyle = "#100812";
  ctx.fill();
  line(lip, "#d36366", 4.8);
  line(lip, "#ffe1bd", 1.3);
  for (let i = 0; i < 9; i++) {
    const u = (i / 9 + t * 0.17) % 1,
      k = Math.floor(u * 35);
    const p = lip[k];
    line(
      [
        [p[0], p[1]],
        [p[0] - 5 * open, p[1] - open * (9 + (i % 3) * 5)],
      ],
      "#ffb799",
      1.2,
    );
  }
  const eye = pins[0];
  aura(eye[0] + 24, eye[1] - 5, 42, "255,155,100", 0.18 + open * 0.46);
  ctx.restore();
}

function villageKey(x, y, scale, turn, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(scale, scale);
  aura(0, -9, 50, "68,247,206", 0.33 + 0.055 * Math.sin(t * 4));
  const prop = document.getElementById("village-key");
  const height = 84;
  const width = (height * prop.naturalWidth) / prop.naturalHeight;
  ctx.drawImage(prop, -width / 2, -height * 0.64, width, height);
  ctx.restore();
}

function receiveKey(t) {
  const approach = ease(t, 3.68, 5.47);
  const catchKey = ease(t, 4.63, 5.46);
  portraitBackdrop(t, -63 * approach, 507);
  ctx.save();
  ctx.translate(459 - 16 * approach, 259 + 17 * approach);
  ctx.rotate(0.029 - 0.045 * approach);
  const zoom = 0.7 + approach * 0.079;
  ctx.scale(zoom, zoom);
  ctx.translate(-419, -407);
  const { pins, art } = recoveryPortrait(
    "keeper-close",
    keyGesture,
    t,
    catchKey,
  );
  const palm = pins.at(-1);
  const falling = ease(t, 3.72, 4.77);
  const x = palm[0] + 57 * (1 - falling),
    y = palm[1] - 23 - (1 - falling) * 193;
  villageKey(
    x,
    y,
    1.24 + 0.17 * (1 - falling),
    -0.35 + (1 - falling) * 2.15,
    t,
  );
  // Only the lower shaft goes behind the front fingers when the hand closes.
  if (catchKey > 0.04) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(palm[0] + 15, palm[1] + 22, 46, 13 * catchKey, -0.41, 0, tau);
    ctx.clip();
    ctx.drawImage(art.surface, -art.celPad, -art.celPad);
    ctx.restore();
  }
  ctx.restore();
}
