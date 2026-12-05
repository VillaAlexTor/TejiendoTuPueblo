// Edit points on the existing 30 fps performance. The wide release keeps the
// scale of the jump legible between the two closer camera positions.
const cuts = { charge: 33 / 30, release: 74 / 30, track: 87 / 30, eyes: 109 / 30, guard: 126 / 30 };

function attackCoverage(t) {
  if (t >= cuts.guard) guardClose(t);
  else if (t >= cuts.eyes) glanceClose(t);
  else if (t >= cuts.track) trackProjectile(t);
  else if (t >= cuts.charge && t < cuts.release) chargeClose(t);
  else wideAttack(t);
}

// Camera on the near side of the action line, travelling toward the hero.
// World X runs from hero to caster, Y is height and Z recedes into the arena.
function flightCamera(head, progress) {
  const yaw = lerp(0.75, 1.00, progress);
  const focal = lerp(485, 510, progress);
  const distance = lerp(311, 283, progress);
  const height = lerp(78, 65, progress);
  const lead = lerp(60, 82, progress);
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  const horizon = lerp(355, 366, progress);
  const center = lerp(541, 408, progress);
  const target = head.x - lead;
  function project(x, y, z = 0) {
    const dx = x - target;
    const depth = distance - dx * sin + z * cos;
    const scale = focal / Math.max(depth, 30);
    return { x: center + (dx * cos + z * sin) * scale, y: horizon - (y - height) * scale, scale, depth };
  }
  return { project, target, distance, focal, height, center, horizon, sin, cos };
}

let trackFloor;
function rockMap() {
  if (trackFloor) return trackFloor;
  const ground = document.getElementById("ground");
  const tile = document.createElement("canvas");
  tile.width = 512;
  tile.height = 256;
  const c = tile.getContext("2d", { willReadFrequently: true });
  // Mirror the original rocky floor at the borders so the moving camera can
  // pass its edge. Both axes wrap seamlessly, including when looking obliquely.
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    c.save();
    c.translate(x * 512, y * 256);
    c.scale(x ? -1 : 1, y ? -1 : 1);
    c.drawImage(ground, ground.width * 0.36, ground.height * 0.65,
      ground.width * 0.42, ground.height * 0.31, 0, 0, 256, 128);
    c.restore();
  }
  const surface = document.createElement("canvas");
  surface.width = 960;
  surface.height = 540;
  const paint = surface.getContext("2d");
  const pixels = paint.createImageData(960, 540);
  trackFloor = { tile: c.getImageData(0, 0, 512, 256).data, surface, paint, pixels };
  return trackFloor;
}

function trackingGround(cam, headX) {
  const ground = rockMap();
  const { pixels, tile } = ground;
  const top = Math.max(0, Math.floor(cam.horizon));
  for (let y = top; y < 540; y++) {
    const depth = cam.focal * cam.height / Math.max(0.5, y + 0.5 - cam.horizon);
    const across = depth / cam.focal;
    const dx = across * cam.cos, dz = across * cam.sin;
    let wx = cam.target - (depth - cam.distance) * cam.sin - cam.center * dx;
    let wz = (depth - cam.distance) * cam.cos - cam.center * dz;
    const clarity = 0.95 * clamp((1700 - depth) / 1130);
    let idx = y * 960 * 4;
    for (let x = 0; x < 960; x++, idx += 4, wx += dx, wz += dz) {
      const u = Math.floor(wx * 1.18) & 511;
      const v = Math.floor(wz * 1.04) & 255;
      const texel = (v * 512 + u) * 4;
      const pool = Math.max(0, 1 - Math.abs(wz) / 82) * clamp(1 + (wx - headX) / 90);
      pixels.data[idx] = 4 + clarity * (tile[texel] + 33 * pool);
      pixels.data[idx + 1] = 4 + clarity * (tile[texel+1] + 4 * pool);
      pixels.data[idx + 2] = 11 + clarity * (tile[texel+2] + 8 * pool);
      pixels.data[idx + 3] = 255;
    }
  }
  if (top < 540) {
    ground.paint.putImageData(pixels, 0, 0, 0, top, 960, 540 - top);
    ctx.drawImage(ground.surface, 0, top, 960, 540 - top, 0, top, 960, 540 - top);
  }
}

function passingGravel(cam, headX, inFront) {
  for (let i = 0; i < 68; i++) {
    const wx = 90 + (i * 193) % 630;
    const wz = (i * 137) % 280 - 148;
    if ((wz < -67) !== inFront) continue;
    const wake = clamp((wx - headX + 24) / 135);
    const lift = Math.sin(wake * Math.PI) * (9 + i % 24);
    const point = cam.project(wx + wake * 6, lift, wz);
    if (point.depth < 45 || point.x < -30 || point.x > 990 || point.y > 564) continue;
    flyingStone(point.x, point.y, (1.4 + (i % 5) * 0.78) * point.scale, i * 2.3 + wake * 2.5);
  }
}

