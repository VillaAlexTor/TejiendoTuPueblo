// Each plate assembles from below, catches the light independently, splits
// along a real edge and falls. Sorting the two halves lets the actors cross it.
function wardPlates(objects, cam, s) {
  for (let i = 0; i < 11; i++) {
    const grow = ease(s.shell, (i % 4) * 0.065, 0.77 + (i % 4) * 0.065);
    if (grow < 0.015) continue;
    const turn = (i * tau) / 11 + 0.145 * s.time + 0.2 * grow;
    const sin = Math.sin(turn),
      cos = Math.cos(turn);
    const front =
      (cam.eye[0] - wardAxis[0]) * cos + (cam.eye[2] - wardAxis[2]) * sin;
    const near = front > 75;
    const height = 126 + ((i * 29) % 47);
    const gap = s.broken;
    const radius = 88 + grow * 33 + 5 * Math.sin(i * 1.7 + s.time * 1.4);
    const origin = [
      wardAxis[0] + radius * cos,
      8 + grow * (106 + s.lift * 0.6),
      wardAxis[2] + radius * sin,
    ];
    const flat = (u, y, bulge) => [
      origin[0] - sin * u + cos * bulge,
      origin[1] + y * grow,
      origin[2] + cos * u + sin * bulge,
    ];
    const kite = [
      flat(-5, height * 0.79, -25),
      flat(26, height * 0.34, 0),
      flat(25, -height * 0.12, 4),
      flat(2, -height * 0.58, -5),
      flat(-22, -height * 0.19, 2),
      flat(-30, height * 0.27, -2),
    ];
    const ridge = flat(-2, 3, 15);
    for (const half of [-1, 1]) {
      const shape =
        half > 0
          ? [kite[0], kite[1], kite[2], kite[3], ridge]
          : [kite[0], ridge, kite[3], kite[4], kite[5]];
      const dislodge = clamp((gap - (i % 3) * 0.055) * 1.13);
      const lift =
        Math.sin(dislodge * Math.PI) * 47 -
        dislodge * dislodge * (origin[1] + 26);
      const angle = dislodge * (1.1 + (i % 3) * 0.47) * half;
      const verts = shape.map(([x, y, z]) => {
        const dx = x - origin[0],
          dy = y - origin[1];
        return [
          origin[0] +
            dx * Math.cos(angle) -
            dy * Math.sin(angle) +
            cos * dislodge * (85 + (i % 4) * 17) +
            half * dislodge * 13,
          Math.max(
            2,
            origin[1] + dx * Math.sin(angle) + dy * Math.cos(angle) + lift,
          ),
          z + sin * dislodge * (79 + (i % 3) * 20),
        ];
      });
      const d = cam.point(verts[1]).depth;
      if (d < 45) continue;
      const spec = 0.5 + 0.5 * Math.cos(turn * 2 + s.time * 0.36 + half * 0.66);
      const fade = 1 - 0.87 * gap;
      objects.push({
        d,
        draw: () => {
          const a = grow * fade;
          const color = half > 0 ? "148,101,193" : "54,38,95";
          const faceX = cam.point([wardAxis[0], 201 + s.lift, wardAxis[2]]).x;
          const edge = Math.min(
            1,
            Math.abs(cam.point(verts[2]).x - faceX) /
              (69 * cam.point(origin).scale),
          );
          surfaceWorld(
            cam,
            verts,
            "rgba(" +
              color +
              "," +
              (near ? 0.16 + 0.23 * edge : 0.54) * a +
              ")",
            "rgba(188,147,221," + (0.28 + spec * 0.19) * a + ")",
            1,
          );
          surfaceWorld(
            cam,
            [
              verts[0],
              mix3(verts[0], verts[1], 0.74),
              mix3(verts[0], verts[2], 0.48),
            ],
            "rgba(236,192,255," + (0.05 + edge * 0.12) * a + ")",
          );
          traceWorld(
            cam,
            verts.slice(0, 3),
            "rgba(238,205,250," + (0.2 + 0.56 * spec) * a + ")",
            1.55,
          );
          const v0 = mix3(verts[0], verts[1], 0.63),
            v1 = mix3(verts[0], verts[2], 0.61);
          traceWorld(
            cam,
            [v0, v1],
            "rgba(251,192,126," + a * (0.32 + 0.45 * spec) + ")",
            1.35,
          );
          const v2 = mix3(verts[0], verts[1], 0.77);
          traceWorld(
            cam,
            [v2, mix3(v2, v1, 0.38)],
            "rgba(222,178,242," + a * 0.64 + ")",
            1,
          );
        },
      });
    }
  }
}

