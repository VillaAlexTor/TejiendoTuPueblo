// Every branch starts on the exact final exposure the player saw before
// choosing. The evidence is a localized HUD readout over the final setup.
const shieldDecision = 7.4 - 1 / 30;
const wardMotion = {
  rise: [
    [0, 0],
    [1.04, 0],
    [1.88, 1],
    [2.16, 1],
    [2.94, 2],
    [7.4, 2],
  ],
  seek: [
    [0, 3],
    [1.45, 3],
    [2.04, 0],
    [3.85, 0],
    [4.22, 1],
    [4.57, 0],
    [7.4, 0],
  ],
  swing: [
    [0, 0],
    [0.24, 0],
    [0.77, 1],
    [1.04, 1],
    [1.28, 2],
    [1.6, 2],
    [2.08, 0],
    [5.2, 0],
  ],
  reel: [
    [0, 2],
    [1.16, 2],
    [1.47, 3],
    [2.16, 3],
    [2.88, 0],
    [3.48, 0],
    [4.48, 1],
    [5.2, 1],
  ],
  skid: [
    [0, 0],
    [0.78, 0],
    [1.08, 3],
    [2.14, 3],
    [2.88, 0],
    [4.2, 0],
  ],
  crush: [
    [0, 2],
    [0.4, 2],
    [1.13, 1],
    [2.13, 1],
    [3.1, 2],
    [4.2, 2],
  ],
};

function shieldSetup(t) {
  const lift = ease(t, 2.1, 3.1) * (36 + 3 * Math.sin((t - 2.1) * 2.2));
  const hero = shieldActor(
    "hero",
    t,
    wardMotion.seek,
    [-265 + 23 * ease(t, 3.82, 4.62), 11 * pulse(t, 3.82, 4.13, 4.56), 24],
    ease(t, 1.13, 2.48),
  );
  const boss = shieldActor(
    "boss",
    t,
    wardMotion.rise,
    [151, lift, 9],
    ease(t, 0.76, 2.48),
  );
  const s = {
    time: t,
    lift,
    gravity: ease(t, 0.48, 2.94),
    orbit: ease(t, 1.54, 3.58) * (t - 1.54),
    shell: ease(t, 1.32, 3.1),
    feed: ease(t, 2.12, 3.44),
    highTrace: ease(t, 5.65, 6.68),
    ripple: ease(t, 1.82, 2.65),
    broken: 0,
    sever: 0,
    cutU: 0.75,
    wave: 0,
    hand: actorLandmark(hero, 4),
    gripU: 0.31,
    grip: 0,
  };
  windUp(hero, t, false);
  windUp(boss, t, false);
  return { hero, boss, s };
}

function readLens(t) {
  const u = ease(t, 5.58, 7.15);
  return archiveLens(
    [-128 - 11 * u, 115 + 9 * u, 25],
    -0.5 - 0.1 * u,
    0.17 - 0.07 * u,
    356 - 23 * u,
    501,
    0.009 * (1 - u),
  );
}

