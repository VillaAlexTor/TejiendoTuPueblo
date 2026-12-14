function pressureRing(x, y, age, size) {
  if (age <= 0 || age >= 0.7) return;
  const spread = 1 - (1 - age / 0.7) ** 2;
  ctx.save();
  ctx.globalAlpha = Math.sin(Math.PI * spread) * 0.55;
  ctx.strokeStyle = "#ffac91";
  ctx.lineWidth = 2.4 - 1.7 * spread;
  ctx.beginPath();
  ctx.ellipse(
    x + spread * 13,
    y,
    4 + spread * 10,
    (0.35 + spread) * size,
    0.13,
    -1.43,
    4.23,
  );
  ctx.stroke();
  ctx.restore();
}

function dustWake(x, t, scale) {
  if (t <= 0 || t > 1.1) return;
  ctx.save();
  ctx.translate(x, 417);
  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.sin((Math.PI * t) / 1.1) * 0.51;
  for (let i = 0; i < 13; i++) {
    const side = i % 2 ? 1 : -1;
    const drift = (8 + i * 4.1) * t;
    const h = (8 + (i % 4) * 5) * Math.sin((Math.PI * t) / 1.1);
    const px = side * drift;
    const py = -h + (i % 3);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(
      px + side * 6,
      py - 2,
      px + side * (9 + t * 7),
      py + 4,
    );
    ctx.strokeStyle = i % 4 === 0 ? "#eca68d" : "#938298";
    ctx.lineWidth = 1 + (i % 3);
    ctx.stroke();
  }
  ctx.restore();
}

// Quantize each oscillator to whole revolutions over the six-second
// cycle, preserving the phase of the attack and both branching films.
function orbitPhase(t, rate, cycle = 0, period = tau) {
  return t*rate + period*Math.round(6*rate/period)*cycle;
}

function redCore(x, y, radius, t, cycle) {
  if (radius < 0.1) return;
  ctx.save();
  ctx.translate(x, y);
  aura(0, 0, radius * 3.3, "255,41,44", 0.55);
  const glow = ctx.createRadialGradient(
    -radius * 0.28,
    -radius * 0.2,
    0,
    0,
    0,
    radius,
  );
  glow.addColorStop(0, "#fff8dc");
  glow.addColorStop(0.36, "#ffe4a3");
  glow.addColorStop(0.63, "#ff7947");
  glow.addColorStop(0.87, "#ff3036");
  glow.addColorStop(1, "#b40e33");
  ellipse(0, 0, radius, radius, glow);
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      radius * 1.26,
      radius * 0.64,
      orbitPhase(t,2.9,cycle) + (i * Math.PI) / 2,
      0.35,
      4.8,
    );
    ctx.strokeStyle = "#ffb5a3";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();
}