function gravityStones(objects, cam, s) {
  for (let i = 0; i < 82; i++) {
    const a = i * 2.39996,
      distance = 75 + ((i * 91) % 213);
    const pull = clamp(s.gravity * 1.55 - (i % 8) * 0.064);
    const angle = a + pull * 0.18 + s.orbit * (0.13 + (i % 4) * 0.025);
    const fall = s.broken * s.broken;
    const r = distance - pull * (17 + (i % 7) * 4) + fall * (41 + (i % 6) * 10);
    const y =
      2 +
      Math.max(
        0,
        pull * (17 + ((i * 51) % 181) + 6 * Math.sin(s.time * 2 + i)) -
          fall * 215,
      );
    const w = [
      wardAxis[0] + Math.cos(angle) * r,
      y,
      wardAxis[2] + Math.sin(angle) * r,
    ];
    const p = cam.point(w);
    if (p.depth < 48 || p.x < -55 || p.x > 1015 || p.y < -45 || p.y > 582)
      continue;
    const monolith = i % 10 === 0;
    const size =
      (monolith ? 10 + (i % 4) * 2.7 : 1.3 + (i % 5) * 0.88) * p.scale;
    const rot =
      a + pull * (1.9 + s.time * (i % 2 ? 0.75 : -0.51)) + s.broken * 3;
    objects.push({
      d: p.depth,
      draw: () => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(rot);
        if (monolith) ctx.scale(1, 0.81 + 0.16 * (i % 3));
        const verts = [
          [-1, -0.15],
          [-0.54, -0.6],
          [0.54, -0.72],
          [1, 0.08],
          [0.6, 0.51],
          [-0.37, 0.66],
        ].map(([x, y]) => [x * size, y * size]);
        const fill = (points, color) => {
          ctx.beginPath();
          ctx.moveTo(...points[0]);
          for (const v of points.slice(1)) ctx.lineTo(...v);
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.fill();
        };
        const ridge = [-size * 0.02, -size * 0.2];
        fill(verts, "#30293f");
        fill(
          [verts[0], verts[1], verts[2], ridge],
          pull > 0.2 ? "#938199" : "#615667",
        );
        fill([ridge, verts[2], verts[3], verts[4]], "#625167");
        if (monolith) {
          fill(
            [
              verts[1],
              [-size * 0.28, -size * 0.48],
              [size * 0.22, -size * 0.55],
              verts[2],
            ],
            "#ae93a0",
          );
          line(
            [
              [size * 0.36, -size * 0.52],
              [size * 0.16, -size * 0.28],
              [size * 0.25, -size * 0.16],
              [0, size * 0.1],
            ],
            "#3f3448",
            Math.max(0.85, 0.055 * size),
          );
        }
        if (size > 4)
          line(
            [verts[0], verts[1], verts[2]],
            pull > 0.3 ? "#d0b6b9" : "#897789",
            Math.max(0.65, 0.085 * size),
          );
        ctx.restore();
      },
    });
  }
}

function energyArcs(objects, cam, s) {
  if (s.shell < 0.1 || s.broken > 0.98) return;
  for (let ring = 0; ring < 2; ring++)
    for (let i = 0; i < 7; i++) {
      const begin = s.time * (ring ? -0.7 : 0.54) + (i * tau) / 7;
      const points = [];
      for (let n = 0; n <= 9; n++) {
        const a = begin + n * 0.05,
          radius = 133 + ring * 13 + 2 * Math.sin(a * 3 + s.time);
        points.push([
          wardAxis[0] + radius * Math.cos(a),
          95 + s.lift * 0.8 + (ring ? 57 : -26) + Math.sin(a + ring) * 44,
          wardAxis[2] + radius * Math.sin(a),
        ]);
      }
      const d = cam.point(points[4]).depth;
      const opacity = (0.64 - ring * 0.21) * s.shell * (1 - s.broken);
      objects.push({
        d,
        draw: () => {
          traceWorld(
            cam,
            points,
            "rgba(163,111,246," + opacity * 0.27 + ")",
            5,
          );
          traceWorld(cam, points, "rgba(244,189,250," + opacity + ")", 1.3);
          traceWorld(
            cam,
            points.slice(6),
            "rgba(255,217,158," + opacity + ")",
            2.1,
          );
        },
      });
    }
}