function archiveRising(t) {
  if (t < 0.68) {
    ctx.save();
    const u = ease(t, 0, 0.68);
    ctx.translate(480, 270);
    ctx.scale(1 + u * 0.077, 1 + u * 0.077);
    ctx.translate(-480 - u * 12, -270);
    resolveAttack(3.8 - 1 / 30 + t, "counter");
    if (t > 0) {
      for (let i = 0; i < 11; i++) {
        const f = ease(t, 0.09 + (i % 3) * 0.08, 0.67);
        if (f > 0)
          flyingStone(
            627 + ((i * 47) % 197),
            423 - f * (5 + ((i * 31) % 35)),
            (0.9 + (i % 3)) * f,
            i + 0.7 * f,
          );
      }
    }
    ctx.restore();
    return;
  }
  if (t >= 1.36 && t < 2.24) {
    gravityClose(t, false);
    return;
  }
  const { hero, boss, s } = shieldSetup(t);
  let cam;
  if (t < 1.54) {
    // Ground insert. The silver fingers open and the first stones defy gravity.
    const u = ease(t, 0.68, 1.54);
    const palm = actorLandmark(boss, 4);
    cam = archiveLens(
      [palm[0] + 7, 44 + 17 * u, palm[2]],
      -0.21 + 0.13 * u,
      -0.095,
      151 + 31 * u,
      456,
      -0.027 + u * 0.017,
    );
  } else if (t < 3.68) {
    // Knee-height orbit and crane, with the hero small across the arena.
    const u = ease(t, 1.54, 3.68);
    cam = archiveLens(
      [116 - 32 * u, 104 + 21 * u, 11],
      -0.27 + 0.57 * u,
      -0.12 + 0.13 * u,
      321 + 74 * u,
      470,
      -0.02 + 0.037 * u,
    );
  } else if (t < 5.6) {
    // Fly upstream against the visible packets of light, from armor to relay.
    const u = ease(t, 3.68, 5.6);
    const strand = tetherPoint(s, 0.93 - 0.84 * u);
    cam = archiveLens(
      [strand[0] - 12, strand[1] + 2, strand[2] - 6],
      0.98 - 1.75 * u,
      0.22 - 0.17 * u,
      105 + 83 * u,
      427,
      -0.049 * Math.sin(Math.PI * u),
    );
  } else cam = readLens(t);
  archiveWorld(cam, s, hero, boss);
}

function sleeveWake(cam, s) {
  const palm = s.hand,
    u = s.flare;
  if (u <= 0) return;
  const p = cam.point(palm);
  if (p.depth < 40) return;
  ctx.save();
  ctx.translate(480, 270);
  ctx.rotate(cam.roll);
  ctx.translate(-480, -270);
  aura(p.x, p.y, 42 * p.scale, "77,245,197", 0.58 * u);
  const curl = [];
  for (let i = 0; i < 22; i++) {
    const a = i * 0.152 + s.time * 4;
    curl.push([
      p.x + Math.cos(a) * (12 + i * 0.48) * p.scale,
      p.y + Math.sin(a) * (7 + i * 0.36) * p.scale,
    ]);
  }
  line(curl, "rgba(164,255,228," + u + ")", 2.2);
  ctx.restore();
}

