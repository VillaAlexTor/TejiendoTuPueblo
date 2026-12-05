// Coordinates in the four 400-unit cels, with equivalent anatomical points
// across each row: face/crown, silver or leading arm, rear arm, hips, legs,
// then coat, tie/cables and a duplicate tip used as a tether attachment.
const shieldCast = {
  boss: {
    sole: [382, 385, 388, 386],
    pins: [
      [
        [157, 175],
        [136, 68],
        [218, 195],
        [251, 244],
        [238, 303],
        [109, 136],
        [68, 161],
        [36, 203],
        [181, 240],
        [110, 215],
        [81, 329],
        [38, 360],
        [254, 249],
        [309, 299],
        [350, 332],
        [260, 112],
        [337, 60],
        [370, 178],
        [280, 291],
        [238, 303],
      ],
      [
        [177, 60],
        [205, 14],
        [221, 101],
        [247, 155],
        [279, 216],
        [154, 104],
        [126, 138],
        [58, 121],
        [187, 152],
        [146, 251],
        [105, 349],
        [75, 381],
        [218, 243],
        [247, 354],
        [286, 379],
        [252, 86],
        [353, 61],
        [369, 193],
        [266, 322],
        [279, 216],
      ],
      [
        [189, 89],
        [194, 61],
        [218, 107],
        [254, 85],
        [245, 30],
        [158, 130],
        [128, 157],
        [76, 183],
        [194, 159],
        [181, 246],
        [179, 332],
        [185, 363],
        [206, 242],
        [203, 338],
        [199, 383],
        [245, 103],
        [337, 60],
        [364, 178],
        [317, 290],
        [245, 30],
      ],
      [
        [225, 100],
        [224, 48],
        [255, 132],
        [224, 130],
        [161, 79],
        [186, 132],
        [137, 145],
        [69, 164],
        [236, 188],
        [185, 228],
        [158, 293],
        [143, 325],
        [251, 251],
        [208, 350],
        [258, 380],
        [270, 124],
        [352, 40],
        [376, 170],
        [314, 345],
        [161, 79],
      ],
    ],
  },
  hero: {
    sole: [359, 360, 380, 376],
    pins: [
      [
        [281, 139],
        [268, 96],
        [273, 154],
        [309, 187],
        [333, 163],
        [232, 144],
        [153, 150],
        [162, 208],
        [212, 220],
        [114, 273],
        [52, 332],
        [45, 356],
        [308, 233],
        [311, 319],
        [344, 350],
        [76, 213],
        [177, 228],
        [250, 165],
        [288, 150],
        [333, 163],
      ],
      [
        [235, 110],
        [226, 76],
        [253, 124],
        [294, 125],
        [352, 111],
        [195, 112],
        [123, 117],
        [129, 144],
        [179, 198],
        [106, 250],
        [47, 306],
        [15, 354],
        [267, 200],
        [332, 245],
        [377, 242],
        [75, 206],
        [77, 164],
        [212, 138],
        [241, 121],
        [352, 111],
      ],
      [
        [181, 77],
        [166, 22],
        [207, 89],
        [252, 105],
        [311, 86],
        [141, 78],
        [99, 75],
        [79, 96],
        [170, 171],
        [91, 209],
        [152, 237],
        [177, 277],
        [221, 197],
        [279, 266],
        [336, 364],
        [60, 175],
        [47, 143],
        [163, 109],
        [189, 85],
        [313, 88],
      ],
      [
        [148, 92],
        [131, 44],
        [150, 102],
        [191, 126],
        [228, 113],
        [119, 104],
        [204, 100],
        [189, 73],
        [187, 179],
        [187, 283],
        [83, 333],
        [74, 372],
        [307, 230],
        [308, 338],
        [347, 368],
        [56, 201],
        [51, 174],
        [158, 139],
        [149, 103],
        [228, 113],
      ],
    ],
  },
};

