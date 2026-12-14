// Y is up. The lens orbits a point in the arena; every slab, thread and
// fighter shares its projection. Near stones can overtake actors in frame.
function archiveLens(target, yaw, pitch, distance, focal = 535, roll = 0) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  const right = [c, 0, -s],
    up = [-s * sp, cp, -c * sp],
    back = [s * cp, sp, c * cp];
  const eye = target.map((v, i) => v + distance * back[i]);
  function point([x, y, z]) {
    const dx = x - target[0],
      dy = y - target[1],
      dz = z - target[2];
    const depth = distance - dx * back[0] - dy * back[1] - dz * back[2];
    const scale = focal / Math.max(16, depth);
    return {
      x: 480 + scale * (dx * c - dz * s),
      y: 270 - scale * (dx * up[0] + dy * cp + dz * up[2]),
      depth,
      scale,
    };
  }
  return { point, right, up, back, eye, focal, roll };
}

const archiveRelay = [-349, 86, -72];
const archivePort = [archiveRelay[0]+20, 81, archiveRelay[2]+12];
const wardAxis = [151, 0, 9];
const mix3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

let archiveFloor;
function lightTheFloor(cam, strength) {
  if (!archiveFloor) {
    const sheet = document.createElement("canvas");
    sheet.width = 480;
    sheet.height = 270;
    const paint = sheet.getContext("2d");
    archiveFloor = {
      sheet,
      paint,
      pixels: paint.createImageData(480, 270),
      rock: rockMap().tile,
    };
  }
  const { sheet, paint, pixels, rock } = archiveFloor;
  const { right, up, back, eye, focal } = cam;
  for (let row = 0; row < 270; row++) {
    const v = (269 - 2 * row) / focal;
    const rayY = v * up[1] - back[1];
    const travel = -eye[1] / rayY;
    let index = row * 480 * 4;
    if (rayY >= -0.003 || travel > 2700 || travel <= 0) {
      pixels.data.fill(0, index, index + 480 * 4);
      continue;
    }
    const dx = (2 * travel * right[0]) / focal,
      dz = (2 * travel * right[2]) / focal;
    let wx = eye[0] + travel * (v * up[0] - back[0]) - 239.5 * dx;
    let wz = eye[2] + travel * (v * up[2] - back[2]) - 239.5 * dz;
    const clear = clamp((2450 - travel) / 1430);
    for (let col = 0; col < 480; col++, index += 4, wx += dx, wz += dz) {
      const uv =
        ((Math.floor(wz * 0.85) & 255) * 512 + (Math.floor(wx * 0.92) & 511)) *
        4;
      const a = (wx - wardAxis[0]) / 173,
        b = (wz - wardAxis[2]) / 103;
      const violet = strength / (1 + a * a + b * b);
      const hx = (wx + 160) / 180,
        hz = (wz - 25) / 47;
      const gold = strength / (1 + hx * hx + hz * hz);
      pixels.data[index] =
        4 + clear * (rock[uv] * 0.79 + 23 * violet + 21 * gold);
      pixels.data[index + 1] =
        4 + clear * (rock[uv + 1] * 0.76 + 8 * violet + 10 * gold);
      pixels.data[index + 2] =
        11 + clear * (rock[uv + 2] * 0.92 + 29 * violet + 2 * gold);
      pixels.data[index + 3] = 255;
    }
  }
  paint.putImageData(pixels, 0, 0);
  ctx.drawImage(sheet, 0, 0, 960, 540);
}

function traceWorld(cam, points, color, width) {
  const screen = points.map(cam.point);
  if (screen.some((p) => p.depth < 22)) return;
  line(
    screen.map((p) => [p.x, p.y]),
    color,
    width,
  );
}