// Six slabs of the arena itself tear loose. Larger than the hero's head,
// their exposed strata give the gravity field a scale the loose gravel cannot.
function suspendedSlabs(objects, cam, s) {
  for (let i = 0; i < 6; i++) {
    const u = clamp(s.gravity * 1.37 - i * 0.063);
    if (u <= 0) continue;
    const a = 2.75 + i * 0.65 + 0.085 * s.orbit,
      radius = 151 + 19 * (i % 3);
    const x = wardAxis[0] + Math.cos(a) * radius,
      z = wardAxis[2] + Math.sin(a) * radius;
    const fall = s.broken * s.broken;
    const y = 5 + Math.max(0, u * (94 + ((i * 47) % 151)) - fall * 270);
    const w = 15 + ((i * 7) % 18),
      h = w * (0.76 + (i % 3) * 0.24);
    const tilt =
      (i % 2 ? 1 : -1) *
      (0.08 + u * (0.29 + 0.24 * Math.sin(i + s.time * 0.7)) + fall * 0.75);
    const spin = i * 2.3 + s.orbit * 0.12;
    const orient = (lx, ly, lz) => {
      const xx = lx * Math.cos(tilt) - ly * Math.sin(tilt),
        yy = lx * Math.sin(tilt) + ly * Math.cos(tilt);
      return [
        x + xx * Math.cos(spin) + lz * Math.sin(spin),
        Math.max(0.5, y + yy),
        z - xx * Math.sin(spin) + lz * Math.cos(spin),
      ];
    };
    const upper = [],
      lower = [];
    for (let k = 0; k < 5; k++) {
      const q = (tau * k) / 5,
        f = 0.85 + 0.14 * Math.sin(i + k * 3);
      upper.push(
        orient(
          Math.cos(q) * w * f,
          h * (0.25 + 0.17 * Math.sin(k * 2 + i)),
          Math.sin(q) * w * 0.66,
        ),
      );
      lower.push(
        orient(
          Math.cos(q + 0.16) * w * 0.72,
          -h * (0.49 + 0.18 * Math.cos(k * 3)),
          Math.sin(q + 0.16) * w * 0.48,
        ),
      );
    }
    const tip = orient(w * 0.07, h * 0.46, -w * 0.08);
    const faces = [];
    for (let k = 0; k < 5; k++) {
      const j = (k + 1) % 5;
      faces.push({
        verts: [lower[k], lower[j], upper[j], upper[k]],
        color: ["#312b40", "#493649", "#564151", "#372d42", "#514051"][k],
      });
      faces.push({
        verts: [upper[k], upper[j], tip],
        color: ["#a18a97", "#746679", "#827186", "#a58b95", "#64576f"][k],
      });
    }
    const at = cam.point([x, y, z]);
    if (at.depth < 45) continue;
    objects.push({
      d: at.depth,
      draw: () => {
        faces.sort(
          (a, b) => cam.point(b.verts[0]).depth - cam.point(a.verts[0]).depth,
        );
        for (const face of faces) surfaceWorld(cam, face.verts, face.color);
        traceWorld(
          cam,
          [
            upper[2],
            mix3(upper[2], lower[2], 0.38),
            mix3(upper[3], lower[2], 0.61),
          ],
          "#9a7284",
          1.05 * at.scale,
        );
        if (y > 31) {
          const base = orient(0, -h * 0.62, 0);
          for (let k = 0; k < 3; k++) {
            const v = cam.point([
              base[0] + 5 * k,
              base[1] - ((s.time * 19 + i * 9 + k * 7) % 29),
              base[2],
            ]);
            if (v.depth > 40)
              ellipse(v.x, v.y, 0.9 * v.scale, 1.3 * v.scale, "#987d95");
          }
        }
      },
    });
  }
}

function fractureLines(cam, s) {
  const strength = s.gravity * (1 - 0.42 * s.broken);
  if (strength <= 0) return;
  for (let i = 0; i < 15; i++) {
    const a = i * 2.39996,
      len = (63 + ((i * 37) % 142)) * clamp(strength * 1.7 - (i % 3) * 0.18);
    const points = [];
    for (let j = 0; j < 8; j++) {
      const jitter = Math.sin(i * 21 + j * 37) * (j ? 6 : 0);
      points.push([
        wardAxis[0] + (Math.cos(a) * j * len) / 7 + Math.sin(a) * jitter,
        1,
        wardAxis[2] + (Math.sin(a) * j * len) / 7 - Math.cos(a) * jitter,
      ]);
    }
    traceWorld(cam, points, "rgba(25,16,35," + strength + ")", 3);
    traceWorld(
      cam,
      points.slice(1, 6),
      "rgba(189,128,182," + 0.52 * strength + ")",
      1.1,
    );
  }
}

