const eclipseDecision = 7.6 - 1 / 30;
const recoveryPoses = {
  tear: [
    [0, 1],
    [0.7, 1],
    [1.65, 3],
    [2.37, 2],
    [3.08, 1],
    [7.6, 1],
  ],
  brace: [
    [0, 3],
    [1.75, 3],
    [2.25, 1],
    [2.74, 0],
    [4.95, 0],
    [5.6, 3],
    [7.6, 3],
  ],
  restore: [
    [0, 3],
    [0.39, 3],
    [0.9, 0],
    [1.46, 1],
    [1.92, 2],
    [2.5, 3],
    [3.7, 0],
  ],
  unravel: [
    [0, 1],
    [1.4, 1],
    [2.1, 2],
    [2.63, 3],
    [3.28, 0],
    [3.8, 0],
  ],
  repel: [
    [0, 3],
    [0.9, 0],
    [1.44, 3],
    [2.24, 3],
    [3.1, 0],
    [4.2, 0],
  ],
};

function recoveryCamera(t) {
  const u = ease(t, 4.9, 7.43);
  return archiveLens(
    [-19 - 19 * u, 115 + 3 * u, 6],
    -0.48 + 0.29 * u,
    0.19 - 0.14 * u,
    366 + 49 * u,
    476,
    -0.014 * (1 - u),
  );
}

function backupScene(t) {
  const away = ease(t, 1.55, 2.86);
  const hero = shieldActor(
    "hero",
    t,
    recoveryPoses.brace,
    [-4 - away * 170, 50 * Math.sin(Math.PI * away), 33 + 12 * away],
    0.79,
  );
  const boss = shieldActor(
    "boss",
    t,
    recoveryPoses.tear,
    [180, 14 * pulse(t, 1.8, 2.3, 3.1), 9],
    0.85,
  );
  return {
    t,
    hero: windUp(hero, t, true),
    boss: windUp(boss, t, true),
    tear: ease(t, 0.77, 2.62),
    missing: ease(t, 3.33, 4.82),
    showCases: ease(t, 4.42, 5.63),
    test: 0,
    stitch: 0,
    blast: 0,
    resolve: 0,
  };
}

