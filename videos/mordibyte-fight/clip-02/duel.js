// Seekable motion-comic shots. Coordinates are in a 960 x 540 staging space.
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const tau = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(x, 1));
function ease(t, a, b) {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}
const pulse = (t, a, b, c) => ease(t, a, b) - ease(t, b, c);
const pink = "#fa43a8",
  mint = "#64f9cb";
function line(points, color, width) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  points.slice(1).forEach((p) => ctx.lineTo(...p));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function ellipse(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, tau);
  ctx.fill();
}
function aura(x, y, r, rgb, strength) {
  if (r <= 0 || strength <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${strength})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
let floorPlate;
function floorTexture() {
  if (floorPlate) return floorPlate;
  const source = document.querySelector("#ground");
  floorPlate = document.createElement("canvas");
  floorPlate.width = 1440;
  floorPlate.height = 220;
  const floor = floorPlate.getContext("2d");
  floor.drawImage(source, source.width*.24, source.height*.78, source.width*.75, source.height*.22, 0,0,1440,220);
  floor.globalCompositeOperation = "destination-in";
  const fade = floor.createLinearGradient(0,0,0,100);
  fade.addColorStop(0,"transparent");
  fade.addColorStop(1,"black");
  floor.fillStyle = fade;
  floor.fillRect(0,0,1440,220);
  return floorPlate;
}
function stage(t) {
  ctx.fillStyle = "#030309";
  ctx.fillRect(-500, -300, 2000, 1200);
  ctx.drawImage(floorTexture(), -150, 335, 1260, 220);
  aura(700, 355, 230, "85,44,148", 0.18);
  aura(228, 412, 160, "21,117,126", 0.15);
  for (let i = 0; i < 34; i++) {
    const x = (i * 197 + t * ((i % 3) + 1) * 3) % 980,
      y = 80 + ((i * 89) % 294) + Math.sin(t + i) * 3;
    ellipse(x, y, 1.1, 0.7, "#817895");
  }
}
function seal(x, y, r, t, color, reverse = false) {
  if (r < 0.1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 0.8 * (reverse ? -1 : 1));
  aura(0, 0, r * 2.2, reverse ? "47,248,188" : "239,40,157", 0.35);
  for (let k = 0; k < 2; k++) {
    const pts = Array.from({ length: 7 }, (_, i) => {
      const a = (i * tau) / 6 + k * 0.16;
      return [
        Math.cos(a) * r * (1 - k * 0.18),
        Math.sin(a) * r * (1 - k * 0.18),
      ];
    });
    line(pts, color, k ? 1 : 2.8);
  }
  for (let i = 0; i < 6; i++) {
    ctx.rotate(tau / 6);
    line(
      [
        [r * 0.72, -2],
        [r * 0.91, 0],
        [r * 0.72, 2],
      ],
      "#fff0eb",
      1.7,
    );
  }
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  const w = r * 0.45,
    h = r * 0.29;
  line(
    [
      [-w, -h],
      [w, -h],
      [w, h],
      [-w, h],
      [-w, -h],
      [0, h * 0.3],
      [w, -h],
    ],
    color,
    2,
  );
  ctx.restore();
}
function speed(t, amount, dir) {
  ctx.save();
  ctx.globalAlpha = clamp(amount) * 0.58;
  for (let i = 0; i < 34; i++) {
    const x = ((((i * 143 + t * 720 * dir) % 1300) + 1300) % 1300) - 160,
      y = (i * 67) % 540;
    line(
      [
        [x, y],
        [x + dir * (18 + (i % 7) * 10), y - 2],
      ],
      i % 4 ? "#8564b2" : "#ecd7ff",
      1 + (i % 2),
    );
  }
  ctx.restore();
}
function debris(x, y, t, color) {
  if (t < 0 || t > 1.1) return;
  ctx.save();
  ctx.globalAlpha = clamp(1.2 - t);
  for (let i = 0; i < 24; i++) {
    const vx = Math.cos(i * 2.39) * (42 + (i % 8) * 19),
      vy = -42 - (i % 7) * 28;
    const px = x + vx * t,
      py = y + vy * t + 155 * t * t;
    if (py > y + 3) continue;
    line(
      [
        [px, py],
        [px - vx * 0.034, py - vy * 0.015],
      ],
      i % 3 ? color : "#cfb9f6",
      2 + (i % 3),
    );
  }
  ctx.restore();
}
function shot(t, kind) {
  if (kind === "unlock-portrait") {
    ctx.setTransform(canvas.width / 540, 0, 0, canvas.height / 960, 0, 0);
    portraitVillageLock(t);
    return;
  }
  ctx.setTransform(canvas.width / 960, 0, 0, canvas.height / 540, 0, 0);
  if (kind.endsWith("-hold")) decisionShot(t, kind);
  else if (kind === "attack") attackCoverage(t);
  else if (kind === "shield") archiveRising(t);
  else if (kind === "shatter" || kind === "backlash") shieldOutcome(t, kind === "shatter");
  else if (kind === "eclipse") openEclipse(t);
  else if (kind === "restore" || kind === "overwrite") resolveEclipse(t, kind === "restore");
  else if (kind === "unlock") openVillageLock(t);
  else resolveAttack(t, kind);
}