function shockFront(objects, cam, s) {
  if (s.wave <= 0 || s.wave >= 1) return;
  const center = mix3([116, 111 + s.lift, 25], [-269, 75, 27], s.wave);
  const r = 32 + 65 * Math.sin(Math.PI * s.wave),
    intensity = Math.sin(Math.PI * s.wave);
  for (let n = 0; n < 3; n++) {
    const path = [];
    for (let j = 0; j <= 50; j++) {
      const a = (j * tau) / 50;
      path.push([
        center[0] + n * 12 + Math.cos(3 * a + s.time) * 3,
        center[1] + Math.cos(a) * (r - n * 4),
        center[2] + Math.sin(a) * (r - n * 4),
      ]);
    }
    objects.push({
      d: cam.point(center).depth - n,
      draw: () => {
        if (n === 0)
          surfaceWorld(cam, path, "rgba(171,94,227," + intensity * 0.16 + ")");
        traceWorld(
          cam,
          path,
          "rgba(180,97,242," + intensity * 0.4 + ")",
          13 - n * 2,
        );
        traceWorld(
          cam,
          path,
          "rgba(255,205,246," + intensity * (0.9 - 0.24 * n) + ")",
          2.4 - n * 0.4,
        );
      },
    });
  }
}

function archiveWorld(cam, s, hero, boss) {
  s.hand=palmInLens(cam,hero);
  ctx.fillStyle = "#05050c";
  ctx.fillRect(-70, -70, 1100, 690);
  ctx.save();
  ctx.translate(480, 270);
  ctx.rotate(cam.roll);
  ctx.translate(-480, -270);
  const center = cam.point([wardAxis[0], 147 + s.lift, wardAxis[2]]);
  if (center.depth > 50)
    aura(
      center.x,
      center.y,
      Math.min(470, 205 * center.scale),
      "112,63,166",
      0.12 + s.shell * 0.19 * (1 - s.broken),
    );
  for (let i = 0; i < 57; i++) {
    const v = cam.point([
      ((i * 233) % 1460) - 730,
      38 + ((i * 89) % 337) + Math.sin(s.time * 0.9 + i) * 5,
      -95 - ((i * 97) % 480),
    ]);
    if (v.depth > 70 && v.x > 0 && v.x < 960 && v.y > 0 && v.y < 540)
      ellipse(v.x, v.y, 1, 0.7, "#726479");
  }
  lightTheFloor(cam, s.shell * (1 - 0.7 * s.broken));
  fractureLines(cam, s);
  for (const actor of [hero, boss]) {
    const [x, , z] = actor.foot,
      radius = actor.who === "boss" ? 50 : 23;
    const ring = [];
    for (let j = 0; j < 20; j++) {
      const a = (j * tau) / 20;
      ring.push([
        x + Math.cos(a) * radius,
        0.7,
        z + Math.sin(a) * radius * 0.34,
      ]);
    }
    surfaceWorld(cam, ring, "rgba(12,9,25,.64)");
  }
  if (s.ripple > 0 && s.ripple < 1)
    for (let k = 0; k < 3; k++)
      groundRing(
        cam,
        wardAxis[0],
        wardAxis[2],
        s.ripple * (267 + k * 17),
        (1 - s.ripple) * (0.6 - 0.14 * k),
        "198,152,213",
      );
  const objects = [
    {
      d: cam.point(archiveRelay).depth,
      draw: () => archiveTerminal(cam, s.feed*(1-s.broken)),
    },
  ];
  for (const actor of [hero, boss])
    objects.push({
      d: cam.point(actor.foot).depth,
      draw: () => inkActor(cam, actor, s.shell * (1 - s.broken)),
    });
  wardPlates(objects, cam, s);
  energyArcs(objects, cam, s);
  suspendedSlabs(objects, cam, s);
  gravityStones(objects, cam, s);
  enqueueTether(objects, cam, s);
  shockFront(objects, cam, s);
  objects.sort((a, b) => b.d - a.d);
  for (const layer of objects) layer.draw();
  ctx.restore();
}