function shieldActor(who, time, track, foot, force = 0) {
  const cast = shieldCast[who];
  let n = 0;
  while (n < track.length - 2 && time >= track[n + 1][0]) n++;
  const [t0, first] = track[n],
    [t1, last] = track[n + 1];
  const mix = first === last ? 0 : ease(time, t0, t1);
  const from = cast.pins[first],
    to = cast.pins[last];
  const cadence = time * (who === "boss" ? 3.2 : 4.3);
  const swing = Math.sin(Math.PI * mix);
  const pins = from.map(([x, y], i) => {
    const follow = i >= 15 && i < 19 ? -0.07 : i === 8 ? 0.07 : 0;
    const u = mix + follow * swing;
    let px = lerp(x, to[i][0], u),
      py = lerp(y, to[i][1], u);
    if (i < 8 || i >= 15) {
      py += Math.sin(cadence + i * 0.045) * (i < 2 ? 2 : 1.1);
      if (i === 3 || i === 4 || i === 7)
        px += Math.sin(cadence * 1.3) * (1.5 + force * 1.8);
    }
    if (i >= 15 && i < 19) {
      px += Math.cos(cadence * 1.26 + i) * (3.4 + force * 6);
      py += Math.sin(cadence * 1.72 + i * 0.84) * (3.5 + force * 7);
    }
    return [px, py];
  });
  const unit = who === "boss" ? 0.71 : 0.45;
  const base = lerp(cast.sole[first], cast.sole[last], mix);
  return { who, foot, unit, base, pins, from, to, mix, first, last };
}

function actorLandmark(actor, index) {
  const [x, y] = actor.pins[index];
  return [
    actor.foot[0] + (x - 194) * actor.unit,
    actor.foot[1] + (actor.base - y) * actor.unit,
    actor.foot[2],
  ];
}

// Invert the billboard projection at the palm itself so the braid actually
// meets the painted fingers, even in the reverse and high-angle cameras.
function palmInLens(cam,actor) {
  const foot=cam.point(actor.foot);
  const head=cam.point([actor.foot[0],actor.foot[1]+110,actor.foot[2]]);
  const [x,y]=actor.pins[4];
  const rise=(actor.base-y)*actor.unit/110;
  const px=foot.x+(x-194)*actor.unit*foot.scale+(head.x-foot.x)*rise;
  const py=foot.y+(head.y-foot.y)*rise;
  const d=foot.depth-6;
  return cam.eye.map((v,i)=>v+d*(-cam.back[i]+(px-480)*cam.right[i]/cam.focal+(270-py)*cam.up[i]/cam.focal));
}

function inkActor(cam, actor, power) {
  if (actor.recover !== undefined) {
    const p = cam.point(actor.foot);
    if (p.depth < 40) return;
    drawFighter(false, actor.recover, p.x, p.y, 0.39 * p.scale, 0, {
      action: [
        [0, 12],
        [0.12, 12],
        [1.04, 7],
        [5, 7],
      ],
      wind: 0.18,
    });
    return;
  }
  const art = paintings("shield-" + actor.who);
  exposePortrait(art, [actor.from, actor.to], actor.pins, actor.mix, [
    actor.first,
    actor.last,
  ]);
  const c = art.c;
  if (power > 0) {
    c.save();
    c.globalCompositeOperation = "source-atop";
    const rim = c.createLinearGradient(0, 150, 415, 250);
    rim.addColorStop(0, "rgba(254,182,92," + 0.34 * power + ")");
    rim.addColorStop(0.45, "rgba(42,27,75,0)");
    rim.addColorStop(1, "rgba(178,108,255," + 0.24 * power + ")");
    c.fillStyle = rim;
    c.fillRect(0, 0, art.celSize, art.celSize);
    c.restore();
  }
  const p = cam.point(actor.foot);
  if (p.depth < 40) return;
  const head = cam.point([actor.foot[0], actor.foot[1] + 110, actor.foot[2]]);
  const size = actor.unit * p.scale;
  ctx.save();
  ctx.translate(p.x, p.y);
  // The vertical axis follows the pitched camera, even as it cranes overhead.
  ctx.transform(
    size,
    0,
    (-(head.x - p.x) * actor.unit) / 110,
    ((p.y - head.y) * actor.unit) / 110,
    0,
    0,
  );
  ctx.drawImage(art.surface, -194 - art.celPad, -actor.base - art.celPad);
  ctx.restore();
}
