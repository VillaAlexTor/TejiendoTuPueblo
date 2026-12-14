// In the arena the backup data takes the shape of the house on the title screen.
// Keep its warm materials intact as narrow exposures peel into the rift.
const memoryModel = [2, 115, -26];
const riftCenter = [158, 233, -123];
const threadInks = [
  "#71ecad",
  "#b1ffc3",
  "#ffd067",
  "#8edaff",
  "#f692de",
  "#ff827d",
  "#65dfd6",
  "#b3a0ff",
];

function drawMemoryHouse(cam, point, clock, missing, brightness) {
  const art = document.getElementById("archive-model");
  const p = cam.point(point);
  if (p.depth < 35) return;
  const size = p.scale * 164;
  const height = (size * art.height) / art.width;
  const x = p.x - size / 2;
  const y = p.y - height / 2 + 2 * Math.sin(clock * 2);
  const end = cam.point(riftCenter);
  const fade = Math.max(0.16, 1 - missing);
  aura(p.x, p.y, size * 0.68, "88,230,216", brightness * (0.1 + 0.12 * fade));
  ctx.save();
  ctx.globalAlpha = 0.84 + 0.16 * brightness;
  const bands = 43;
  for (let i = 0; i < bands; i++) {
    const u = i / (bands - 1);
    // The roof goes first, followed by the door, lock, and bottom of the rock.
    const depart = ease(missing, u * 0.77, 0.21 + u * 0.77);
    if (depart >= 1) continue;
    const startY = Math.floor((i * art.height) / bands);
    const crop = Math.floor(((i + 1) * art.height) / bands) - startY;
    const arc = Math.sin(Math.PI * depart);
    const dx = (end.x - p.x) * depart + arc * (8 + (i % 4) * 7) * p.scale;
    const dy = (end.y - p.y) * depart - arc * (19 + (i % 3) * 7) * p.scale;
    ctx.globalAlpha = (1 - depart * depart) * (0.84 + brightness * 0.16);
    ctx.drawImage(
      art,
      0,
      startY,
      art.width,
      crop,
      x + dx + size * depart * 0.42,
      y + (startY * height) / art.height + dy,
      size * (1 - 0.84 * depart),
      (crop * height) / art.height + 0.35,
    );
  }
  ctx.restore();
}

function plinth(cam, clock, powered) {
  const [x, , z] = memoryModel;
  const radius = 85;
  const rim = (y, r) =>
    Array.from({ length: 8 }, (_, i) => {
      const angle = (i * tau) / 8 + Math.PI / 8;
      return [x + Math.cos(angle) * r, y, z + Math.sin(angle) * r * 0.67];
    });
  const top = rim(32, radius),
    foot = rim(15, radius * 0.87);
  const faces = top
    .map((v, i) => {
      const j = (i + 1) % top.length;
      return {
        points: [v, top[j], foot[j], foot[i]],
        depth: cam.point(mix3(v, top[j], 0.5)).depth,
        i,
      };
    })
    .sort((a, b) => b.depth - a.depth);
  for (const { points, i } of faces)
    surfaceWorld(
      cam,
      points,
      ["#38324b", "#251f39", "#484059", "#292941"][i % 4],
      "#5b516a",
    );
  surfaceWorld(cam, top, "#28273e", "#8e86a2");
  const upper = rim(33, 76);
  traceWorld(cam, [...upper, upper[0]], powered ? "#81ddcf" : "#bd7779", 1.8);
  for (let i = 0; i < 3; i++) {
    const r = 25 + i * 12 + Math.sin(clock * 2 + i) * 2;
    groundRing(
      cam,
      x,
      z,
      r,
      powered ? 0.21 : 0.12,
      powered ? "100,240,218" : "225,116,113",
    );
  }
}