function blastTrail(x, y, source, radius, t, cycle) {
  const length = Math.hypot(source.x - x, source.y - y);
  if (length < 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(source.y - y, source.x - x));
  // Shock fronts travel down the beam, each opening into a broken crescent.
  for (let i = 0; i < 4; i++) {
    const phase = (i / 4 + orbitPhase(t,.84,cycle,1)) % 1;
    const size = radius * (0.64 + phase * 0.99);
    ctx.save();
    ctx.globalAlpha = Math.min(1, length / 100) * Math.sin(phase * Math.PI);
    ctx.translate(length * (1 - phase), 0);
    ctx.rotate(0.13);
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.32, size, 0, 1.64, 4.68);
    ctx.ellipse(-4, 0, size * 0.31, size * 0.93, 0, 4.68, 1.64, true);
    ctx.fillStyle = "#ffc5a3";
    ctx.fill();
    ctx.restore();
  }
  // The emitter feeds the entire column. Traveling crests scallop its
  // silhouette while the near-white plasma stays continuous to the palms.
  for (const [width, color] of [
    [1.85, "rgba(239,18,61,.13)"],
    [1.35, "rgba(255,38,51,.39)"],
    [1.04, "#e72c43"],
    [0.78, "#ff8451"],
    [0.51, "#ffedd2"],
    [0.27, "#fffbed"],
  ]) {
    ctx.beginPath();
    for (const side of [-1, 1]) {
      for (let j = 0; j <= 64; j++) {
        const u = side < 0 ? j / 64 : 1 - j / 64;
        const wave =
          Math.sin(u * 20 + orbitPhase(t,16,cycle)) + 0.5 * Math.sin(u * 51 + orbitPhase(t,21,cycle) + side);
        const w =
          radius *
          width *
          (0.85 - 0.44 * u + 0.17 * Math.cos(u * 8)) *
          (1 + wave * 0.12);
        const py =
          Math.sin(u * Math.PI) * Math.sin(u * 7 + orbitPhase(t,5,cycle)) * 3 + side * w;
        if (side === -1 && j === 0) ctx.moveTo(0, py);
        else ctx.lineTo(u * length, py);
      }
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  // Unequal lengths and separate phases break up the outline like inked
  // speed strokes. The core stays continuous as these wisps peel away.
  for (let i = 0; i < 7; i++) {
    const phase = (i * 0.618 + orbitPhase(t,.57+(i%3)*.07,cycle,1)) % 1;
    const start = 1.05 - phase * 1.32;
    const span = 0.09 + (i % 4) * 0.043;
    const side = i % 2 ? -1 : 1;
    ctx.save();
    ctx.globalAlpha = 0.78 * Math.sin(phase * Math.PI);
    ctx.beginPath();
    for (const edge of [0, 1]) {
      for (let j = 0; j <= 12; j++) {
        const v = edge === 0 ? j / 12 : 1 - j / 12;
        const u = clamp(start + v * span);
        const arch = Math.sin(Math.PI * v);
        const distance = 0.64 + 0.16 * Math.sin(15 * u + i - orbitPhase(t,5,cycle)) + arch * (0.23 + i * 0.046);
        const py = side * radius * (1.2 - 0.43 * u) * distance + edge * 2.4 * arch;
        if (edge === 0 && j === 0) ctx.moveTo(length * u, py);
        else ctx.lineTo(length * u, py);
      }
    }
    ctx.closePath();
    ctx.fillStyle = i % 3 ? "#ffb493" : "#fff0cf";
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function gatheringVortex(x, y, t, power) {
  if (power <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = power;
  aura(0, 0, 169, "250,24,66", 0.44);
  // Curved ink slashes spiral inward. Their pointed ends stay outside the core.
  for (let i = 0; i < 16; i++) {
    const age = (i * 0.618 + t * 0.89) % 1;
    const a = i * 2.39 + age * 1.4;
    const radius = 31 + (1 - age) ** 1.4 * (74 + (i % 4) * 14);
    ctx.save();
    ctx.rotate(a);
    ctx.globalAlpha = power * Math.sin(age * Math.PI);
    ctx.beginPath();
    ctx.moveTo(radius, -3);
    ctx.quadraticCurveTo(radius + 18, -16, radius + 35, -42);
    ctx.quadraticCurveTo(radius + 23, -16, radius, 3);
    ctx.closePath();
    ctx.fillStyle = i % 3 ? "#ff7456" : "#ffecc6";
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function rushLines(t, strength) {
  if (strength <= 0) return;
  ctx.save();
  const focus = [260, 330];
  for (let i = 0; i < 48; i++) {
    const edgeX = ((i * 197) % 1090) - 55;
    const edgeY = i % 2 ? -70 : 601;
    const dx = edgeX - focus[0],
      dy = edgeY - focus[1];
    const cycle = (t * 0.89 + i * 0.618) % 1;
    const start = 1.18 - cycle * 0.35;
    const end = start - 0.17 - (i % 5) * 0.033;
    ctx.globalAlpha =
      strength * Math.sin(cycle * Math.PI) * (i % 5 ? 0.33 : 0.65);
    ctx.fillStyle = i % 4 ? "#ae86bc" : "#ffcab7";
    ctx.beginPath();
    ctx.moveTo(focus[0] + dx * start - 2, focus[1] + dy * start);
    ctx.lineTo(focus[0] + dx * end, focus[1] + dy * end);
    ctx.lineTo(focus[0] + dx * start + 2, focus[1] + dy * start);
    ctx.fill();
  }
  ctx.restore();
}

function flyingStone(x, y, size, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(-size, -size * 0.2);
  ctx.lineTo(-size * 0.27, -size * 0.69);
  ctx.lineTo(size * 0.78, -size * 0.47);
  ctx.lineTo(size, size * 0.42);
  ctx.lineTo(0, size * 0.65);
  ctx.closePath();
  ctx.fillStyle = "#49364d";
  ctx.fill();
  line(
    [
      [-size, -size * 0.2],
      [-size * 0.27, -size * 0.69],
      [size * 0.78, -size * 0.47],
    ],
    "#f0aa87",
    Math.max(1, size * 0.18),
  );
  ctx.restore();
}

function arenaWake(t, flight, charge, release) {
  // Gravel levitates before launch; the advancing pressure front flings
  // successive patches outward, from the far bank to the hero's feet.
  for (let i = 0; i < 48; i++) {
    const u = (i * 0.618034) % 1;
    const ground = 409 + ((i * 31) % 68);
    const origin = 635 - u * 432;
    // Invert the two smoothstep flight curves to time the gravel at this spot.
    const fast = u < 0.8;
    const distance = fast ? u / 0.8 : (u - 0.8) / 0.2;
    const elapsed = 0.5 - Math.sin(Math.asin(1 - 2 * distance) / 3);
    const arrival = fast ? lerp(2.54, 3.11, elapsed) : lerp(3.11, 4.72, elapsed);
    const age = t - arrival;
    const lift = pulse(t, 0.71, 2.3, 2.75) * Math.max(0, 1 - u * 3) * charge;
    const arc = Math.max(0, age * (1.07 - age));
    const height = lift * (26 + (i % 5) * 9) + arc * (85 + (i % 7) * 39);
    if (height < 1) continue;
    const px = origin - clamp(age) * (18 + (i % 8) * 8);
    flyingStone(px, ground - height, 2 + (i % 6), i + t * (1 + (i % 3)));
  }
  if (release <= 0) return;
  ctx.save();
  ctx.translate(727 - 280 * flight, 417);
  ctx.scale(1, 0.13);
  aura(0, 0, 90 + 320 * flight, "255,74,57", release * 0.34);
  ctx.restore();
}

function drawPasswordLock(x, y, color = "#80182e") {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = color;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-5, -2);
  ctx.arc(0, -5, 5, Math.PI, Math.PI * 2);
  ctx.lineTo(5, -2);
  ctx.stroke();
  ctx.strokeRect(-9, -2, 18, 12);
  ctx.fillStyle = color;
  for (const dot of [-5, 0, 5]) {
    ctx.beginPath();
    ctx.arc(dot, 4, 1.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function attackAction(t) {
  // Constant horizontal velocity after take-off and ballistic vertical
  // motion. The camera follows the arc without cancelling its height.
  const jump = clamp((t - .23)/.68);
  const airborne = 4*jump*(1-jump);
  const lift = 119 * airborne;
  const lunge = ease(t, 2.36, 2.68);
  const recoil = pulse(t, 2.67, 2.92, 3.66);
  const charge = ease(t, 0.99, 2.29);
  const release = ease(t, 2.49, 2.67);
  // The burst crosses most of the gap in its first half-second. Time stretches
  // at the guard, where the player takes over before either fighter is hit.
  const flight = 0.8 * ease(t, 2.54, 3.11) + 0.2 * ease(t, 3.11, 4.72);
  const bossX = 633 + jump * 147 - lunge * 35 + recoil * 19
    - 7*pulse(t,.08,.2,.35) + 9*pulse(t,.88,.98,1.21);
  const bossScale = 0.83 + (1 - jump) * 0.34;
  const backstep = ease(t, 2.69, 3.23);
  const heroX = 209 + 12 * ease(t, 0.85, 1.24) - 57 * backstep;
  const heroLift = 22 * pulse(t, 2.71, 2.94, 3.21);
  const chargePulse = pulse(t, 1.24, 2.03, 2.44);
  const radius = charge * (14 + 10 * chargePulse + 17 * release);
  return { airborne, lift, lunge, bossX, bossScale, heroX, heroLift, charge, release, flight, radius };
}

function projectilePosition({ flight, radius, lunge }, hand, guard) {
  return {
    x: lerp(hand.x - 8 * lunge, guard.x + radius + 22, flight),
    y: lerp(hand.y, guard.y + 4, flight) - 5 * Math.sin(Math.PI * flight),
  };
}

function wideAttack(t) {
  const action = attackAction(t);
  const { airborne, lift, bossX, bossScale, heroX, heroLift, charge, release, flight, radius } = action;
  const land = pulse(t, 0.88, 0.94, 1.15);
  const launchKick = pulse(t, 2.47, 2.58, 2.93);
  const opening = 1 - ease(t, 0.08, 1.02);
  const close = ease(t, 1.06, 1.67) * (1 - ease(t, 2.24, 2.55));
  const zoom = (1 + 0.21 * opening + 0.14 * close + 0.024 * launchKick) * (1 - 0.26 * airborne);

  ctx.save();
  ctx.translate(480, 270);
  ctx.rotate(0.024 * close - 0.009 * launchKick);
  ctx.scale(zoom, zoom);
  ctx.translate(
    -480 + 25 * opening - 59 * close + launchKick * 3 * Math.sin(39 * t),
    -270 + 35 * opening + 112 * airborne - 10 * close + 3 * land + 1.5 * launchKick,
  );
  stage(t);
  aura(bossX - 20, 306, 230, "208,35,72", 0.24 * charge);
  arenaWake(t, flight, charge, release);
  ellipse(heroX, 422, 41 - 0.37 * heroLift, 4.4, "rgba(5,5,16,.78)");
  ellipse(bossX + 4, 423, 84 - lift * 0.35, 7.8 - lift * 0.027, "rgba(6,4,17,.77)");
  dustWake(628, t - 0.23, 1.3);
  dustWake(782, t - 0.88, 1.85);
  debris(766, 421, t - 0.91, "#8c778c");
  const guard = drawFighter(false, t, heroX, 421 - heroLift, 0.424, 0.75 * flight);
  const hand = drawFighter(true, t, bossX, 420 - lift, bossScale, 0.72 * charge);
  if (t>.22 && t<1.1) leapWake(t,airborne,bossX,lift);
  const { x, y } = projectilePosition(action, hand, guard);

  gatheringVortex(x, y, t, 0.75 * pulse(t, 1.03, 1.98, 2.53));
  if (flight > 0) blastTrail(x, y, hand, radius, t);
  ctx.save();
  ctx.translate(x, 420);
  ctx.scale(1, 0.145);
  aura(0, 0, 137 * charge, "255,89,56", 0.42 * charge);
  ctx.restore();
  pressureRing(hand.x - 12, hand.y, t - 2.54, 46);
  pressureRing(503, 303, t - 2.77, 41);
  pressureRing(344, 290, t - 3.04, 29);
  dustWake(749, t - 2.51, 1.46);
  dustWake(478, t - 2.82, 0.92);
  dustWake(267, t - 3.15, 0.76);
  dustWake(heroX, t - 3.21, 0.84);
  redCore(x, y, radius, t);
  // The password lock is diegetic. The game overlays its localized question
  // and answers only after the film reaches this exact decision pose.
  ctx.save();
  ctx.globalAlpha = ease(t, 3.88, 4.76);
  drawPasswordLock(x, y);
  ctx.restore();
  speed(t, 0.62 * pulse(t, 2.47, 2.72, 3.48), -1);
  ctx.restore();
  rushLines(t, 0.38 * pulse(t, 0.23, 0.53, 0.89) + 0.75 * pulse(t, 2.46, 2.72, 3.95));
  // Match the final exposure of the entrance, then cut on the first dip.
  if (t < 0.14) {
    ctx.save();
    ctx.globalAlpha = 1 - ease(t, 0.045, 0.14);
    ctx.drawImage(document.getElementById("faceoff"), 0, 0, 960, 540);
    ctx.restore();
  }
}
