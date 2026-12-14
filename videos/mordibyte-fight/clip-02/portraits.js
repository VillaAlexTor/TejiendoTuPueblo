// Reverse angles drawn for this exchange. Coordinates are local to each
// 887-pixel painting. The last pin locates the light between the claw tips.
const visorPoses = [
  [[306,297],[368,258],[292,17],[216,217],[587,239],[379,431],
    [184,378],[74,549],[204,531],[285,444],[373,558],[393,458],
    [640,367],[728,602],[567,705],[431,745],[394,591],[306,634],[242,711],
    [438,525],[456,857],[571,262],[746,134],[819,232],[840,339],[378,609]],
  [[290,349],[355,311],[270,12],[184,250],[613,244],[367,455],
    [125,354],[32,566],[126,529],[183,448],[189,623],[326,461],
    [683,345],[752,592],[547,727],[415,779],[444,465],[341,634],[213,647],
    [478,543],[464,860],[585,268],[818,132],[847,228],[850,322],[372,580]],
];
// Track both eyes independently of the passing hand. The foreground palm
// rises much farther than the face moves between the two drawings.
const guardPoses = [
  [[403,317],[519,287],[463,18],[154,167],[604,190],[496,367],[481,408],[458,469],
    [145,422],[91,813],[364,708],[484,588],[573,599],[555,695],
    [639,455],[714,817],[734,679],[768,589],[655,627],[820,466],[857,512],[870,586],[869,666],
    [430,547],[278,636],[23,538],[766,587]],
  [[383,338],[493,312],[455,14],[137,180],[565,190],[467,400],[449,436],[441,488],
    [146,410],[140,797],[415,663],[529,505],[660,387],[666,588],
    [651,418],[854,521],[790,349],[710,229],[564,324],[510,148],[533,57],[602,25],[695,52],
    [431,539],[231,696],[16,641],[703,238]],
];

function portraitBackdrop(t, drift, horizon) {
  ctx.fillStyle = "#04040b";
  ctx.fillRect(0, 0, 960, 540);
  aura(680 - drift * 0.12, horizon + 3, 300, "68,55,118", 0.25);
  ctx.drawImage(floorTexture(), -202 - drift * 0.18, horizon, 1350, 180);
  for (let i = 0; i < 15; i++) {
    const x = (i * 83 + 1100 - 0.23 * drift + 3 * t) % 1000 - 20;
    const y = 45 + (i * 87) % 460 + Math.sin(t * 0.6 + i) * 4;
    ellipse(x, y, 0.7 + i % 2, 0.6, "rgba(178,172,205,.42)");
  }
}

// Expose one solid drawing at a time. Project its mesh forward to keep a
// single opaque contour on the visor and fingers throughout the camera move.
function exposePortrait(art, poses, pins, u, exposures = [0, 1]) {
  const cel = u < 0.5 ? 0 : 1;
  const field = poseMap(poses[cel], pins, pins, art);
  const { meshSide, meshStep, celSize } = art;
  const tex = art.textures[exposures[cel]];
  art.pixels.fill(0);
  for (let row = 0; row < meshSide - 1; row++) {
    for (let col = 0; col < meshSide - 1; col++) {
      const origin = (row * meshSide + col) * 4;
      const bottom = origin + meshSide * 4;
      for (let lower = 0; lower < 2; lower++) {
        const i = lower ? bottom + 4 : origin + 4, j = lower ? bottom : bottom + 4;
        const x0 = field[origin], y0 = field[origin + 1];
        const x1 = field[i], y1 = field[i + 1], x2 = field[j], y2 = field[j + 1];
        const det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
        if (det <= 0.01) continue;
        const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
        const maxX = Math.min(celSize - 1, Math.ceil(Math.max(x0, x1, x2)));
        const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
        const maxY = Math.min(celSize - 1, Math.ceil(Math.max(y0, y1, y2)));
        const du = (y2 - y0) / det, dv = (y0 - y1) / det;
        for (let y = minY; y <= maxY; y++) {
          let a = (minX - x0) * du - (y - y0) * (x2 - x0) / det;
          let b = (minX - x0) * dv + (y - y0) * (x1 - x0) / det;
          let index = y * celSize + minX;
          for (let x = minX; x <= maxX; x++, index++, a += du, b += dv) {
            if (a < -0.00001 || b < -0.00001 || a + b > 1.00001) continue;
            const tx = (col + a + (lower ? 0 : b)) * meshStep;
            const ty = (row + b + (lower ? a : 0)) * meshStep;
            const pixel = sampleCel(tex, tx, ty, celSize);
            if (pixel >>> 24) art.pixels[index] = straightPixel(pixel);
          }
        }
      }
    }
  }
  art.c.putImageData(art.output, 0, 0);
}

