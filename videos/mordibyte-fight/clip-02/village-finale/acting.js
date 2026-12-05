// The bow, teeth and fingers are painted in the same exposure. Corresponding
// landmarks are measured in one 360-unit reference cell of each two-cel sheet.
// prettier-ignore
const reachLandmarks = [
  // Hairline, eyes, jaw, neck, lapels, far shoulder and hem.
  [[143,5],[142,5]], [[78,51],[65,55]], [[216,68],[212,66]],
  [[152,111],[144,113]], [[190,106],[182,107]], [[170,144],[165,149]],
  [[105,127],[96,130]], [[134,171],[130,172]], [[87,157],[70,145]],
  [[30,184],[19,155]], [[228,172],[224,171]], [[248,243],[229,234]],
  [[256,345],[232,345]], [[22,350],[16,350]], [[174,344],[155,344]],
  [[209,319],[174,320]], [[235,323],[204,324]],
  // Upper arm, elbow, white cuff, individual knuckles and grip.
  [[39,197],[25,170]], [[19,294],[59,263]], [[49,327],[95,279]],
  [[104,267],[164,209]], [[136,238],[191,201]], [[151,270],[204,239]],
  [[144,275],[194,249]], [[124,291],[177,259]], [[140,246],[199,209]],
  [[157,205],[224,172]], [[175,180],[240,146]], [[195,184],[258,149]],
  [[197,202],[255,176]], [[197,218],[258,188]], [[185,240],[248,211]],
  // Rigid gold shaft and contact points inside the closed fingers.
  [[184,196],[246,164]], [[201,198],[264,170]], [[215,201],[276,171]],
  [[226,201],[286,171]], [[257,202],[322,171]], [[274,211],[339,181]],
  [[278,202],[344,171]], [[164,194],[229,161]]
];
// prettier-ignore
const gripLandmarks = [
  // Wrist, cuff, curved knuckles, thumb and the finger through the ring.
  [[0,254],[0,245]], [[24,240],[23,228]], [[76,268],[83,257]],
  [[105,300],[114,286]], [[94,346],[104,333]], [[18,352],[18,352]],
  [[48,211],[46,201]], [[61,154],[58,148]], [[106,99],[103,99]],
  [[143,78],[141,82]], [[181,62],[184,64]], [[205,73],[213,61]],
  [[232,88],[224,79]], [[232,105],[208,114]], [[208,124],[206,120]],
  [[213,137],[216,132]], [[235,157],[244,159]], [[246,147],[248,143]],
  [[226,185],[224,188]], [[190,173],[192,172]], [[174,207],[173,211]],
  [[155,248],[158,241]], [[96,245],[101,239]],
  // Teeth tip and shaft share the hand's local coordinate system.
  [[178,133],[184,137]], [[244,134],[246,134]], [[262,134],[263,134]],
  [[305,133],[307,133]], [[309,155],[308,137]], [[339,155],[339,137]],
  [[345,134],[346,134]], [[151,68],[143,80]]
];
const gripUnit = 887 / 360;

function makeCels(landmarks) {
  return [0, 1].map((pose) =>
    // poseMap reserves the final point as an attachment.
    [...landmarks, landmarks.at(-1)].map((pair) =>
      pair[pose].map((n) => n * gripUnit),
    ),
  );
}
const reachCels = makeCels(reachLandmarks);
const turningCels = makeCels(gripLandmarks);