function backupFallout(cam, state) {
  const { t, blast, stitch } = state;
  for (let i = 0; i < 29; i++) {
    const phase = (i * 0.1173 + (state.falloutCycle === undefined ? t : eclipseDecision) *
      (0.13 + (i % 3) * 0.025) + (state.falloutCycle ?? 0)) % 1;
    const start = [
      memoryModel[0] + Math.sin(i * 2.19) * 65,
      65 + ((i * 37) % 112),
      memoryModel[2] + Math.cos(i * 1.48) * 23,
    ];
    const end = [
      riftCenter[0] + ((i % 7) - 3) * 18,
      riftCenter[1] + Math.sin(i * 7) * 9,
      riftCenter[2],
    ];
    const point = mix3(start, end, phase);
    point[1] += 47 * Math.sin(phase * Math.PI);
    const p = cam.point(point);
    if (p.depth < 40) continue;
    const level = Math.max(state.missing * state.tear, 0.44 * state.stitch);
    const alpha = Math.sin(phase * Math.PI) * level;
    if (alpha < 0.014) continue;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(-phase * 1.49 + i);
    ctx.fillStyle = stitch > 0.2 ? "#91dec7" : i % 3 ? "#d99e8a" : "#ffe1b5";
    const w = p.scale * (2.1 + (i % 4));
    ctx.fillRect(-w, -w * 0.4, w * 2, w * 0.7);
    ctx.restore();
  }
  if (blast > 0 && blast < 1) {
    const x = lerp(155, -268, blast);
    const wave = cam.point([x, 67, 24]);
    if (wave.depth > 35)
      aura(wave.x, wave.y, (24 + blast * 70) * wave.scale, "224,66,86", 0.26);
    for (let k = 0; k < 4; k++) {
      const pts = [];
      for (let j = 0; j <= 43; j++) {
        const a = (tau * j) / 43,
          r = 14 + blast * (88 + k * 6);
        pts.push([
          x + k * 4 + Math.sin(a * 3 + blast * 5) * 4,
          66 + Math.sin(a) * r,
          24 + Math.cos(a) * r,
        ]);
      }
      if (k === 0) {
        const wake = pts.map(([vx, vy, vz]) => [
          vx + 19 + blast * 9,
          vy * 0.95,
          vz * 0.95,
        ]);
        for (let n = 1; n < pts.length; n++)
          surfaceWorld(
            cam,
            [pts[n - 1], pts[n], wake[n], wake[n - 1]],
            "rgba(236,80,95,.29)",
          );
      }
      traceWorld(
        cam,
        pts,
        "rgba(255," +
          (130 + k * 17) +
          ",132," +
          (1 - blast * 0.75) * (0.79 - k * 0.1) +
          ")",
        4 - k * 0.72,
      );
    }
  }
  if (state.impact > 0) {
    const hit = cam.point(actorLandmark(state.hero, 2));
    aura(hit.x, hit.y, 55 * hit.scale, "255,131,101", 0.43 * state.impact);
    for (let i = 0; i < 12; i++) {
      const angle = (i * tau) / 12 + 0.15,
        dx = Math.cos(angle) * hit.scale,
        dy = Math.sin(angle) * hit.scale;
      const reach = state.impact * (13 + ((i * 11) % 22));
      line(
        [
          [hit.x + dx * 6, hit.y + dy * 6],
          [hit.x + dx * reach, hit.y + dy * reach],
        ],
        "rgba(255,204,161," + state.impact * 0.9 + ")",
        2.0,
      );
    }
  }
  if (state.skidDust > 0) {
    for (let i = 0; i < 19; i++) {
      const lift = (i * 0.183 + state.skidDust) % 1;
      const foot = state.hero.foot;
      const dust = cam.point([
        foot[0] + 16 + ((i * 17) % 56) * state.skidDust,
        2 + Math.sin(lift * Math.PI) * (5 + (i % 4)) * state.skidDust,
        foot[2] + (i % 7),
      ]);
      if (dust.depth > 35)
        ellipse(
          dust.x,
          dust.y,
          (2 + (i % 4)) * dust.scale,
          1.3 * dust.scale,
          "rgba(189,168,169," + state.skidDust * (0.62 - 0.32 * lift) + ")",
        );
    }
  }
}