function shieldOutcome(t, success) {
  if (t <= 0.3) {
    const { hero, boss, s } = shieldSetup(shieldDecision + t);
    const cam = readLens(shieldDecision);
    s.highTrace = 1 - ease(t, 0, .3);
    if(success) s.grip=.42*ease(t,.08,.30);
    archiveWorld(cam, s, hero, boss);
    if (t > 0) {
      s.flare = 0.53 * ease(t, 0, 0.3);
      sleeveWake(cam, s);
    }
    return;
  }
  if (!success && t < 1.08) {
    gravityClose(t, true);
    return;
  }
  const base = shieldSetup(shieldDecision);
  const clock = shieldDecision + t;
  const s = { ...base.s, time: clock, orbit: base.s.orbit + t, highTrace: 0 };
  let hero, boss, cam;
  if (success) {
    const run = ease(t, 0.34, 1.62),
      landing = ease(t, 1.44, 2.05);
    s.sever=ease(t,1.29,1.64);
    s.broken = ease(t, 1.65, 2.88);
    s.lift = base.s.lift * (1 - ease(t, 1.68, 2.63));
    s.gravity = 1 - ease(t, 2.05, 3.12);
    s.gripU = 0.31 + 0.44 * ease(t, 0.34, 1.28);
    s.grip = (.42+.58*ease(t,.30,.49))*(1-ease(t,1.66,1.95));
    s.flare = pulse(t, 0.3, 1.23, 1.78);
    s.ripple = ease(t, 2.49, 3.24);
    const leap = 108 * Math.sin(Math.PI * ease(t, 0.41, 2.02));
    hero = shieldActor(
      "hero",
      t,
      wardMotion.swing,
      [-242 + run * 314 - 76 * ease(t, 1.65, 2.84), leap, 24 + run * 9],
      1 - landing * 0.6,
    );
    if (t >= 3.38) hero.recover = t - 3.38;
    boss = shieldActor(
      "boss",
      t,
      wardMotion.reel,
      [151 + 29 * ease(t, 1.32, 2.0), s.lift, 9],
      1 - s.broken * 0.4,
    );
    if (t < 1.21) {
      const u = ease(t, 0.3, 1.21);
      cam = archiveLens(
        [hero.foot[0] + 42, 75 + leap * 0.72, 24],
        -0.42 + 0.62 * u,
        0.11 - 0.22 * u,
        259 + 19 * u,
        458,
        -0.025 - 0.035 * Math.sin(u * Math.PI),
      );
    } else if (t < 2.06) {
      const u = ease(t, 1.21, 2.06);
      cam = archiveLens(
        [85 + 24 * u, 158 - 27 * u, 23],
        -0.22 + 0.43 * u,
        -0.045 + 0.1 * u,
        300 + 42 * u,
        506,
        0.026 * (1 - u),
      );
    } else if (t < 3.38) {
      const u = ease(t, 2.06, 3.38);
      cam = archiveLens(
        [120, 53, 15],
        0.41 - 0.88 * u,
        0.78 - 0.2 * u,
        368 + 67 * u,
        477,
        0.032 - 0.05 * u,
      );
    } else {
      const u = ease(t, 3.38, 4.92);
      cam = archiveLens(
        [95, 92, 20],
        -0.54 + 0.23 * u,
        -0.09 + 0.07 * u,
        344 + 56 * u,
        432,
        0.009 * (1 - u),
      );
    }
  } else {
    s.lift = base.s.lift + 14 * pulse(t, 0.35, 0.83, 1.41);
    s.wave = ease(t, 0.81, 1.63);
    s.grip = 0;
    s.flare = 0.6 * pulse(t, 0.3, 0.55, 0.91);
    s.ripple = ease(t, 0.94, 1.72);
    hero = shieldActor(
      "hero",
      t,
      wardMotion.skid,
      [
        -242 - 76 * ease(t, 1.4, 2.32),
        34 * pulse(t, 1.4, 1.68, 2.24),
        24 + 9 * ease(t, 1.42, 2.1),
      ],
      1,
    );
    if (t >= 2.58) hero.recover = t - 2.58;
    boss = shieldActor("boss", t, wardMotion.crush, [151, s.lift, 9], 1);
    if (t < 2.58) {
      const u = ease(t, 1.08, 2.58);
      cam = archiveLens(
        [-48 - 139 * u, 111 - 26 * u, 22],
        -0.17 - 0.32 * u,
        0.13 - 0.09 * u,
        436 - 27 * u,
        467,
        0.03 * Math.sin(Math.PI * u),
      );
    } else {
      const u = ease(t, 2.58, 4.1);
      cam = archiveLens(
        [-152 - 12 * u, 107, 20],
        -0.54 - 0.13 * u,
        0.17 - 0.1 * u,
        427 + 22 * u,
        456,
        0,
      );
    }
  }
  archiveWorld(cam, s, hero, boss);
  sleeveWake(cam, s);
  if (success && t > 1.24 && t < 1.9) {
    const strike = clamp((t - 1.24) / 0.66);
    const hit = cam.point(s.hand);
    ctx.save();
    ctx.translate(hit.x, hit.y);
    ctx.rotate(-0.65);
    const a = Math.sin(strike * Math.PI);
    aura(0, 0, 65, "105,255,212", 0.45 * a);
    for (let i = 0; i < 5; i++) {
      const len = 24 + i * 11 + 40 * strike;
      line(
        [
          [-len * strike, i * 2],
          [-len * strike + len * a, -i * 1.5],
        ],
        "rgba(178,255,222," + a * (0.89 - 0.13 * i) + ")",
        3 - i * 0.37,
      );
    }
    ctx.restore();
  }
}