function paintedPose(id, cels, fraction, t, hero) {
  const art = paintings(id);
  const squeeze = gripPressure(t) * gripUnit;
  const pins = cels[0].map(([x, y], i) => {
    // Most of the initial approach comes from the keeper leaning forward.
    // Keep the face and jacket in their original proportions at this angle.
    let u = hero ? fraction : 0.65 * fraction;
    if (hero && t < keyInsertCut) u = i < 17 ? 0 : fraction * 0.18;
    // The elbow leads the wrist slightly. All points on the key move together.
    if (hero && i >= 17 && i < 22) u += 0.045 * Math.sin(Math.PI * u);
    let px = lerp(x, cels[1][i][0], u);
    let py = lerp(y, cels[1][i][1], u);
    if (hero && i >= 20 && t > keyInsertCut) {
      const roll = keyTurn(t) * (i < 26 ? 0.5 : 1);
      const offset = py - 171 * gripUnit;
      px -= offset * 0.15 * roll;
      py -= offset * 0.25 * roll;
    }
    if (hero && i < 11) {
      const lift = 1 - ease(t, 0.1, 1.9);
      px += lift * Math.sin(t * 2.2) * 1.8;
      py += lift * Math.sin(t * 2.7) * 1.6;
    }
    // Press the pad of the thumb against the bow while the shaft stays fixed.
    if (!hero && i >= 10 && i <= 15) {
      const pad = [0.28, 0.58, 0.92, 1, 0.75, 0.28][i - 10];
      px += 7.5 * squeeze * pad;
      py += 10 * squeeze * pad;
    }
    return [px, py];
  });
  const field = poseMap(pins, cels[0], cels[1], art);
  // Each shot uses one solid exposure. The second drawing guides the wrist
  // geometry without dissolving two different sets of knuckles into one.
  const exposure = Number(hero && t >= keyInsertCut);
  writeInbetweens(art, field, art.textures[0], art.textures[1], exposure);
  return art;
}

function drawGripCel(art) {
  ctx.drawImage(
    art.surface,
    -art.celPad / gripUnit,
    -art.celPad / gripUnit,
    art.celSize / gripUnit,
    art.celSize / gripUnit,
  );
}

// A small part of the brass cylinder occludes the teeth as they enter.
// Mask only that end of the real, painted key; the fingers keep their grip.
function behindKeyway(x, y, height) {
  ctx.beginPath();
  ctx.rect(-2000, -2000, 5000, 5000);
  const r = height * 0.12;
  ctx.moveTo(x - 0.28 * r, y - height / 2);
  ctx.lineTo(x - 0.28 * r, y - r);
  ctx.bezierCurveTo(
    x + 0.52 * r,
    y - 0.6 * r,
    x + 0.52 * r,
    y + 0.6 * r,
    x - 0.28 * r,
    y + r,
  );
  ctx.lineTo(x - 0.28 * r, y + height / 2);
  ctx.lineTo(x + 1100, y + height / 2);
  ctx.lineTo(x + 1100, y - height / 2);
  ctx.closePath();
  ctx.clip("evenodd");
}

function keeperReaches(t, reach, depth) {
  const art = paintedPose("unlock-keeper-close", reachCels, reach, t, true);
  ctx.save();
  behindKeyway(villageSlot.x + 1, villageSlot.y, 44);
  const lean = t < keyInsertCut ? ease(t, 0.04, keyInsertCut) : 0;
  ctx.translate(94 + 18 * reach + 69 * depth + 37 * lean, 30 - 26 * lean);
  ctx.scale(1.58, 1.58);
  ctx.translate(145, 345);
  ctx.rotate(0.045 * lean);
  ctx.translate(-145, -345);
  drawGripCel(art);
  ctx.restore();
}

function turnPaintedKey(t, slotX, slotY, depth, turn) {
  const art = paintedPose("unlock-hand-close", turningCels, turn, t, false);
  ctx.save();
  behindKeyway(slotX + 1, slotY, 92);
  // Rotate about the shaft, where the barrel constrains its position.
  // Foreshorten the hand vertically while turning, and let the elbow follow.
  const approach = 1 - ease(t, keyInsertCut, 1.96);
  ctx.translate(slotX + 2 - 80 * approach + depth * 98, slotY + 34 * approach);
  ctx.transform(
    1.64,
    -0.015 * (1 - turn),
    -0.26 * turn,
    1.64 * (1 - 0.37 * turn),
    0,
    0,
  );
  ctx.translate(-lerp(345, 346, turn), -134);
  // The reference cuts the long suit sleeve at the left edge. Continue the
  // fabric down the arm's existing diagonal outside the close-up.
  ctx.save();
  ctx.translate(5, 0);
  ctx.transform(1, -0.88, 0, 1, 0, 0);
  ctx.drawImage(
    art.surface,
    art.celPad + 5 * gripUnit,
    art.celPad + 218 * gripUnit,
    3 * gripUnit,
    141 * gripUnit,
    -430,
    218,
    430,
    141,
  );
  ctx.restore();
  drawGripCel(art);
  ctx.restore();
}
