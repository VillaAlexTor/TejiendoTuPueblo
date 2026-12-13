// Reverse insert from underneath the silver claw. Both drawings share a
// lens; the iris, finger joints and cables move on separate delays.
const wardHands = [
  [
    [250, 332],
    [365, 301],
    [349, 17],
    [79, 373],
    [94, 470],
    [515, 326],
    [348, 409],
    [274, 486],
    [166, 553],
    [85, 612],
    [42, 699],
    [734, 228],
    [809, 57],
    [845, 149],
    [847, 350],
    [570, 733],
    [459, 574],
    [396, 477],
    [305, 458],
    [602, 493],
    [633, 366],
    [514, 327],
    [701, 542],
    [744, 440],
    [697, 415],
    [409, 741],
    [311, 720],
    [269, 849],
    [685, 710],
    [825, 637],
    [549, 605],
  ],
  [
    [261, 441],
    [387, 405],
    [345, 19],
    [78, 379],
    [106, 529],
    [516, 398],
    [355, 505],
    [271, 540],
    [164, 583],
    [79, 638],
    [39, 710],
    [733, 231],
    [811, 56],
    [844, 151],
    [847, 350],
    [573, 731],
    [501, 644],
    [469, 562],
    [432, 477],
    [629, 564],
    [603, 459],
    [536, 384],
    [712, 585],
    [700, 502],
    [633, 425],
    [453, 772],
    [376, 714],
    [349, 788],
    [717, 733],
    [791, 638],
    [564, 604],
  ],
];

function gravityClose(t, clench) {
  const u = clench ? ease(t, 0.3, 1.04) : ease(t, 1.36, 2.25);
  const mix = clench
    ? 0.1 + 0.9 * ease(t, 0.52, 0.77)
    : 0.115 * (1 - ease(t, 1.48, 2.17));
  portraitBackdrop(t, 83 * u, 503);
  const art = paintings("ward-close");
  const gather = clench ? 0 : pulse(t,1.37,1.63,2.06);
  const command = clench ? 0 : pulse(t,1.7,2,2.28);
  const dots = wardHands[0].map(([x, y], i) => {
    const phase =
      mix + Math.sin(Math.PI * mix) * (i < 7 ? 0.035 : i >= 15 ? -0.04 : 0);
    const drift = i >= 11 && i <= 14 ? 9 : 2;
    // Rotate each articulated finger around its knuckle, fanning them
    // outward after the shoulder and hood have committed to the lift.
    const hand = i>=15;
    const reach = hand ? (i===30 ? 1 : .55+(i%3)*.19) : 0;
    const spread = (command*.095-gather*.054)*reach;
    return [
      lerp(x, wardHands[1][i][0], phase) + Math.cos(t * 3 + i * 0.12) * drift + spread*(x-549),
      lerp(y, wardHands[1][i][1], phase) + Math.sin(t * 4 + i * 0.3) * drift +
        (hand ? reach*(20*gather-33*command) : 16*gather-10*command),
    ];
  });
  exposePortrait(art, wardHands, dots, mix);
  ctx.save();
  ctx.translate(464 + 18 * u, 261 - 12 * u);
  ctx.rotate(clench ? -0.037 + 0.055 * u : -0.081 + 0.057 * u);
  const zoom = clench ? 1.04 + 0.19 * u : 0.94 + 0.1 * u;
  ctx.scale(zoom, zoom);
  ctx.translate(
    clench ? -409 - 33 * u : -441 + 37 * u,
    clench ? -397 - 68 * u : -390 + 40 * u,
  );
  ctx.drawImage(art.surface, -art.celPad, -art.celPad);
  const glint = lerp(0.16, 0.89, u),
    eye = mix3([...dots[0], 0], [...dots[1], 0], glint);
  aura(eye[0], eye[1], 33, "255,190,104", 0.4 + 0.19 * u);
  line([dots[0], dots[1]], "rgba(255,225,174," + (0.26 + 0.41 * u) + ")", 3.1);
  const [px, py] = dots.at(-1);
  aura(px, py, 141, "242,173,89", clench ? 0.12 + 0.27 * u : 0.17);
  for (let j = 0; j < 4; j++) {
    const a = t * 2.6 + (j * tau) / 4;
    const spread = (clench ? 1 - 0.7 * u : 1) * 83;
    const x = px + Math.cos(a) * spread,
      y = py + Math.sin(a) * spread * 0.62;
    line(
      [
        [x, y],
        [x + 8 * Math.sin(a), y - 8 * Math.cos(a)],
      ],
      "rgba(255,218,145,.78)",
      1.8,
    );
  }
  ctx.restore();
  // Passing chips at the edge of the lens emphasize upward acceleration.
  for (let i = 0; i < 13; i++) {
    const left = i % 2 === 0,
      x = left ? 23 + i * 9 : 957 - i * 11;
    const y = 560 - ((i * 85 + t * (78 + i * 6)) % 625);
    flyingStone(
      x + Math.sin(t * 1.6 + i) * 13,
      y,
      2.4 + (i % 4) * 1.5,
      i + t * 1.8,
    );
  }
}
