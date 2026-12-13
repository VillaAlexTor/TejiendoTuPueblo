// Air displaced on the push-off, followed by a staggered landing wave.
function leapWake(t, airborne, x, lift) {
  ctx.save();
  for (let i = 0; i < 13; i++) {
    const d = (i * 29) % 83;
    const f = (i * 0.37 + t * 1.56) % 1;
    const px = x - 40 - d - f * 38,
      py = 393 - lift + (i % 3) * 12;
    ctx.globalAlpha = 0.45 * airborne * Math.sin(f * Math.PI);
    const tail = 24 + 46 * f;
    line(
      [
        [px, py],
        [px - tail * 0.59, py + (t < 0.62 ? 15 : -13)],
        [px - tail, py + (t < 0.62 ? 32 : -29)],
      ],
      i % 3 ? "#b28abf" : "#ffddff",
      1 + (i % 2),
    );
  }
  ctx.restore();
  for (const [birth, cx] of [
    [0.235, 627],
    [0.885, 781],
  ]) {
    const age = (t - birth) / 0.36;
    if (age <= 0 || age >= 1) continue;
    ctx.save();
    ctx.globalAlpha = Math.sin(age * Math.PI) * 0.5;
    ctx.strokeStyle = "#ccbaf0";
    ctx.lineWidth = 2.5 * (1 - age);
    ctx.beginPath();
    ctx.ellipse(cx, 422, 20 + 132 * age, 4 + 16 * age, 0, -0.65, 3.7);
    ctx.stroke();
    ctx.restore();
  }
}

// The four Archive cels use the same joint order. Bend the elbow or knee
// on its original side of the limb. A little foreshortening is allowed
// when the arm reaches across the camera, but never extend a locked leg.
function bendChain(rest, pose, root, hinge, tip) {
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const [a, b, c] = [rest[root], rest[hinge], rest[tip]];
  const upper = distance(a, b),
    lower = distance(b, c);
  const origin = pose[root],
    end = pose[tip];
  const length = Math.max(0.1, distance(origin, end));
  const x = (end[0] - origin[0]) / length,
    y = (end[1] - origin[1]) / length;
  const span = Math.min(
    upper + lower,
    Math.max(Math.abs(upper - lower) + 0.01, length),
  );
  const reach = (upper * upper - lower * lower + span * span) / (2 * span);
  const side = Math.sign(
    (c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0]),
  );
  const depth = Math.sqrt(Math.max(0, upper * upper - reach * reach)) * side;
  pose[hinge] = [
    origin[0] + reach * x - depth * y,
    origin[1] + reach * y + depth * x,
  ];
}

// Weight passes from the pelvis to the spine and finally the guard. Feet
// remain planted. Move the cloak and braided cables after the shoulders.
function bodyPerformance(actor, clock, strength, surge, brace, isRift) {
  if (!strength) return;
  const boss = actor.who === "boss";
  const rest = actor.pins,
    p = rest.map((pin) => pin.slice());
  const breath = Math.sin(clock * (boss ? 1.95 : 2.72) + (boss ? 1.45 : 0));
  const load = boss ? surge : brace;
  const dx = (boss ? -18 : -26) * load + (boss ? 3 : 6) * breath;
  const dy = (boss ? -7 : 18) * load - (boss ? 6 : 8) * breath;
  function shift(i, x, y) {
    p[i][0] += x;
    p[i][1] += y;
  }
  shift(8, dx * 0.45, dy * 0.58);
  for (const i of [2, 5]) shift(i, dx, dy + (i === 2 ? -5 : 5) * load);
  shift(0, dx * 1.17 + (boss ? -7 : 6) * load, dy + (boss ? 10 : 2) * load);
  shift(1, dx * 1.2 + (boss ? -11 : 2) * load, dy + 7 * load);
  if (boss) {
    // In the shield stance the silver hand is overhead. In the rift
    // stance it hangs by the thigh and the other hand raises the void.
    shift(
      4,
      dx + (isRift ? 28 : -35) * load,
      isRift ? dy - 39 * load : 29 * load - 3 * breath,
    );
    shift(7, dx * 0.67 - 12 * load, dy + (isRift ? -31 : 27) * load);
    shift(15, dx, dy);
    shift(16, dx * 0.4 - 8 * load, dy * 0.5 + 22 * Math.sin(clock * 3.4 - 1));
    shift(
      17,
      dx * 0.3 - 5 * load,
      dy * 0.3 + 23 * Math.sin(clock * 3.4 - 2.35),
    );
    shift(
      18,
      24 * Math.sin(clock * 2.9 - 0.7) + 11 * load,
      dy * 0.48 - 8 * load,
    );
  } else {
    shift(
      4,
      dx + (isRift ? -2 : 16) * load,
      dy - 21 * load + 6 * Math.sin(clock * 3.2),
    );
    shift(7, dx - 6 * load, dy - (isRift ? 7 : -10) * load);
    for (const i of [15, 16]) {
      const wave = Math.sin(clock * 5.6 - (i - 15) * 1.42);
      shift(i, dx * 0.51 - 9 * load, dy * 0.42 + 16 * wave - 17 * load);
    }
    shift(17, dx * 0.8, dy + 7 * Math.sin(clock * 5));
    shift(18, dx, dy);
  }
  bendChain(rest, p, 2, 3, 4);
  bendChain(rest, p, 5, 6, 7);
  if (!boss || isRift) {
    bendChain(rest, p, 8, 9, 10);
    bendChain(rest, p, 8, 12, 13);
  } else {
    // The airborne figure can swing its heels under its centre of mass.
    for (const i of [9, 10, 11, 12, 13, 14])
      shift(i, Math.sin(clock * 2.5 - i * 0.25) * 13, 5 * load);
  }
  p[19] = p[4].slice();
  actor.pins = rest.map(([x, y], i) => [
    lerp(x, p[i][0], strength),
    lerp(y, p[i][1], strength),
  ]);
}

