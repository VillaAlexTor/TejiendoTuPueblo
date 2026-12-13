// Offline animation compositor. The game only needs the resulting film.
// Match joints before dissolving the two drawings so an eye, wrist or planted
// foot follows one path even when the silhouette changes between exposures.
const lerp = (a, b, u) => a + (b - a) * u;

function readCels(id) {
  const image = document.getElementById(id);
  const portrait = id.endsWith("-close");
  const quadrant = id.startsWith("shield-");
  const celSize = portrait ? 936 : quadrant ? 432 : 480;
  const celPad = portrait ? 24 : quadrant ? 16 : 18;
  const meshStep = portrait ? 24 : 12;
  const surface = document.createElement("canvas");
  surface.width = surface.height = celSize;
  const c = surface.getContext("2d", { willReadFrequently: true });
  const output = c.createImageData(celSize, celSize);
  const origins = [0, 444, 887, 1331];
  const textures = Array.from({ length: portrait ? 2 : quadrant ? 4 : 8 }, (_, pose) => {
    const col = pose % 4;
    const y = pose < 4 ? 0 : 444;
    // The extended claw on cel seven reaches across the nominal cell edge.
    const cuts = id === "boss-keys" && y ? [0,444,869,1331,image.width] : [...origins,image.width];
    if (id === "hero-reactions" && y) cuts[2] = 874;
    const w = cuts[col + 1] - cuts[col];
    const split = id === "hero-reactions" ? 433 : 444;
    const sourceY = pose < 4 ? 0 : split;
    const h = pose < 4 ? split : image.height - sourceY;
    c.clearRect(0, 0, celSize, celSize);
    if (quadrant) {
      const w = image.width / 2, h = image.height / 2;
      c.drawImage(image, pose % 2 * w, Math.floor(pose / 2) * h, w, h, celPad, celPad, 400, 400);
    } else if (portrait) {
      const half = image.width / 2;
      c.drawImage(image, pose * half, 0, half, image.height, celPad, celPad, half, image.height);
      if (id === "eclipse-close" && pose === 0) {
        // The open-hand exposure reaches across the gutter of the painted atlas.
        c.clearRect(celPad + 811, celPad + 342, 76, 306);
      }
    } else {
      c.drawImage(image, cuts[col], sourceY, w, h, celPad + cuts[col] - origins[col], celPad + sourceY - y, w, h);
    }
    const { data } = c.getImageData(0, 0, celSize, celSize);
    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3] / 255;
      data[i] *= alpha;
      data[i + 1] *= alpha;
      data[i + 2] *= alpha;
    }
    return new Uint32Array(data.buffer);
  });
  return { surface, c, output, pixels: new Uint32Array(output.data.buffer), textures,
    celSize, celPad, meshStep, meshSide: celSize / meshStep + 1 };
}

function actingPins(boss, t, a, b, progress, windStrength) {
  const charge = pulse(t, 1.1, 2.36, 2.59);
  const launch = pulse(t, 2.44, 2.65, 3.2);
  const wind = ease(t, 2.52, 3.16) * windStrength;
  const breath = Math.sin(t * 4.1 + (boss ? 0 : 1.6));
  return a.map(([ax, ay], i) => {
    // Lead with the hips, then the shoulder. The hands and loose fabric catch up.
    const lag = [0,-0.02,0.02,0.05,0.09,0.02,0.04,0.07,-0.08,-0.04,0,0,-0.04,0,0,0.01,0.12,0.16,0.1,0.08][i];
    const u = progress - lag * Math.sin(Math.PI * progress);
    let x = lerp(ax, b[i][0], u);
    let y = lerp(ay, b[i][1], u);
    const upper = i <= 7 || i === 15 || i === 19;
    if (upper) {
      y += breath * (boss ? 2.4 : 3);
      x += boss ? charge * 12 - launch * 7 : -wind * (4 + 2 * Math.sin(t * 9));
    }
    if (boss) {
      if ([0,1,2,5,15].includes(i)) y += 13 * charge + 6 * launch;
      if ([3,4,6,7,19].includes(i)) {
        const compression = pulse(t, 1.53, 2.02, 2.37);
        x += compression * 15 - 8 * launch;
        y -= 10 * charge + 8 * compression;
      }
      if (i === 8) x += 13 * charge - 9 * launch;
      if (i === 16 || i === 17 || i === 18) {
        const drag = pulse(t, 0.18, 0.45, 0.9) - pulse(t, 0.78, 0.99, 1.45);
        x -= 19 * drag + Math.sin(7 * t + i) * 5;
        y += 24 * drag + Math.sin((5 + wind * 3) * t + i) * (5 + wind * 8);
      }
    } else {
      if (i === 8) y += 4 * wind;
      if (i === 15 || i === 16 || i === 17) {
        const looseEnd = i === 17 ? 0.24 : 1;
        x -= looseEnd * (wind * 21 + breath * 3);
        y += looseEnd * Math.sin(11 * t + i) * (2 + wind * 8);
      }
    }
    return [x, y];
  });
}

