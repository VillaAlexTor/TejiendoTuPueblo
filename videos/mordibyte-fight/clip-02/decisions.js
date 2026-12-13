// Six seconds per seamless decision. The films and their branches share
// one canonical pose. Angular motion wraps, cloth trails and the forces
// settle at the boundary; no part of the combat state is sampled here.
function decisionShot(t, kind) {
  const u = t / 6,
    phase = tau * u;
  const weight = ease(t, 0, 0.5) * (1 - ease(t, 5.25, 6));
  // Offset the second shove so the player never anticipates a countdown.
  const pressure =
    pulse(t, 0.34, 1.21, 2.47) + 0.8 * pulse(t, 3.03, 3.79, 5.38);
  const strain = pulse(t, 0.83, 1.48, 2.81) + 0.7 * pulse(t, 3.39, 4.07, 5.6);
  if (kind === "attack-hold") {
    const breath = Math.sin(phase * 2 - 0.18);
    const air = Math.sin(phase * 5 + 0.25) + 0.24 * Math.sin(phase * 9);
    const blink = pulse(t, 1.32, 1.397, 1.55) + pulse(t, 4.67, 4.735, 4.87);
    const drift = 0.5 - 0.5 * Math.cos(phase);
    const motion = {
      time: t,
      weight,
      strain,
      breath,
      air,
      blink,
      x: -34 * pressure + weight * air * 3,
      y: weight * 11 * Math.sin(phase * 2) - 7 * pressure,
      light: 0.19 * pressure - 0.12 * strain + 0.09 * weight * air,
      radius: pressure * 9 + weight * air * 2,
      cycle: u,
    };
    // Track the leading palm without exposing the edge of the sleeve.
    ctx.save();
    const zoom = 1 + 0.046 * drift;
    ctx.translate(480 + 6 * Math.sin(phase) + 13 * strain, 270 + 6 * drift);
    ctx.scale(zoom, zoom);
    ctx.translate(-480, -270);
    ctx.fillStyle = "#04040b";
    ctx.fillRect(-100, -100, 1160, 740);
    guardClose(decisionTime, undefined, motion);
    ctx.restore();
    return;
  }

  const rift = kind === "eclipse-hold";
  const scene = rift
    ? backupScene(eclipseDecision)
    : shieldSetup(shieldDecision);
  const { hero, boss } = scene;
  bodyPerformance(boss, t, weight, pressure, strain, rift);
  bodyPerformance(hero, t, weight, pressure, strain, rift);
  const swing = 0.5 - 0.5 * Math.cos(phase);
  const arc = Math.sin(phase);
  const cam = rift
    ? archiveLens(
        [-38 + 16 * swing, 118 - 5 * arc, 6],
        -0.19 + 0.12 * arc,
        0.05 + 0.047 * swing,
        415 - 36 * swing,
        476,
        -0.012 * arc,
      )
    : archiveLens(
        [-139 + 21 * swing, 124 - 7 * arc, 25],
        -0.6 + 0.14 * swing,
        0.1 + 0.047 * arc,
        333 + 15 * swing,
        501,
        0.011 * arc,
      );
  if (rift) {
    scene.t += 0.71 * arc;
    scene.swell = weight;
    scene.tear = 1 + 0.19 * pressure - 0.06 * strain;
    scene.vortexTime = eclipseDecision + u / 0.14;
    scene.falloutCycle = u;
    recoveryStage(cam, scene);
    riftPull(cam, boss, u, pressure, weight);
  } else {
    const { s } = scene;
    s.lift += 13 * pressure - 6 * strain + 3 * Math.sin(phase * 3);
    boss.foot[1] = s.lift;
    s.time += 0.76 * arc;
    s.orbit += 1.2 * arc + 0.45 * pressure;
    s.packetTime = shieldDecision + (u * 2) / 0.32;
    archiveWorld(cam, s, hero, boss);
    relaySurge(cam, s, u, pressure, weight);
  }
  resistance(cam, hero, u, strain, rift);
}

// A pressure front arches around the guard, then peels off into strands.
// The second crest reaches the sleeve a little after the first one.
function resistance(cam, hero, u, strain, rift) {
  if (strain <= 0) return;
  const hand = actorLandmark(hero, 4);
  const hue = rift ? "248,103,83" : "203,148,255";
  ctx.save();
  ctx.translate(480, 270);
  ctx.rotate(cam.roll);
  ctx.translate(-480, -270);
  const origin = cam.point(hand);
  aura(origin.x, origin.y, 62 * origin.scale, hue, 0.32 * strain);
  for (let i = 0; i < 12; i++) {
    const age = (u * 4 + i * 0.618) % 1;
    const side = i % 2 ? 1 : -1;
    const path = [];
    for (let j = 0; j < 17; j++) {
      const v = age - j * 0.012;
      const r = 16 + (i % 5) * 5;
      path.push([
        hand[0] + 39 - 170 * v,
        hand[1] + side * (r + 17 * Math.sin(Math.PI * v)) + v * 10,
        hand[2] + Math.cos(i * 5 + v * 2) * 26,
      ]);
    }
    const a = strain * Math.sin(age * Math.PI);
    traceWorld(cam, path, "rgba(" + hue + "," + a * 0.42 + ")", 2);
    traceWorld(
      cam,
      path.slice(0, 6),
      "rgba(255,227,192," + a * 0.77 + ")",
      1.15,
    );
  }
  ctx.restore();
}