// Independent performance beats *before* control passes to the player.
// Settle on the matching exposure shared by both possible outcomes.
function windUp(actor, t, rift) {
  const amount = rift
    ? pulse(t, 5.62, 6.12, eclipseDecision)
    : pulse(t, 4.7, 5.77, shieldDecision);
  const surge = rift ? pulse(t, 5.4, 6.42, 7.08) : pulse(t, 5.25, 6.14, 6.91);
  const brace = rift ? pulse(t, 5.7, 6.71, 7.49) : pulse(t, 5.9, 6.46, 7.29);
  bodyPerformance(actor, t, amount, surge, brace, rift);
  return actor;
}

// Rotate the face about the base of the neck. Both eyes travel together
// while the wrist, each finger, the collar and hair follow separate arcs.
function guardPerformance(pts, motion) {
  const { strain, breath, air, time, weight } = motion;
  const angle = weight * (0.028 * breath + 0.051 * strain);
  const sin = Math.sin(angle),
    cos = Math.cos(angle);
  const lean = weight * (-22 * strain + 8 * breath);
  const drop = weight * (17 * strain - 9 * breath);
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    let dx = lean,
      dy = drop;
    if (i < 8) {
      dx += (x - 420) * (cos - 1) - (y - 455) * sin;
      dy += (y - 455) * (cos - 1) + (x - 420) * sin;
      if (i >= 2 && i <= 4) {
        dx -= weight * (i === 3 ? 22 : 8) * air;
        dy += weight * 11 * Math.sin(time * 6.7 + i * 1.77);
      }
      if (i === 6) dy += weight * (2.2 * breath + strain);
    } else if ((i >= 10 && i <= 14) || i >= 26) {
      // Keep the silhouette from wrist to fingertips rigid, including
      // the knuckle at pin 14 just below the *other* palm.
      const wrist = weight * (0.048 * air - 0.064 * strain);
      dx = weight * (-12 * strain + 4 * breath) - (y - 575) * Math.sin(wrist);
      dy = weight * (-14 * strain - 5 * breath) + (x - 510) * Math.sin(wrist);
    } else if (i >= 15 && i <= 22) {
      dx = weight * (12 * Math.sin(time * 2.3 + 0.3) - 9 * strain);
      dy =
        weight * (9 * strain + 5 * breath + 4 * Math.sin(time * 4 + i * 0.25));
      if (i > 17) dx += weight * (i - 19) * 3 * air;
    } else if (i === 25) dy -= weight * 22 * air;
    pts[i] = [x + dx, y + dy];
  }
}

// Ink the upper lid down over the iris, following each eye's own tilt.
// The far eye is narrower in this three-quarter view.
function guardBlink(c, pts, motion) {
  if (!motion.blink) return;
  for (const i of [0, 1]) {
    const [x, y] = pts[i];
    const shut = motion.blink;
    c.save();
    c.translate(x, y);
    c.rotate(
      Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]) +
        (i ? -0.37 : 0.31),
    );
    c.scale(i ? 0.63 : 1, 1);
    const paint = c.createLinearGradient(0, -14, 0, 18);
    paint.addColorStop(0, "#623941");
    paint.addColorStop(1, "#bb7266");
    c.globalAlpha = clamp(shut * 2.3);
    c.beginPath();
    c.moveTo(-45, -2);
    c.quadraticCurveTo(-18, -21, 32, 0);
    c.quadraticCurveTo(-9, -18 + 60 * shut, -45, -2);
    c.fillStyle = paint;
    c.fill();
    c.beginPath();
    c.moveTo(-49, -3);
    c.quadraticCurveTo(-10, -18 + 47 * shut, 31, 0);
    c.quadraticCurveTo(-12, -8 + 48 * shut, -49, -3);
    c.fillStyle = "#2e1922";
    c.fill();
    c.restore();
  }
}