function recoveryStage(cam, s) {
  ctx.fillStyle = "#07060e";
  ctx.fillRect(-90, -90, 1140, 720);
  ctx.save();
  ctx.translate(480, 270);
  ctx.rotate(cam.roll);
  ctx.translate(-480, -270);
  const sky = cam.point(riftCenter);
  if (sky.depth > 30) aura(sky.x, sky.y, 350, "123,52,106", 0.15);
  for (let i = 0; i < 48; i++) {
    const p = cam.point([
      ((i * 233) % 1440) - 720,
      50 + ((i * 79) % 410) + Math.sin(s.t + i) * 2,
      -180 - ((i * 113) % 490),
    ]);
    if (p.depth > 40) ellipse(p.x, p.y, 0.8 + (i % 2) * 0.43, 0.7, "#797589");
  }
  lightTheFloor(cam, 0.54);
  // Scars in the bedrock converge on the residual field.
  for (let i = 0; i < 17; i++) {
    const a = i * 2.408,
      pts = [];
    for (let j = 0; j < 7; j++) {
      const r = 18 + j * (13 + (i % 6) * 2);
      pts.push([
        178 + Math.cos(a) * r + Math.sin(j * 3 + i) * 4,
        0.8,
        9 + Math.sin(a) * r,
      ]);
    }
    traceWorld(cam, pts, "rgba(178,122,158,.32)", 1);
  }
  skyTear(cam, s.t, s.tear, s.stitch, s.vortexTime);
  for (const actor of [s.hero, s.boss]) {
    const foot = cam.point([actor.foot[0], 0.7, actor.foot[2]]);
    if (foot.depth > 25)
      ellipse(
        foot.x,
        foot.y,
        (actor.who === "boss" ? 43 : 26) * foot.scale,
        6 * foot.scale,
        "rgba(15,11,29,.68)",
      );
  }
  const objects = [];
  function add(point, draw, offset = 0) {
    objects.push({ depth: cam.point(point).depth + offset, draw });
  }
  add(memoryModel, () => {
    plinth(cam, s.t, s.correctedRecord && s.test > 0.2);
    drawMemoryHouse(cam, memoryModel, s.t, s.missing, 0.85);
  });
  for (const actor of [s.hero, s.boss])
    add(actor.foot, () => {
      ctx.save();
      if (actor.who === "boss") ctx.globalAlpha = 1 - 0.72 * s.resolve;
      inkActor(
        cam,
        actor,
        actor.who === "boss" ? s.tear * 0.86 : 0.42 * s.test,
      );
      ctx.restore();
    });
  if (s.showCases > 0) {
    for (let i = 0; i < 3; i++) {
      const angle = -0.14 + i * 0.13 + Math.sin(s.t * 1.1 + i) * 0.06;
      const lift = ease(s.showCases, i * 0.09, 0.76 + i * 0.09);
      if (lift < 0.01) continue;
      const initial = [
        -94 + i * 70,
        21 + 45 * lift + Math.sin(s.t * 2 + i) * 2 + (s.swell ?? 0) * Math.sin(i + s.t*2)*6,
        63 + Math.sin((i * Math.PI) / 2) * 13,
      ];
      const selected = s.correctedRecord && i === 2;
      const point = selected
        ? mix3(initial, [memoryModel[0], 43, 0], s.test)
        : [initial[0], initial[1] - s.test * 43, initial[2]];
      add(
        point,
        () => {
          ctx.save();
          ctx.globalAlpha = lift * (selected ? 1 : 1 - s.test);
          cartridge(cam, point, angle, i, 1, 0.85);
          ctx.restore();
        },
        -3,
      );
    }
    if (!s.correctedRecord && s.test > 0) {
      const back = [memoryModel[0], 29 + 14 * s.test, 0];
      add(
        back,
        () => {
          ctx.save();
          ctx.globalAlpha = s.test;
          cartridge(cam, back, 0, -1, 0, 0.85);
          ctx.restore();
        },
        -4,
      );
    }
  }
  objects.sort((a, b) => b.depth - a.depth);
  for (const o of objects) o.draw();
  if (s.stitch > 0 && s.tear > 0) stitchSky(cam, s.t, s.stitch, s.tear);
  backupFallout(cam, s);
  ctx.restore();
}

function openEclipse(t) {
  if (t < 0.7) {
    ctx.save();
    const u = ease(t, 0, 0.7);
    ctx.translate(480, 270);
    ctx.scale(1 + 0.048 * u, 1 + 0.048 * u);
    ctx.translate(-480, -270);
    shieldOutcome(5.2 - 1 / 30 + t, true);
    if (u > 0) {
      const p = [
        [459, 382],
        [485, 379 - 2 * u],
        [505, 383],
        [515 + 20 * u, 378 - 5 * u],
      ];
      line(p, "rgba(242,112,103," + 0.74 * u + ")", 1.7);
    }
    ctx.restore();
    return;
  }
  if (t < 2.1) {
    pryOpenSky(t);
    return;
  }
  const s = backupScene(t);
  let cam;
  if (t < 3.33) {
    const u = ease(t, 2.1, 3.33);
    cam = archiveLens(
      [113 - 92 * u, 151 - 14 * u, -29],
      -0.53 + 0.62 * u,
      -0.18 + 0.26 * u,
      335 + 112 * u,
      493,
      -0.049 + 0.062 * u,
    );
  } else if (t < 4.9) {
    const u = ease(t, 3.33, 4.9);
    cam = archiveLens(
      [1 + 65 * u, 124 + 52 * u, -24 - 27 * u],
      0.22 - 0.69 * u,
      0.14 + 0.21 * u,
      236 + 83 * u,
      489,
      0.026 - 0.046 * u,
    );
  } else cam = recoveryCamera(t);
  recoveryStage(cam, s);
}