// Moving least-squares similarity at the mesh vertices. The body pass maps
// output positions back into both drawings; the close-ups project forward.
function poseMap(current, a, b, { celPad, meshSide, meshStep }) {
  const field = new Float32Array(meshSide * meshSide * 4);
  const count = current.length - 1; // The last pin is an effect attachment.
  const weights = new Float64Array(count);
  let out = 0;
  for (let row = 0; row < meshSide; row++) {
    for (let col = 0; col < meshSide; col++) {
      const x = col * meshStep - celPad;
      const y = row * meshStep - celPad;
      let total = 0, cx = 0, cy = 0, ax = 0, ay = 0, bx = 0, by = 0;
      for (let j = 0; j < count; j++) {
        const [px, py] = current[j];
        const d = (x - px) ** 2 + (y - py) ** 2 + 64;
        const w = 1 / (d * d);
        weights[j] = w;
        total += w;
        cx += px * w; cy += py * w;
        ax += a[j][0] * w; ay += a[j][1] * w;
        bx += b[j][0] * w; by += b[j][1] * w;
      }
      cx /= total; cy /= total;
      ax /= total; ay /= total;
      bx /= total; by /= total;
      let variance = 0, dotA = 0, crossA = 0, dotB = 0, crossB = 0;
      for (let j = 0; j < count; j++) {
        const px = current[j][0] - cx, py = current[j][1] - cy;
        const qx = a[j][0] - ax, qy = a[j][1] - ay;
        const rx = b[j][0] - bx, ry = b[j][1] - by;
        const w = weights[j];
        variance += w * (px * px + py * py);
        dotA += w * (px * qx + py * qy);
        crossA += w * (px * qy - py * qx);
        dotB += w * (px * rx + py * ry);
        crossB += w * (px * ry - py * rx);
      }
      const dx = (x - cx) / variance, dy = (y - cy) / variance;
      field[out++] = celPad + ax + dotA * dx - crossA * dy;
      field[out++] = celPad + ay + crossA * dx + dotA * dy;
      field[out++] = celPad + bx + dotB * dx - crossB * dy;
      field[out++] = celPad + by + crossB * dx + dotB * dy;
    }
  }
  return field;
}

// Interpolate packed premultiplied RGBA, two color channels at a time.
function mixPixel(a, b, weight) {
  const mask = 0x00ff00ff, rest = 256 - weight;
  const rb = (((a & mask) * rest + (b & mask) * weight) >>> 8) & mask;
  const ga = ((((a >>> 8) & mask) * rest + ((b >>> 8) & mask) * weight) >>> 8) & mask;
  return (ga << 8) | rb;
}

function sampleCel(tex, x, y, celSize) {
  if (x < 0 || y < 0 || x >= celSize - 1 || y >= celSize - 1) return 0;
  const ix = x | 0, iy = y | 0;
  const idx = iy * celSize + ix;
  const tl = tex[idx], tr = tex[idx + 1], bl = tex[idx + celSize], br = tex[idx + celSize + 1];
  if ((tl | tr | bl | br) === 0) return 0;
  const fx = Math.round((x - ix) * 256);
  return mixPixel(mixPixel(tl, tr, fx), mixPixel(bl, br, fx), Math.round((y - iy) * 256));
}

function straightPixel(pixel) {
  const alpha = pixel >>> 24;
  if (alpha === 0 || alpha === 255) return pixel;
  const s = 255 / alpha;
  const r = Math.round((pixel & 255) * s);
  const g = Math.round(((pixel >>> 8) & 255) * s);
  const b = Math.round(((pixel >>> 16) & 255) * s);
  return (alpha << 24) | (b << 16) | (g << 8) | r;
}