// Rotating hot filaments trace tilted orbits around the core, edge-on
// when the arc travels away from the lens. Keep the seal legible.
function ionFlow(x, y, r, u, power) {
  if (power <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 6; i++) {
    const tilt = i * 0.95 + u * tau;
    const start = i * 2.4 + tau * u * (i % 2 ? 3 : -2);
    const pts = [];
    for (let j = 0; j <= 24; j++) {
      const a = start + j * 0.079;
      const z = Math.sin(a) * 0.68;
      const scale = (1.46 + 0.27 * Math.sin(i + u * tau)) / (1 + 0.4 * z);
      const dx = Math.cos(a) * r * scale,
        dy = Math.sin(a) * r * scale * 0.79;
      pts.push([
        dx * Math.cos(tilt) - dy * Math.sin(tilt),
        dx * Math.sin(tilt) + dy * Math.cos(tilt),
      ]);
    }
    ctx.globalAlpha = power * (0.59 + 0.25 * Math.sin(start));
    line(pts, "rgba(255,67,37,.4)", 5);
    line(pts, "#ff9960", 1.25);
    line(pts.slice(-6), "#ffeeaa", 2);
    const tip = pts.at(-1);
    aura(...tip, 13, "255,85,21", 0.75);
  }
  ctx.restore();
}

// The field blows embers past the camera on either side of the eyeline.
function slipstream(x, y, motion) {
  ctx.save();
  const { weight, strain, time } = motion;
  for (let i = 0; i < 38; i++) {
    const a = (i * 0.618 + (time / 6) * (1 + (i % 3))) % 1;
    const side = i % 2 ? 1 : -1;
    const d = 45 + ((i * 29) % 142);
    const px = x - 1010 * a * a,
      py = y + side * (d + a * 158) + 24 * Math.sin(i + 5 * a);
    ctx.globalAlpha = weight * Math.sin(a * Math.PI) * (0.42 + 0.36 * strain);
    line(
      [
        [px, py],
        [px + (4 + (i % 14)) * a, py - side * 2],
      ],
      i % 3 ? "#ffb48d" : "#fff4ca",
      1 + (i % 3),
    );
    if (i % 3 === 0) aura(px, py, 13, "244,88,42", 0.7);
  }
  ctx.restore();
}

// The trace between the actual relay socket and the shield is never
// severed in this shot. It carries the pressure before the hero reacts.
function relaySurge(cam, s, u, pressure, weight) {
  ctx.save();
  ctx.translate(480, 270);
  ctx.rotate(cam.roll);
  ctx.translate(-480, -270);
  const pool = cam.point([151, 1, 9]);
  ctx.globalAlpha = weight;
  aura(pool.x, pool.y, 125, "132,62,245", 0.29 * pressure);
  for (let i = 0; i < 2; i++) {
    const age = (u * 2 + i * 0.5) % 1;
    const spark = cam.point(tetherPoint(s, age));
    const light = Math.sin(Math.PI * age);
    aura(spark.x, spark.y, 36 * light, "255,165,57", 0.64 * light);
    for (let j = 0; j < 8; j++) {
      const v = age - j * 0.011;
      if (v < 0.012) break;
      traceWorld(
        cam,
        [tetherPoint(s, v - 0.011), tetherPoint(s, v)],
        "rgba(255,241,185," + light + ")",
        4.1 - j * 0.45,
      );
    }
    groundRing(cam, 151, 9, 18 + age * 180, light * 0.44, "211,156,246");
  }
  ctx.restore();
}

// Spooling ribbons follow a 3D curve from the claw into the sky. The
// rhythm is independent of all three backup cases; none is singled out.
function riftPull(cam, boss, u, pressure, weight) {
  ctx.save();
  ctx.translate(480, 270);
  ctx.rotate(cam.roll);
  ctx.translate(-480, -270);
  ctx.globalAlpha = weight;
  const start = actorLandmark(boss, 7),
    palm = cam.point(start);
  aura(palm.x, palm.y, 57, "248,65,37", 0.26 + pressure * 0.45);
  for (let i = 0; i < 9; i++) {
    const phase = (i / 9 + 2 * u) % 1;
    const points = [];
    for (let j = 0; j <= 20; j++) {
      const v = phase - j * 0.008;
      if (v < 0) break;
      const p = mix3(start, riftCenter, v);
      const angle = tau * (v * 1.31 + u * 2) + 2.39 * i;
      const r = 5 + Math.sin(Math.PI * v) * (17 + pressure * 19);
      p[0] += Math.cos(angle) * r - 55 * Math.sin(v * Math.PI);
      p[1] += Math.sin(angle) * r - 10 * Math.sin(v * Math.PI);
      p[2] += Math.cos(angle) * r;
      points.push(p);
    }
    if (points.length < 2) continue;
    const alpha = Math.sin(phase * Math.PI) * (0.3 + 0.55 * pressure);
    traceWorld(cam, points, "rgba(242,88,72," + 0.45 * alpha + ")", 4.1);
    traceWorld(cam, points, "rgba(255,181,127," + alpha + ")", 1.2);
    traceWorld(cam, points.slice(0, 4), "rgba(255,239,191," + alpha + ")", 2.1);
  }
  ctx.restore();
}