function resolveEclipse(t, recovered) {
  const s = backupScene(eclipseDecision);
  s.correctedRecord = recovered;
  const glide = ease(t, 0.17, 0.79);
  s.t = eclipseDecision + t;
  s.test = glide;
  if (t <= 0.34) {
    recoveryStage(recoveryCamera(eclipseDecision), s);
    return;
  }
  if (recovered && t >= 3.7) {
    // The victory still and the next film meet on the same held key.
    villageLockMedium(t - (5.8 - 1 / 30));
    return;
  }
  let cam;
  if (recovered) {
    const leap = ease(t, 1.13, 2.35);
    s.missing = 1 - ease(t, 0.7, 1.67);
    s.stitch = ease(t, 1.55, 3.06);
    s.tear = 1 - ease(t, 2.16, 3.2);
    s.resolve = ease(t, 2.51, 3.44);
    s.hero = shieldActor(
      "hero",
      t,
      recoveryPoses.restore,
      [-174 + leap * 146, 78 * Math.sin(leap * Math.PI), 45 - 13 * leap],
      0.9,
    );
    s.boss = shieldActor(
      "boss",
      t,
      recoveryPoses.unravel,
      [180 + 16 * s.resolve, 0, 9],
      1 - s.resolve * 0.7,
    );
    if (t < 1.76) {
      const u = ease(t, 0.34, 1.76);
      cam = archiveLens(
        [-9, 80 + 35 * u, 0],
        -0.35 + 0.42 * u,
        0.27 - 0.08 * u,
        239 - 23 * u,
        440,
        -0.027 + 0.019 * u,
      );
    } else {
      const u = ease(t, 1.76, 3.55);
      cam = archiveLens(
        [56 + 23 * u, 141 - 27 * u, -49],
        -0.33 + 0.91 * u,
        0.31 + 0.2 * Math.sin(u * Math.PI) - 0.33 * u,
        421 + 11 * u,
        460,
        0.023 - 0.057 * u,
      );
    }
  } else {
    s.blast = ease(t, 1.18, 2.16);
    const skid = ease(t, 1.84, 2.66);
    const recoil = pulse(t, 1.77, 1.98, 2.71);
    s.impact = pulse(t, 1.79, 1.91, 2.11);
    s.skidDust = pulse(t, 2.1, 2.52, 2.93);
    s.hero = shieldActor(
      "hero",
      t,
      recoveryPoses.repel,
      [-174 - 99 * skid, 19 * Math.sin(skid * Math.PI), 45 + 9 * skid],
      1,
    );
    // Push the ribcage and loose coat before the weight reaches the boots.
    for (const [i, pin] of s.hero.pins.entries()) {
      const upperWeight = Math.max(0, (s.hero.base - pin[1]) / s.hero.base);
      pin[0] -= recoil * upperWeight * (i >= 15 ? 122 : 76);
      pin[1] += recoil * upperWeight * 20;
    }
    if (t > 2.51) s.hero.recover = Math.max(0, t - 2.86);
    s.boss = shieldActor(
      "boss",
      t,
      wardMotion.crush,
      [180, 8 * pulse(t, 0.9, 1.32, 1.8), 9],
      1,
    );
    if (t < 1.22) {
      const u = ease(t, 0.34, 1.22);
      cam = archiveLens(
        [-10, 86 + 7 * u, 0],
        -0.37 + 0.14 * u,
        0.24,
        234 - 13 * u,
        419,
      );
    } else {
      const u = ease(t, 1.22, 2.67);
      cam = archiveLens(
        [20 - 193 * u, 109 - 21 * u, 11],
        0.3 - 0.82 * u,
        0.17 - 0.05 * u,
        432 - 37 * u,
        461,
        -0.041 * Math.sin(u * Math.PI),
      );
    }
  }
  recoveryStage(cam, s);
}