function writeInbetweens(art, field, sourceA, sourceB, mix) {
  const { celSize, meshSide, meshStep } = art;
  const weight = Math.round(256 * ease(mix, 0.34, 0.66));
  const start = new Float64Array(4), delta = new Float64Array(4);
  for (let y = 0; y < celSize; y++) {
    const gridRow = Math.floor(y / meshStep) * meshSide;
    const fy = (y % meshStep) / meshStep;
    for (let col = 0; col < meshSide - 1; col++) {
      const top = (gridRow + col) * 4, bottom = top + meshSide * 4;
      for (let k = 0; k < 4; k++) {
        const left = lerp(field[top + k], field[bottom + k], fy);
        const right = lerp(field[top + k + 4], field[bottom + k + 4], fy);
        start[k] = left;
        delta[k] = (right - left) / meshStep;
      }
      let idx = y * celSize + col * meshStep;
      for (let j = 0; j < meshStep; j++, idx++) {
        const p = weight === 256 ? 0 : sampleCel(sourceA, start[0] + j * delta[0], start[1] + j * delta[1], celSize);
        let pixel = p;
        if (weight > 0) {
          const q = sampleCel(sourceB, start[2] + j * delta[2], start[3] + j * delta[3], celSize);
          pixel = weight === 256 ? q : mixPixel(p, q, weight);
        }
        art.pixels[idx] = straightPixel(pixel);
      }
    }
  }
  art.c.putImageData(art.output, 0, 0);
}

const fightPaintings = new Map();
function paintings(id) {
  if (!fightPaintings.has(id)) fightPaintings.set(id, readCels(id));
  return fightPaintings.get(id);
}
function fighterPose(boss, t, direction) {
  const cels = boss ? bossCels : direction ? allHeroCels : heroCels;
  const action = direction?.action ?? (boss ? bossAction : heroAction);
  let index = 0;
  while (index < action.length - 2 && t > action[index + 1][0]) index++;
  const [begin, a] = action[index], [end, b] = action[index + 1];
  let mix = a === b ? 0 : ease(t, begin, end);
  // Keep one solid silhouette during the leap. The tuck and extension
  // replace each other on the quickest passages of the arc.
  const spring = boss && !direction && t<1.1;
  if (spring && a !== b) {
    mix = mix < .5 ? mix*.57 : 1-(1-mix)*.57;
  }
  const pins = actingPins(boss, direction ? t + decisionTime : t, cels[a], cels[b], mix, direction?.wind ?? 1);
  if (spring) {
    const tuck = pulse(t,.32,.56,.83);
    const land = pulse(t,.85,.945,1.12);
    for (const [i,pin] of pins.entries()) {
      if (i<=7 || i===15) pin[1] += 14*land;
      if (i>=9 && i<=11) { pin[0]-=23*tuck; pin[1]-=19*tuck; }
      if (i===12) { pin[0]-=16*tuck; pin[1]-=8*tuck; }
      if (i===13 || i===14) pin[0]+=12*tuck;
      if (i===16 || i===17) pin[1]-=19*land;
    }
    mix = Math.round(mix);
  }
  return { cels, a, b, mix, pins };
}

function fighterAnchors(boss, pins, x, ground, scale) {
  const originX = x - 223 * scale;
  const originY = ground - (boss ? 412 : 417) * scale;
  const [palmX, palmY] = pins.at(-1);
  return {
    x: originX + palmX * scale,
    y: originY + palmY * scale,
    face: { x: originX + pins[0][0] * scale, y: originY + pins[0][1] * scale },
    originX, originY,
  };
}

function drawFighter(boss, t, x, ground, scale, redLight, direction) {
  const art = paintings(boss ? "boss-keys" : "hero-keys");
  const { celPad, celSize } = art;
  const { cels, a, b, mix, pins } = fighterPose(boss, t, direction);
  const texture = (cel) => cel < 8 ? art.textures[cel] : paintings("hero-reactions").textures[cel - 8];
  writeInbetweens(art, poseMap(pins, cels[a], cels[b], art), texture(a), texture(b), mix);

  const [palmX, palmY] = pins.at(-1);
  if (redLight > 0) {
    const c = art.c;
    c.save();
    c.globalCompositeOperation = "source-atop";
    const light = c.createRadialGradient(palmX + celPad, palmY + celPad, 4, palmX + celPad, palmY + celPad, 210);
    light.addColorStop(0, "rgba(255,132,109," + redLight * 0.7 + ")");
    light.addColorStop(0.42, "rgba(229,51,77," + redLight * 0.34 + ")");
    light.addColorStop(1, "rgba(138,34,77,0)");
    c.fillStyle = light;
    c.fillRect(0, 0, celSize, celSize);
    c.restore();
  }
  const anchors = fighterAnchors(boss, pins, x, ground, scale);
  ctx.drawImage(art.surface, anchors.originX - celPad * scale, anchors.originY - celPad * scale, celSize * scale, celSize * scale);
  return anchors;
}