function portraitCel(id, poses, u, time, light, reaction = 0, motion) {
  const boss = id === "boss-close";
  const [a, b] = poses;
  const art = paintings(id);
  const curl = Math.sin(Math.PI * u);
  const pts = a.map(([x, y], i) => {
    let px = lerp(x, b[i][0], u), py = lerp(y, b[i][1], u);
    const breath = Math.sin(time * 4.1) * 2;
    if (boss) {
      // Hips and hood lead the rotation, the near claw describes a shallow arc.
      if (i < 6) { px -= curl * 12; py += breath + 7 * curl; }
      if (i >= 12 && i <= 18) { px += 15 * curl; py -= 18 * curl; }
      if (i >= 22 && i <= 24) py += Math.sin(time * 5.5 + i) * 9;
      // Draw the elbows back first. The claws snap in around the core,
      // then the hood recoils as it reaches critical compression.
      const gather = pulse(time,1.11,1.71,2.33);
      const recoil = pulse(time,1.92,2.24,2.49);
      if (i < 6) { px -= 16*gather; py += 14*gather-19*recoil; }
      if (i >= 7 && i <= 10) px -= 16*gather - 9*recoil;
      if (i >= 13 && i <= 18) px += 21*gather - 14*recoil;
      if (i >= 22 && i <= 24) py += 18*Math.sin(time*6-i*.8);
    } else {
      if (i < 8) { px -= 5 * curl + 12 * reaction; py += breath + 4 * reaction; }
      if (i >= 16 && i <= 22) { px += 36 * curl; py -= 19 * curl; }
      if (i === 24 || i === 25) py += Math.sin(time * 8 + i) * (i === 25 ? 11 : 4);
    }
    return [px, py];
  });
  if (motion) {
    // These four fingertips only appear together in the held exposure.
    // Anchor their joints as well as the tips during wrist rotation.
    const fingers = [[655,391],[619,403],[686,429],[634,433],
                     [684,492],[618,502],[669,585],[615,580]];
    const last = pts.pop();
    pts.push(...fingers,last);
    poses = poses.map((pose) => [...pose.slice(0,-1), ...fingers, pose.at(-1)]);
    guardPerformance(pts,motion);
  }
  exposePortrait(art, poses, pts, u);
  const c = art.c;
  c.save();
  c.translate(art.celPad, art.celPad);
  c.globalCompositeOperation = "source-atop";
  if (motion) guardBlink(c,pts,motion);
  const [lx, ly] = boss ? pts.at(-1) : [733,353];
  const warmth = c.createRadialGradient(lx, ly, 5, lx, ly, boss ? 464 : 576);
  warmth.addColorStop(0, "rgba(255,148,95," + 0.70 * light + ")");
  warmth.addColorStop(0.48, "rgba(244,64,75," + 0.31 * light + ")");
  warmth.addColorStop(1, "rgba(130,38,74,0)");
  c.fillStyle = warmth;
  c.fillRect(0, 0, 887, 887);
  // A travelling reflection makes the source direction readable in the visor
  // or in the eyes even before the sphere enters the reaction shot.
  for (let i = 0; i < 2; i++) {
    const f = 0.20 + light * 0.47;
    const gx = boss ? lerp(pts[0][0], pts[1][0], f + i * 0.04) : pts[i][0] + 3;
    const gy = boss ? lerp(pts[0][1], pts[1][1], f + i * 0.04) + 4 : pts[i][1] - 2;
    c.fillStyle = "rgba(255,156,130," + light * 0.92 * (1-(motion?.blink ?? 0)) + ")";
    c.beginPath();
    c.arc(gx, gy, boss ? 3.4 : 2.8, 0, tau);
    c.fill();
  }
  c.restore();
  ctx.drawImage(art.surface, -art.celPad, -art.celPad);
  return pts.at(-1);
}