// Project successive cross sections rather than stretching a flat laser:
// the tail passes close to the lens, the head stays sharp on the far side.
function beamInPerspective(cam, head, hand, radius, t) {
  const sections = [];
  for (let j = 0; j <= 48; j++) {
    const u = j / 48;
    const point = cam.project(lerp(head.x, hand.x, u), 421 - lerp(head.y, hand.y, u));
    sections.push({ ...point, width: radius * point.scale * (0.82 - 0.22 * u) *
      (1 + 0.075 * Math.sin(23 * u + 17 * t)) });
    if (point.depth < 45 || point.x > 1390) break;
  }
  const front = sections[0], end = sections.at(-1);
  const angle = Math.atan2(end.y - front.y, end.x - front.x);
  const nx = -Math.sin(angle), ny = Math.cos(angle);
  for (const [width, color] of [[1.62,"rgba(242,31,54,.13)"],[1.22,"rgba(251,47,60,.47)"],
    [0.97,"#e82c43"],[0.72,"#ff8050"],[0.42,"#ffeccc"],[0.19,"#fffcef"]]) {
    ctx.beginPath();
    for (const side of [-1, 1]) {
      for (let i = 0; i < sections.length; i++) {
        const s = sections[side < 0 ? i : sections.length - 1 - i];
        const offset = side * s.width * width;
        if (side < 0 && i === 0) ctx.moveTo(s.x + nx * offset, s.y + ny * offset);
        else ctx.lineTo(s.x + nx * offset, s.y + ny * offset);
      }
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  for (let i = 0; i < 3; i++) {
    const s = sections[Math.floor(((i / 3 + t * 1.26) % 1) * sections.length)];
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.width * 0.34, s.width * 1.15, angle - 0.2, 1.6, 4.7);
    ctx.strokeStyle = "rgba(255,201,157,.70)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const phase = (t * 1.18 + i * 0.38) % 1;
    const start = Math.floor(phase * (sections.length - 1));
    const side = i % 2 ? 1 : -1;
    const filament = sections.slice(start, start + 15).map((s, j) => {
      const offset = side * s.width * (0.60 + 0.34 * Math.sin(j * 0.24 + t * 9 + i));
      return [s.x + nx * offset, s.y + ny * offset];
    });
    if (filament.length >= 2) line(filament, "rgba(255,213,167,.78)", 2.5);
  }
  coreDetail(front.x, front.y, radius * front.scale, t);
}

function trackProjectile(t) {
  const action = attackAction(t);
  const { heroX, heroLift, bossX, bossScale, lift, radius, flight } = action;
  const guard = fighterAnchors(false, fighterPose(false, t).pins, heroX, 421 - heroLift, 0.424);
  const hand = fighterAnchors(true, fighterPose(true, t).pins, bossX, 420 - lift, bossScale);
  const head = projectilePosition(action, hand, guard);
  const cam = flightCamera(head, ease(t, cuts.track, cuts.eyes));
  ctx.fillStyle = "#04040b";
  ctx.fillRect(0, 0, 960, 540);
  aura(540, cam.horizon - 26, 360, "85,51,111", 0.20);
  trackingGround(cam, head.x);
  passingGravel(cam, head.x, false);
  const hero = cam.project(heroX, 0);
  ctx.save();
  ctx.translate(hero.x, hero.y);
  ctx.scale(hero.scale, hero.scale);
  ctx.translate(-heroX, -421);
  ellipse(heroX, 422, 41 - 0.37 * heroLift, 4.4, "rgba(5,5,16,.78)");
  drawFighter(false, t, heroX, 421 - heroLift, 0.424, 0.75 * flight);
  ctx.restore();
  beamInPerspective(cam, head, hand, radius, t);
  passingGravel(cam, head.x, true);
}

function frameOutcome(t, hit, fall, stagger, kick) {
  let x, y, zoom, roll;
  if (hit) {
    // Follow the fall down to the rock; give the hero room to rise in frame.
    const recover = ease(t, 1.82, 3.62);
    x = lerp(209 - 16 * fall, 472, recover);
    y = lerp(316 + 43 * fall, 274, recover);
    zoom = lerp(1.92 + 0.12 * fall, 1.04, recover);
    roll = -0.032 * pulse(t, 0.49, 1.13, 1.76);
  } else {
    // Pan with the returned seal, briefly widen at its highest speed and
    // catch Mordibyte on the same side of the screen when it lands.
    const pan = ease(t, 0.94, 1.70);
    const settle = ease(t, 2.36, 3.69);
    x = lerp(lerp(239, 683, pan), 482, settle);
    y = lerp(lerp(314, 282, pan) - 50 * stagger, 272, settle);
    zoom = lerp(1.79 - 0.51 * pulse(t, 1.00, 1.30, 1.70) - 0.42 * stagger, 1.01, settle);
    roll = 0.022 * pulse(t, 1.02, 1.46, 1.85);
  }
  ctx.translate(480, 270);
  ctx.rotate(roll);
  ctx.scale(zoom, zoom);
  ctx.translate(-x + 3 * kick * Math.sin(t * 47), -y + 3 * kick);
}