function cartridge(cam, center, angle, index, light, size = 1) {
  const front = [
    [-23, -25],
    [18, -25],
    [23, -20],
    [23, 24],
    [18, 29],
    [-20, 29],
    [-23, 23],
  ];
  const world = (x, y, z) => [
    center[0] + size * (x * Math.cos(angle) + z * Math.sin(angle)),
    center[1] + size * y,
    center[2] + size * (z * Math.cos(angle) - x * Math.sin(angle)),
  ];
  const face = (ring, z) => ring.map(([x, y]) => world(x, y, z));
  const frontV = face(front, 5),
    backV = face(front, -5);
  for (let i = 0; i < front.length; i++) {
    const j = (i + 1) % front.length;
    surfaceWorld(
      cam,
      [backV[i], backV[j], frontV[j], frontV[i]],
      i > 2 ? "#b0a9b4" : "#484356",
      "#373044",
      0.7,
    );
  }
  surfaceWorld(cam, frontV, "#454356", "#c1bfca", 1.2);
  surfaceWorld(
    cam,
    face(
      [
        [-18, -11],
        [18, -11],
        [18, 21],
        [-18, 21],
      ],
      5.4,
    ),
    "#22253c",
    "#8c899e",
    0.7,
  );
  const color = light > 0 ? "#b4ffdf" : "#ffbe99";
  for (let k = 0; k < 3; k++)
    traceWorld(
      cam,
      [world(-13, -16 - k * 2.3, 5.6), world(8, -16 - k * 2.3, 5.6)],
      "#d0ad79",
      1.4,
    );
  if (index === -1) {
    // The test-cradle close-up shows the common connector on the back.
    for (let k = 0; k < 5; k++)
      traceWorld(
        cam,
        [world(-10 + k * 5, 0, 5.8), world(-10 + k * 5, 10, 5.8)],
        "#a89a94",
        2,
      );
  }
  // The records share the same A/B/C identifiers as the player's choices.
  const marks = [
    [[[-9,-5],[0,16],[9,-5]],[[-6,2],[6,2]]],
    [[[-7,-5],[-7,16],[4,16],[8,12],[8,8],[4,5],[-7,5]],[[4,5],[9,2],[9,-2],[5,-5],[-7,-5]]],
    [[[8,13],[4,16],[-4,16],[-9,11],[-9,0],[-4,-5],[4,-5],[8,-2]]],
  ];
  for (const stroke of marks[index] ?? []) {
    traceWorld(cam, stroke.map(([x,y]) => world(x,y,5.8)), color,
      Math.max(1.3, 2.7 * cam.point(center).scale));
  }
  const led = cam.point(world(15, 24, 6));
  if (led.depth > 30) {
    aura(
      led.x,
      led.y,
      5 * led.scale,
      light > 0 ? "109,242,214" : "250,120,91",
      0.4,
    );
    ellipse(led.x, led.y, 1.25 * led.scale, led.scale, color);
  }
}

// Thin, irregular opposing lips around a dark aperture. Its interior shows
// records being pulled inward in perspective, so the void has visible depth.
function tearEdge(u, opening, t, upper) {
  const edge = Math.sin(u * Math.PI);
  const tooth = Math.sin(u * 43 + 0.5 * t) * 2;
  return [
    riftCenter[0] + (u - 0.5) * 384 * (0.16 + opening * 0.84),
    riftCenter[1] +
      (u - 0.5) * 69 +
      Math.sin(u * 16) * 7 * edge +
      edge * opening * (upper ? 35 + tooth : tooth - 26),
    riftCenter[2] - 9 * Math.cos(u * 15) * edge + (upper ? 0 : 1),
  ];
}

