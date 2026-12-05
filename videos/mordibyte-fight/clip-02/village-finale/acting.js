// Landmarks in each 360-unit reference cell. Keep planted shoes, fingers,
// hair tips, tie and both coat tails independent during the reach.
const keeperReach = [
  [
    [179, 12],
    [193, 43],
    [184, 61],
    [153, 57],
    [149, 74],
    [174, 75],
    [126, 123],
    [124, 144],
    [177, 145],
    [204, 141],
    [208, 152],
    [202, 116],
    [214, 103],
    [187, 124],
    [154, 158],
    [179, 184],
    [198, 231],
    [207, 306],
    [199, 333],
    [248, 343],
    [144, 219],
    [117, 282],
    [103, 332],
    [144, 343],
    [87, 157],
    [91, 183],
    [111, 211],
    [145, 104],
  ],
  [
    [187, 29],
    [206, 60],
    [196, 79],
    [159, 73],
    [154, 89],
    [176, 92],
    [194, 116],
    [222, 123],
    [259, 120],
    [286, 106],
    [295, 110],
    [237, 93],
    [252, 63],
    [212, 99],
    [147, 160],
    [150, 183],
    [186, 227],
    [199, 304],
    [193, 331],
    [242, 344],
    [116, 218],
    [82, 279],
    [68, 331],
    [110, 343],
    [73, 158],
    [65, 192],
    [89, 211],
    [126, 132],
  ],
];
const turningHand = [
  [
    [9, 255],
    [11, 344],
    [92, 309],
    [140, 247],
    [104, 186],
    [143, 170],
    [172, 109],
    [188, 76],
    [225, 74],
    [254, 60],
    [286, 73],
    [309, 98],
    [315, 118],
    [306, 132],
    [279, 132],
    [266, 153],
    [245, 170],
    [233, 194],
    [201, 198],
    [178, 213],
    [150, 231],
    [101, 288],
    [119, 278],
    [168, 155],
  ],
  [
    [7, 247],
    [8, 345],
    [76, 311],
    [138, 238],
    [91, 181],
    [125, 148],
    [168, 101],
    [192, 77],
    [208, 58],
    [226, 60],
    [280, 75],
    [303, 103],
    [312, 135],
    [301, 145],
    [280, 143],
    [260, 156],
    [243, 177],
    [219, 192],
    [196, 200],
    [170, 207],
    [137, 228],
    [97, 280],
    [112, 273],
    [163, 137],
  ],
];
const celUnits = 887 / 360;
const toCel = (poses) =>
  poses.map((points) => points.map(([x, y]) => [x * celUnits, y * celUnits]));
const reachCells = toCel(keeperReach);
const turnCells = toCel(turningHand);

function finalePose(id, cells, mix, t, clothFrom, lookingUp = 0) {
  const art = paintings(id);
  const pins = cells[0].map(([x, y], i) => {
    const cloth = i >= clothFrom;
    const u = mix - (cloth ? 0.065 : 0) * Math.sin(Math.PI * mix);
    const breath = cloth ? 3.0 : 0.45;
    let px = lerp(x, cells[1][i][0], u) + breath * Math.sin(t * 2.6 + i * 0.17);
    let py = lerp(y, cells[1][i][1], u) + breath * Math.sin(t * 2.1 + i * 0.14);
    if (id === "unlock-keeper-close") {
      // Lower the forearm to meet the receiving cylinder, with the shoes planted.
      if (i >= 6 && i <= 10) py += u * Math.min(1, (i - 5) / 3) * 21 * celUnits;
      if (i <= 3 && lookingUp > 0) {
        const cx = 168 * celUnits,
          cy = 65 * celUnits,
          a = -0.31 * lookingUp;
        const dx = px - cx,
          dy = py - cy;
        px = cx + dx * Math.cos(a) - dy * Math.sin(a);
        py =
          cy + dx * Math.sin(a) + dy * Math.cos(a) - 2 * lookingUp * celUnits;
      }
    }
    return [px, py];
  });
  exposePortrait(art, cells, pins, mix);
  return { art, pins: pins.map(([x, y]) => [x / celUnits, y / celUnits]) };
}

function paintFinaleCel(art) {
  ctx.drawImage(
    art.surface,
    -art.celPad / celUnits,
    -art.celPad / celUnits,
    art.celSize / celUnits,
    art.celSize / celUnits,
  );
}

function heldVillageKey(x, y, length, angle, roll, t) {
  const key = document.getElementById("village-key");
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Roll is around the shaft. The bow becomes edge-on as the teeth turn.
  const face = 0.5 + 0.5 * Math.cos(roll);
  const w = ((length * key.naturalWidth) / key.naturalHeight) * face;
  ctx.drawImage(key, -w / 2, -length * 0.22, w, length);
  aura(
    0,
    -length * 0.13,
    length * 0.11,
    "162,255,217",
    0.25 + 0.09 * Math.sin(t * 5),
  );
  ctx.restore();
}

function keeperAtLock(t, reach, keyLength, angle, roll) {
  const { art, pins } = finalePose(
    "unlock-keeper-close",
    reachCells,
    reach,
    t,
    24,
    ease(t, 7.21, 8.42),
  );
  const [px, py] = pins[9];
  paintFinaleCel(art);
  heldVillageKey(px, py, keyLength, angle, roll, t);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(px - 4, py + 4, 8, 4, -0.45, 0, tau);
  ctx.clip();
  paintFinaleCel(art);
  ctx.restore();
}

function keeperGrip(t, x, y, turn) {
  const { art, pins } = finalePose(
    "unlock-hand-close",
    turnCells,
    turn,
    t,
    turnCells[0].length,
  );
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.07 + turn * 0.13);
  ctx.scale(1.53, 1.53);
  ctx.translate(-pins[12][0], -pins[12][1]);
  // Extend the painted cuff down its seam so its source crop stays off camera.
  ctx.save();
  ctx.translate(13, 0);
  ctx.transform(1, -0.89, 0, 1, 0, 0);
  ctx.drawImage(
    art.surface,
    art.celPad + 13 * celUnits,
    art.celPad + 212 * celUnits,
    3 * celUnits,
    146 * celUnits,
    -415,
    212,
    415,
    146,
  );
  ctx.restore();
  paintFinaleCel(art);
  ctx.restore();
}