function coreDetail(x, y, radius, t, cycle) {
  redCore(x, y, radius, t, cycle);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius);
  ctx.beginPath();
  ctx.arc(0, 0, 0.96, 0, tau);
  ctx.clip();
  // Close-lens detail on the existing sphere: bright, unequal eddies slide
  // along its shell, leaving the center clear for the password lock.
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate(i * 2.40 + orbitPhase(t, i % 2 ? -0.79 : 1.05, cycle));
    const bend = 0.095 * Math.sin(orbitPhase(t,4,cycle) + i);
    ctx.beginPath();
    ctx.moveTo(0.28, -0.79);
    ctx.bezierCurveTo(0.59, -0.69, 0.98 + bend, -0.26, 0.77, 0.19);
    ctx.quadraticCurveTo(0.88 + bend, -0.25, 0.28, -0.79);
    ctx.fillStyle = i % 2 ? "rgba(255,238,181,.54)" : "rgba(219,64,48,.23)";
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function chargeClose(t) {
  const push = ease(t, cuts.charge, cuts.release);
  const hands = ease(t, 1.21, 2.26);
  const light = 0.20 + 0.80 * ease(t, 1.11, 2.25);
  portraitBackdrop(t, 137 * push, 412 + 26 * push);
  ctx.save();
  // Start at eye height in the frame. Approaching from below and tilting
  // down reveals the second claw and the core without losing the visor.
  ctx.translate(139 - 175 * push, -72 - 130 * push);
  ctx.scale(0.90 + 0.14 * push, 0.90 + 0.14 * push);
  ctx.rotate(-0.035 + 0.046 * push);
  const [x, y] = portraitCel("boss-close", visorPoses, hands, t, light);
  const force = pulse(t,1.12,2.04,2.49);
  ionFlow(x,y,52,t/2,force);
  gatheringVortex(x, y, t, 0.55 * pulse(t, 1.05, 1.92, 2.54));
  const radius = 7 + 39 * ease(t, 1.12, 1.97) - 9 * ease(t, 2.06, 2.42);
  coreDetail(x, y, radius, t);
  ctx.restore();
}

function glanceClose(t) {
  const glance = ease(t, cuts.eyes, cuts.guard);
  portraitBackdrop(t, -42 * glance, 498);
  ctx.save();
  // Cut on the eyeline. The hand starts to rise outside this tight lens,
  // then the next setup reveals it in guard beside the approaching sphere.
  ctx.translate(453, 250);
  ctx.rotate(-0.028 + 0.026 * glance);
  ctx.scale(1.98 + 0.27 * glance, 1.98 + 0.27 * glance);
  ctx.translate(-423 - 24 * glance, -293 - 12 * glance);
  portraitCel("hero-close", guardPoses, 0.035 * glance, t, 0.30 + 0.49 * glance);
  ctx.restore();
}

function guardClose(t, outcome, motion) {
  const push = ease(t, cuts.eyes, 4.93);
  const brace = 0.975 + 0.025 * ease(t, cuts.guard, 4.79);
  const after = Math.max(0, t - decisionTime);
  const approach = ease(after, 0.015, outcome === "counter" ? 0.33 : 0.50);
  const parry = outcome === "counter" ? ease(after, 0.17, 0.51) : 0;
  const light = 0.52 + 0.46 * push + (motion?.light ?? 0);
  portraitBackdrop(t, -99 * push, 408);
  ctx.save();
  ctx.translate(-45 - 116 * push - 11 * approach, -166 - 67 * push + 4 * approach);
  ctx.scale(1.15 + 0.135 * push, 1.15 + 0.135 * push);
  portraitCel("hero-close", guardPoses, brace, t, light * (1 - 0.55 * parry), approach, motion);
  ctx.restore();

  // The camera is now on the threat's end of the line. The near sphere
  // travels left across the foreground while both eyes remain discernible.
  const gx = 1031 - 178 * push - 248 * approach + 48 * parry + (motion?.x ?? 0);
  const gy = 326 - 27 * push - 39 * approach + (motion?.y ?? 0);
  const radius = (60 + 11 * push + 7 * approach + (motion?.radius ?? 0)) * (1 - 0.74 * parry);
  const tail = { x: 1216 + 96 * push, y: 160 - 20 * push };
  blastTrail(gx, gy, tail, radius, t, motion?.cycle);
  if (motion) ionFlow(gx,gy,radius,motion.time/6,motion.weight*(.51+.42*motion.strain));
  coreDetail(gx, gy, radius, t, motion?.cycle);
  ctx.save();
  ctx.translate(gx, gy);
  ctx.rotate(-0.14);
  ctx.scale(radius / 31, radius / 31);
  ctx.globalAlpha = ease(t, 3.90, 4.76) * (1 - approach);
  drawPasswordLock(0, 0);
  ctx.restore();
  if (motion) slipstream(gx, gy, motion);
  if (parry > 0) {
    ctx.save();
    ctx.translate(gx - radius - 13, gy + 5);
    aura(0, 0, 96, "66,251,195", 0.56 * parry);
    ctx.strokeStyle = "rgba(161,255,221," + parry + ")";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 80, -0.32, -1.6, 1.6);
    ctx.stroke();
    ctx.restore();
  }
}