function skyTear(cam, t, opening, mending, vortexTime = t) {
  if (opening <= 0.002) return;
  const center = cam.point(riftCenter);
  if (center.depth < 32) return;
  const upper = [],
    lower = [];
  const tint = [
    lerp(247, 120, mending),
    lerp(98, 243, mending),
    lerp(83, 208, mending),
  ]
    .map(Math.round)
    .join(",");
  for (let i = 0; i <= 44; i++) {
    upper.push(tearEdge(i / 44, opening, t, true));
    lower.push(tearEdge(i / 44, opening, t, false));
  }
  aura(
    center.x,
    center.y,
    Math.min(380, 172 * center.scale),
    tint,
    0.18 * opening,
  );
  surfaceWorld(cam, [...upper, ...lower.slice().reverse()], "#09060e");
  const outline = [...upper, ...lower.slice().reverse()].map(cam.point);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(outline[0].x, outline[0].y);
  for (const p of outline.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.clip();
  const depthPaint = ctx.createRadialGradient(
    center.x + 6,
    center.y,
    1,
    center.x,
    center.y,
    Math.max(20, 170 * center.scale),
  );
  depthPaint.addColorStop(0, "#140b20");
  depthPaint.addColorStop(0.27, "#482139");
  depthPaint.addColorStop(0.55, "rgba(" + tint + ",.48)");
  depthPaint.addColorStop(0.78, "#642e43");
  depthPaint.addColorStop(1, "#211228");
  ctx.fillStyle = depthPaint;
  ctx.fillRect(-100, -100, 1160, 740);
  for (let i = 0; i < 7; i++) {
    const u = (i / 7 + vortexTime * 0.14) % 1;
    const radius = 11 + (1 - u) ** 2 * 150;
    const curve = [];
    for (let n = 0; n <= 38; n++) {
      const a = (n * tau) / 38 + u * 1.2;
      curve.push([
        riftCenter[0] + radius * Math.cos(a),
        riftCenter[1] + radius * Math.sin(a) * 0.48,
        riftCenter[2] - u * 99,
      ]);
    }
    traceWorld(cam, curve, "rgba(" + tint + "," + 0.52 * (1 - u) + ")", 1.7);
  }
  ctx.restore();
  for (const lip of [upper, lower]) {
    const folded = lip.map(([x, y, z], i) => [
      x,
      y + (lip === upper ? 1 : -1) * Math.sin((i * Math.PI) / 44) * opening * 9,
      z - 15 * opening,
    ]);
    surfaceWorld(
      cam,
      [...lip, ...folded.reverse()],
      lip === upper ? "rgba(239,158,136,.49)" : "rgba(147,83,115,.54)",
    );
    traceWorld(cam, lip, "rgba(" + tint + ",.16)", 7);
    traceWorld(cam, lip, "rgba(" + tint + ",.84)", 2.3);
  }
}

function stitchSky(cam, t, progress, opening) {
  const start = [memoryModel[0], 113, memoryModel[2]];
  const colors = threadInks;
  for (let i = 0; i < colors.length; i++) {
    const amount = ease(progress, i * 0.05, 0.55 + i * 0.05);
    if (!amount) continue;
    const across = 0.12 + i * 0.096;
    const upperFirst = i % 2 === 0;
    const entry = tearEdge(across, opening, t, upperFirst);
    const exit = tearEdge(across + 0.075, opening, t, !upperFirst);
    const angle = (i * tau) / colors.length;
    const points = [];
    for (let n = 0; n <= 30; n++) {
      const u = (n / 30) * amount;
      const p = mix3(start, entry, u);
      const twist = angle + u * 4.7 + t * 1.2;
      const bow = Math.sin(u * Math.PI);
      p[0] += Math.cos(twist) * 34 * bow;
      p[1] += (32 + Math.sin(twist) * 27) * bow;
      p[2] += Math.sin(twist) * 40 * bow;
      points.push(p);
    }
    const through = ease(progress, 0.42 + i * 0.038, 0.68 + i * 0.037);
    if (through > 0) points.push(mix3(entry, exit, through));
    ctx.save();
    ctx.globalAlpha = Math.min(1, opening * 4);
    traceWorld(cam, points, colors[i], 2.25);
    const tip = cam.point(points.at(-1));
    if (tip.depth > 30) aura(tip.x, tip.y, 7, "152,255,220", 0.5);
    ctx.restore();
  }
}