function surfaceWorld(cam, points, fill, stroke, width = 1) {
  const p = points.map(cam.point);
  if (p.some((v) => v.depth < 25)) return;
  ctx.beginPath();
  ctx.moveTo(p[0].x, p[0].y);
  for (const v of p.slice(1)) ctx.lineTo(v.x, v.y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function groundRing(cam, x, z, r, alpha, shade) {
  if (alpha <= 0 || r < 2) return;
  const points = [];
  for (let i = 0; i <= 60; i++) {
    const a = (i * tau) / 60;
    points.push([x + Math.cos(a) * r, 1, z + Math.sin(a) * r]);
  }
  traceWorld(cam, points, "rgba(" + shade + "," + alpha + ")", 1.2 + alpha * 2);
}

// A stepped, finite stone archive terminal. Its carved device symbol stays
// part of the world while the localized reading is drawn by the game HUD.
function archiveTerminal(cam, power) {
  const [x, , z] = archiveRelay;
  function block(y, w, h, d, cap, front, side) {
    const corners = [
      [-w, -d],
      [w, -d],
      [w, d],
      [-w, d],
    ];
    const lo = corners.map(([a, b]) => [x + a, y, z + b]);
    const hi = lo.map((p) => [p[0], y + h, p[2]]);
    for (const i of [0, 1, 3, 2]) {
      const j = (i + 1) % 4;
      surfaceWorld(cam, [lo[i], lo[j], hi[j], hi[i]], i === 2 ? front : side);
    }
    surfaceWorld(cam, hi, cap, "#71637c", 0.8);
  }
  block(0, 32, 7, 21, "#4b4052", "#272236", "#322c40");
  block(7, 26, 58, 16, "#59475b", "#302738", "#413246");
  block(65, 31, 6, 20, "#70607a", "#6b5268", "#483c53");
  block(71, 23, 31, 10, "#5a5066", "#241e32", "#48374b");
  const front = z + 10.2;
  surfaceWorld(
    cam,
    [
      [x - 17, 76, front],
      [x + 17, 76, front],
      [x + 17, 96, front],
      [x - 17, 96, front],
    ],
    "#120e1c",
    "#c79d6e",
  );
  const ink = "rgba(255,215,145," + (0.42 + 0.54 * power) + ")";
  // A network relay with two branches, drawn on the terminal's front plane.
  const wire = points => traceWorld(cam,
    points.map(([dx, dy]) => [x + dx, 86 + dy, front + .1]), ink, 1.6);
  wire([[0, 3], [0, 0], [-9, 0], [-9, -3]]);
  wire([[0, 0], [9, 0], [9, -3]]);
  for (const [cx, cy] of [[0, 5], [-9, -5], [9, -5]]) {
    wire([[cx-3,cy-2],[cx-3,cy+2],[cx+3,cy+2],[cx+3,cy-2],[cx-3,cy-2]]);
  }
  const socket=cam.point(archivePort);
  if (socket.depth>30) {
    ellipse(socket.x,socket.y,3.4*socket.scale,3*socket.scale,"#302a39");
    aura(socket.x,socket.y,10*socket.scale,"255,182,90",power*.64);
    ellipse(socket.x,socket.y,1.7*socket.scale,1.7*socket.scale,ink);
  }
  for (let i = 0; i < 3; i++)
    traceWorld(
      cam,
      [
        [x - 12, 31 + i * 6, z + 16.2],
        [x + 12 - i * 4, 31 + i * 6, z + 16.2],
      ],
      "#987760",
      1.4,
    );
}

function slackCurve(s,u) {
  const v = 1 - u,
    end = [wardAxis[0] - 24, 145 + s.lift, wardAxis[2] + 16];
  const p = [0, 1, 2].map(
    (i) =>
      v * v * v * archivePort[i] +
      3 * v * v * u * [-267, 23, 65][i] +
      3 * v * u * u * [45, 55 + s.lift * 0.45, 79][i] +
      u * u * u * end[i],
  );
  p[1] += Math.sin(u * 11 - s.time * 3) * 4 * Math.sin(u * Math.PI);
  // Lift the braid clear of the silhouette for the player's reading.
  // Both endpoints stay fixed. Put the crest behind the leading fist.
  p[1] += 235 * s.highTrace * u * (1-u) * (2.72 - 2.42*u);
  return p;
}

function tetherPoint(s, u) {
  const p=slackCurve(s,u);
  if (s.grip > 0) {
    const c = s.gripU;
    const base = slackCurve(s,c);
    const bend =
      Math.pow(Math.max(0, 1 - Math.abs(c - u) / (u < c ? c : 1 - c)), 2.2) *
      s.grip;
    for (let i = 0; i < 3; i++) p[i] += (s.hand[i] - base[i]) * bend;
  }
  if (s.sever > 0) {
    const d = Math.abs(u - s.cutU),
      weight = Math.max(0, 1 - d / 0.34);
    p[0] += (u < s.cutU ? -1 : 1) * weight * s.sever * 37;
    p[1] += weight * Math.sin(s.sever * 3.3 + d * 8) * 19;
    p[2] += weight * s.sever * 22;
    p[1] = lerp(p[1],3+78*Math.pow(1-u,10),s.broken);
  }
  return p;
}

function enqueueTether(objects, cam, s) {
  if (s.feed <= 0) return;
  const limit = s.feed,
    sections = 48;
  const cut = Math.round(s.cutU * sections);
  for (let n = 0; n < sections; n += 3) {
    const a = n / sections,
      b = Math.min(limit, (n + 3) / sections);
    if (a >= b) break;
    const mid = tetherPoint(s, (a + b) / 2);
    objects.push({
      d: Math.abs((a+b)/2-s.gripU)<.085 && s.grip>.69 ?
        Math.min(cam.point(mid).depth,cam.point(s.hand).depth-6) : cam.point(mid).depth-.2,
      draw: () => {
        for (let strand = 0; strand < 3; strand++) {
          const points = [];
          for (let j = 0; j <= 6; j++) {
            const u = lerp(a, b, j / 6);
            if (
              s.sever > 0 &&
              Math.abs(u * sections - cut) < 0.20 + s.sever*.53
            ) {
              if (points.length > 1) traceWorld(cam, points, "#ae6959", 2);
              points.length = 0;
              continue;
            }
            const p = tetherPoint(s, u),
              angle = u * 54 - s.time * 4 + (strand * tau) / 3;
            p[1] += Math.cos(angle) * 2.3;
            p[2] += Math.sin(angle) * 2.3;
            points.push(p);
          }
          if (points.length < 2) continue;
          const bright = (a + s.time * 0.05) % 1;
          const palette =
            s.broken > .20
              ? ["#4c4054", "#81717b", "#554b65"]
              : ["#c4653c", "#ffdf9a", "#e8a561"];
          const scale = cam.point(mid).scale;
          if (strand === 0)
            traceWorld(
              cam,
              points,
              "rgba(231,146,68," + 0.27 * (1 - s.broken) + ")",
              Math.max(2, 7 * scale),
            );
          traceWorld(
            cam,
            points,
            palette[strand],
            Math.max(0.7, 1.25 * scale + bright * 0.35),
          );
        }
      },
    });
  }
  for (let k = 0; k < 7; k++) {
    const u = (k / 7 + (s.packetTime ?? s.time) * 0.32) % 1;
    if (u > limit || s.sever > 0.2) continue;
    const v = tetherPoint(s, u),
      p = cam.point(v);
    if (p.depth < 35) continue;
    objects.push({
      d: p.depth - 1,
      draw: () => {
        aura(p.x, p.y, 8 * p.scale, "255,171,70", 0.49);
        const tail = tetherPoint(s, Math.max(0, u - 0.022));
        traceWorld(cam, [tail, v], "#fff0b7", Math.max(1.4, 2.8 * p.scale));
      },
    });
  }
  if (s.sever>0 && s.broken<.6) {
    for(const side of [-1,1]){
      const tip=tetherPoint(s,s.cutU+side*.018), p=cam.point(tip);
      objects.push({d:p.depth-10,draw:()=>{
        const glow=s.sever*(1-s.broken);
        aura(p.x,p.y,12*p.scale,"255,203,99",.80*glow);
        for(let k=0;k<3;k++) traceWorld(cam,[tip,[tip[0]-side*(6+k*2),tip[1]+(k-1)*5,tip[2]+3]],"#ffe5a7",1.1*p.scale);
      }});
    }
  }
}
