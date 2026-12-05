import type Phaser from "phaser";

const PALETTE = {
  night: 0x1b1f4b,
  nightLight: 0x343a70,
  magenta: 0xd6247a,
  magentaLight: 0xf05a9d,
  turquoise: 0x1fb5a8,
  turquoiseLight: 0x73e0d5,
  saffron: 0xf4a81d,
  saffronLight: 0xffd15c,
  vermilion: 0xe8452c,
  wool: 0xf6f3ff,
  rock: 0xc98b4e,
  rockDark: 0x7a4b2d,
  rockLight: 0xf0bf78,
  leaf: 0x8fae4b,
  leafDark: 0x355f39,
  leafLight: 0xb7d66b,
  threadGreen: 0x087f3b,
  threadGreenLight: 0x9affb5,
  threadMint: 0x70e88c,
  threadMintLight: 0xb8ffb1,
  grass: 0x66bd5a,
  grassDark: 0x4b9b48,
  grassLight: 0x8bd56f,
  sky: 0x8ad3f5,
  water: 0x337fc3,
  waterLight: 0x83d5ee,
  sand: 0xe7bd72,
  plaster: 0xefe3c6,
  plasterShade: 0xd7c49e,
  slate: 0x53627b,
  slateLight: 0x7c8aa0,
  wood: 0xa76535,
  woodLight: 0xd18c4d,
} as const;

export const PIXEL_TEXTURES = {
  tiles: {
    grassA: "pixel-tile-grass-a",
    grassB: "pixel-tile-grass-b",
    grassC: "pixel-tile-grass-c",
    path: "pixel-tile-path",
    water: "pixel-tile-water",
    shoreline: "pixel-tile-shoreline",
  },
  trees: {
    broadleaf: "pixel-tree-broadleaf",
    flowering: "pixel-tree-flowering",
    conifer: "pixel-tree-conifer",
  },
  props: {
    rockSmall: "pixel-prop-rock-small",
    rockLarge: "pixel-prop-rock-large",
    flowersMagenta: "pixel-prop-flowers-magenta",
    flowersSaffron: "pixel-prop-flowers-saffron",
    fenceHorizontal: "pixel-prop-fence-horizontal",
    fenceVertical: "pixel-prop-fence-vertical",
  },
  buildings: {
    shop: "pixel-building-shop",
    civic: "pixel-building-civic",
    home: "pixel-building-home",
    greenHome: "pixel-building-green-home",
    mintHome: "pixel-building-mint-home",
    networkHub: "pixel-building-network-hub",
    cave: "pixel-building-elder-cave",
    archive: "pixel-building-digital-archive",
  },
  characters: {
    elder: "pixel-character-elder",
    elderWave: [
      "pixel-character-elder-wave-out",
      "pixel-character-elder-wave-in",
    ],
    archivist: "pixel-character-archivist",
    player: {
      idle: "pixel-character-player-idle",
      walkA: "pixel-character-player-walk-a",
      walkB: "pixel-character-player-walk-b",
    },
    villagers: [
      {
        idle: "pixel-character-villager-1-idle",
        walkA: "pixel-character-villager-1-walk-a",
        walkB: "pixel-character-villager-1-walk-b",
      },
      {
        idle: "pixel-character-villager-2-idle",
        walkA: "pixel-character-villager-2-walk-a",
        walkB: "pixel-character-villager-2-walk-b",
      },
      {
        idle: "pixel-character-villager-3-idle",
        walkA: "pixel-character-villager-3-walk-a",
        walkB: "pixel-character-villager-3-walk-b",
      },
      {
        idle: "pixel-character-villager-4-idle",
        walkA: "pixel-character-villager-4-walk-a",
        walkB: "pixel-character-villager-4-walk-b",
      },
      {
        idle: "pixel-character-villager-5-idle",
        walkA: "pixel-character-villager-5-walk-a",
        walkB: "pixel-character-villager-5-walk-b",
      },
      {
        idle: "pixel-character-villager-6-idle",
        walkA: "pixel-character-villager-6-walk-a",
        walkB: "pixel-character-villager-6-walk-b",
      },
      {
        idle: "pixel-character-villager-7-idle",
        walkA: "pixel-character-villager-7-walk-a",
        walkB: "pixel-character-villager-7-walk-b",
      },
      {
        idle: "pixel-character-villager-8-idle",
        walkA: "pixel-character-villager-8-walk-a",
        walkB: "pixel-character-villager-8-walk-b",
      },
    ],
  },
  nodes: {
    knot: "pixel-node-knot",
    crossing: "pixel-node-crossing",
    lock: "pixel-node-lock",
    objective: "pixel-node-objective",
  },
  status: {
    safe: "pixel-status-safe-diamond",
    risk: "pixel-status-risk-triangle",
    compromised: "pixel-status-compromised-x",
  },
} as const;

type Graphics = Phaser.GameObjects.Graphics;

type CharacterPalette = {
  shirt: number;
  shirtLight: number;
  trousers: number;
  skin: number;
  skinShade: number;
  hair: number;
  hairStyle:
    "short" | "bob" | "curls" | "bun" | "cap" | "side" | "ponytail" | "buzz";
  accessory:
    "glasses" | "scarf" | "bag" | "headphones" | "apron" | "badge" | "none";
};

const CHARACTER_PALETTES: readonly CharacterPalette[] = [
  {
    shirt: PALETTE.magenta,
    shirtLight: PALETTE.magentaLight,
    trousers: PALETTE.night,
    skin: 0xc98663,
    skinShade: 0x9b5d45,
    hair: 0x34283a,
    hairStyle: "bob",
    accessory: "apron",
  },
  {
    shirt: PALETTE.turquoise,
    shirtLight: PALETTE.turquoiseLight,
    trousers: 0x315064,
    skin: 0xe0a77e,
    skinShade: 0xb67555,
    hair: 0x593c2d,
    hairStyle: "short",
    accessory: "glasses",
  },
  {
    shirt: PALETTE.saffron,
    shirtLight: PALETTE.saffronLight,
    trousers: 0x4d4969,
    skin: 0x9a5f45,
    skinShade: 0x6f3f32,
    hair: 0x26263b,
    hairStyle: "curls",
    accessory: "bag",
  },
  {
    shirt: 0x657bc4,
    shirtLight: 0x91a2e4,
    trousers: PALETTE.night,
    skin: 0xf0bd93,
    skinShade: 0xc98465,
    hair: 0x8a5438,
    hairStyle: "bun",
    accessory: "scarf",
  },
  {
    shirt: PALETTE.leaf,
    shirtLight: PALETTE.leafLight,
    trousers: 0x39566a,
    skin: 0xb87555,
    skinShade: 0x87503d,
    hair: 0x2e2830,
    hairStyle: "cap",
    accessory: "none",
  },
  {
    shirt: PALETTE.vermilion,
    shirtLight: 0xf17b64,
    trousers: 0x3e4366,
    skin: 0xd69770,
    skinShade: 0xa96850,
    hair: 0x4f352f,
    hairStyle: "ponytail",
    accessory: "headphones",
  },
  {
    shirt: 0x7e62aa,
    shirtLight: 0xab91cf,
    trousers: 0x34475a,
    skin: 0x7b4a3b,
    skinShade: 0x573328,
    hair: 0x1f2539,
    hairStyle: "buzz",
    accessory: "badge",
  },
  {
    shirt: 0x3d83b9,
    shirtLight: 0x71b0d6,
    trousers: 0x4d3c55,
    skin: 0xedb58c,
    skinShade: 0xc27f61,
    hair: 0x6b4738,
    hairStyle: "side",
    accessory: "glasses",
  },
];

function makeTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (graphics: Graphics) => void,
) {
  if (scene.textures.exists(key)) return;
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);
  graphics.clear();
  draw(graphics);
  graphics.generateTexture(key, width, height);
  graphics.destroy();
}

function pixelRect(
  graphics: Graphics,
  color: number,
  x: number,
  y: number,
  width: number,
  height: number,
  alpha = 1,
) {
  graphics.fillStyle(color, alpha);
  graphics.fillRect(x, y, width, height);
}

function outlinedRect(
  graphics: Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: number,
  outline: number = PALETTE.night,
  thickness = 2,
) {
  pixelRect(graphics, outline, x, y, width, height);
  pixelRect(
    graphics,
    fill,
    x + thickness,
    y + thickness,
    width - thickness * 2,
    height - thickness * 2,
  );
}

function drawGrassTile(graphics: Graphics, variant: 0 | 1 | 2) {
  pixelRect(graphics, PALETTE.grass, 0, 0, 32, 32);
  const patches = [
    [2, 3, 8, 5],
    [19, 4, 10, 6],
    [10, 17, 11, 7],
    [25, 24, 7, 6],
    [0, 26, 8, 6],
  ] as const;
  patches.forEach(([x, y, width, height], index) => {
    const shiftedX = (x + variant * (index + 2) * 3) % 32;
    pixelRect(
      graphics,
      index % 2 === 0 ? PALETTE.grassDark : PALETTE.grassLight,
      shiftedX,
      y,
      Math.min(width, 32 - shiftedX),
      height,
      index % 2 === 0 ? 0.28 : 0.38,
    );
  });
  const bladeXs =
    variant === 0 ? [5, 22] : variant === 1 ? [12, 28] : [3, 16, 26];
  bladeXs.forEach((x, index) => {
    pixelRect(graphics, PALETTE.leafDark, x, 11 + index * 8, 2, 5);
    pixelRect(graphics, PALETTE.leafLight, x + 2, 9 + index * 8, 2, 6);
  });
}

function drawPathTile(graphics: Graphics) {
  pixelRect(graphics, PALETTE.rock, 0, 0, 32, 32);
  pixelRect(graphics, PALETTE.rockLight, 0, 0, 32, 3);
  pixelRect(graphics, PALETTE.rockDark, 0, 29, 32, 3, 0.55);
  const stones = [
    [3, 6, 8, 5],
    [16, 3, 11, 6],
    [8, 16, 12, 7],
    [23, 15, 7, 5],
    [1, 25, 10, 4],
    [16, 25, 12, 4],
  ] as const;
  stones.forEach(([x, y, width, height], index) => {
    pixelRect(
      graphics,
      index % 2 === 0 ? PALETTE.rockLight : 0xb77342,
      x,
      y,
      width,
      height,
      0.72,
    );
    pixelRect(graphics, PALETTE.rockDark, x, y + height - 2, width, 2, 0.38);
  });
}

function drawWaterTile(graphics: Graphics) {
  pixelRect(graphics, PALETTE.water, 0, 0, 32, 32);
  pixelRect(graphics, 0x286dad, 0, 22, 32, 10, 0.42);
  pixelRect(graphics, PALETTE.waterLight, 3, 5, 13, 3, 0.82);
  pixelRect(graphics, PALETTE.waterLight, 11, 8, 12, 2, 0.48);
  pixelRect(graphics, PALETTE.sky, 20, 17, 10, 3, 0.7);
  pixelRect(graphics, PALETTE.sky, 1, 25, 9, 2, 0.46);
}

function drawShorelineTile(graphics: Graphics) {
  drawWaterTile(graphics);
  pixelRect(graphics, PALETTE.rockDark, 0, 0, 32, 4);
  pixelRect(graphics, PALETTE.sand, 0, 0, 32, 12);
  pixelRect(graphics, PALETTE.rockLight, 0, 8, 32, 6, 0.75);
  pixelRect(graphics, PALETTE.wool, 2, 14, 10, 2, 0.68);
  pixelRect(graphics, PALETTE.wool, 18, 14, 12, 2, 0.58);
  pixelRect(graphics, 0xa96a3b, 5, 4, 3, 2, 0.6);
  pixelRect(graphics, 0xa96a3b, 23, 7, 4, 2, 0.6);
}

function drawTree(
  graphics: Graphics,
  kind: "broadleaf" | "flowering" | "conifer",
) {
  const width = kind === "conifer" ? 64 : 80;
  const center = width / 2;
  pixelRect(graphics, PALETTE.night, center - 15, 84, 38, 8, 0.28);
  outlinedRect(
    graphics,
    center - 7,
    50,
    14,
    36,
    PALETTE.wood,
    PALETTE.night,
    3,
  );
  pixelRect(graphics, PALETTE.woodLight, center - 3, 55, 4, 25);

  if (kind === "conifer") {
    graphics.fillStyle(PALETTE.night, 1);
    graphics.fillTriangle(center, 4, 4, 74, width - 4, 74);
    graphics.fillTriangle(center, 16, 8, 86, width - 8, 86);
    graphics.fillStyle(PALETTE.leafDark, 1);
    graphics.fillTriangle(center, 8, 8, 70, width - 8, 70);
    graphics.fillStyle(0x4c8a45, 1);
    graphics.fillTriangle(center, 20, 13, 81, width - 13, 81);
    pixelRect(graphics, PALETTE.leafLight, center - 8, 20, 8, 8);
    pixelRect(graphics, 0x6fab58, 17, 49, 11, 7);
    pixelRect(graphics, PALETTE.night, 8, 70, 48, 4, 0.7);
    return;
  }

  const canopyBlocks = [
    [18, 10, 44, 14],
    [9, 22, 62, 18],
    [4, 38, 72, 24],
    [10, 58, 60, 18],
  ] as const;
  canopyBlocks.forEach(([x, y, blockWidth, blockHeight]) =>
    outlinedRect(
      graphics,
      x,
      y,
      blockWidth,
      blockHeight,
      y < 30 ? PALETTE.leafLight : PALETTE.leafDark,
      PALETTE.night,
      3,
    ),
  );
  pixelRect(graphics, 0x5ca34d, 18, 27, 24, 15);
  pixelRect(graphics, 0x70b95a, 38, 42, 27, 14);
  pixelRect(graphics, PALETTE.leafLight, 24, 14, 17, 9);
  pixelRect(graphics, 0x2f5736, 12, 57, 22, 10);
  pixelRect(graphics, 0x2f5736, 48, 61, 14, 9);
  if (kind === "flowering") {
    [
      [18, 29],
      [47, 24],
      [33, 46],
      [58, 52],
      [22, 61],
    ].forEach(([x, y], index) => {
      pixelRect(
        graphics,
        index % 2 === 0 ? PALETTE.magentaLight : PALETTE.wool,
        x,
        y,
        5,
        5,
      );
      pixelRect(graphics, PALETTE.saffron, x + 2, y + 2, 2, 2);
    });
  }
}

function drawRock(graphics: Graphics, large: boolean) {
  const width = large ? 48 : 32;
  const points = large
    ? [
        [4, 13],
        [12, 4],
        [36, 3],
        [45, 12],
        [42, 27],
        [9, 29],
      ]
    : [
        [3, 10],
        [10, 3],
        [25, 4],
        [30, 11],
        [27, 21],
        [7, 22],
      ];
  graphics.fillStyle(PALETTE.night, 1);
  graphics.fillPoints(points, true);
  graphics.fillStyle(PALETTE.slate, 1);
  graphics.fillPoints(
    points.map(([x, y]) => [x + (x < width / 2 ? 2 : -2), y + 2]),
    true,
  );
  pixelRect(
    graphics,
    PALETTE.slateLight,
    large ? 13 : 9,
    7,
    large ? 20 : 12,
    5,
  );
  pixelRect(
    graphics,
    0x3f4c63,
    large ? 27 : 18,
    large ? 16 : 13,
    large ? 11 : 7,
    5,
  );
  pixelRect(graphics, PALETTE.wool, large ? 15 : 10, 8, large ? 9 : 6, 2, 0.42);
}

function drawFlowers(graphics: Graphics, color: number) {
  pixelRect(graphics, PALETTE.leafDark, 10, 9, 3, 15);
  pixelRect(graphics, PALETTE.leaf, 5, 14, 6, 3);
  pixelRect(graphics, PALETTE.leaf, 13, 17, 6, 3);
  [
    [5, 7],
    [10, 4],
    [15, 8],
  ].forEach(([x, y]) => {
    pixelRect(graphics, PALETTE.night, x - 1, y - 1, 8, 8);
    pixelRect(graphics, color, x, y, 6, 6);
    pixelRect(graphics, PALETTE.saffronLight, x + 2, y + 2, 2, 2);
  });
}

function drawFence(graphics: Graphics, vertical: boolean) {
  if (vertical) {
    pixelRect(graphics, PALETTE.night, 10, 0, 12, 64);
    pixelRect(graphics, PALETTE.wood, 13, 0, 6, 64);
    [6, 31, 54].forEach((y) => {
      pixelRect(graphics, PALETTE.night, 3, y, 26, 9);
      pixelRect(graphics, PALETTE.woodLight, 5, y + 2, 22, 4);
    });
    return;
  }
  pixelRect(graphics, PALETTE.night, 0, 10, 64, 12);
  pixelRect(graphics, PALETTE.wood, 0, 13, 64, 6);
  [6, 31, 54].forEach((x) => {
    pixelRect(graphics, PALETTE.night, x, 3, 9, 26);
    pixelRect(graphics, PALETTE.woodLight, x + 2, 5, 4, 22);
  });
}

function drawShingles(
  graphics: Graphics,
  x: number,
  y: number,
  width: number,
  rows: number,
  color: number,
  light: number,
) {
  pixelRect(graphics, PALETTE.night, x - 3, y - 3, width + 6, rows * 9 + 7);
  for (let row = 0; row < rows; row += 1) {
    const rowY = y + row * 9;
    pixelRect(graphics, row % 2 === 0 ? color : light, x, rowY, width, 8);
    const offset = row % 2 === 0 ? 0 : 8;
    for (let shingleX = x + offset; shingleX < x + width; shingleX += 16) {
      pixelRect(graphics, PALETTE.night, shingleX, rowY + 6, 12, 2, 0.48);
      pixelRect(graphics, PALETTE.wool, shingleX + 2, rowY + 1, 6, 2, 0.2);
    }
  }
}

function drawWindow(
  graphics: Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  outlinedRect(graphics, x, y, width, height, PALETTE.sky, PALETTE.night, 3);
  pixelRect(graphics, PALETTE.turquoiseLight, x + 4, y + 4, width - 8, 4, 0.72);
  pixelRect(
    graphics,
    PALETTE.night,
    x + Math.floor(width / 2) - 1,
    y + 3,
    3,
    height - 6,
  );
  pixelRect(
    graphics,
    PALETTE.night,
    x + 3,
    y + Math.floor(height / 2),
    width - 6,
    3,
  );
  pixelRect(graphics, PALETTE.wool, x + 5, y + 5, 4, 6, 0.75);
}

function drawDoor(
  graphics: Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
  accent: number,
) {
  outlinedRect(graphics, x, y, width, height, PALETTE.wood, PALETTE.night, 3);
  pixelRect(graphics, PALETTE.woodLight, x + 5, y + 5, 4, height - 9);
  pixelRect(graphics, accent, x + width - 9, y + Math.floor(height / 2), 4, 4);
  pixelRect(graphics, PALETTE.night, x - 3, y + height, width + 6, 4, 0.58);
}

function drawBuildingBase(
  graphics: Graphics,
  width: number,
  height: number,
  wall: number,
) {
  pixelRect(graphics, PALETTE.night, 14, height - 14, width - 18, 10, 0.32);
  outlinedRect(
    graphics,
    12,
    38,
    width - 24,
    height - 54,
    wall,
    PALETTE.night,
    4,
  );
  pixelRect(
    graphics,
    PALETTE.plasterShade,
    16,
    height - 27,
    width - 32,
    9,
    0.62,
  );
  for (let x = 22; x < width - 20; x += 24) {
    pixelRect(graphics, PALETTE.wool, x, 50, 8, 3, 0.34);
  }
}

function drawShop(graphics: Graphics) {
  const width = 160;
  const height = 144;
  drawBuildingBase(graphics, width, height, PALETTE.plaster);
  drawShingles(graphics, 8, 17, 144, 3, PALETTE.magenta, PALETTE.magentaLight);
  outlinedRect(graphics, 54, 45, 52, 17, PALETTE.saffron, PALETTE.night, 3);
  pixelRect(graphics, PALETTE.turquoise, 70, 50, 20, 7);
  pixelRect(graphics, PALETTE.turquoiseLight, 75, 48, 10, 3);
  pixelRect(graphics, PALETTE.night, 12, 70, 136, 8);
  [
    PALETTE.magenta,
    PALETTE.wool,
    PALETTE.turquoise,
    PALETTE.wool,
    PALETTE.saffron,
    PALETTE.wool,
  ].forEach((color, index) =>
    pixelRect(graphics, color, 16 + index * 22, 74, 22, 16),
  );
  for (let x = 16; x < 148; x += 22) {
    graphics.fillStyle(PALETTE.night, 1);
    graphics.fillTriangle(x, 90, x + 11, 98, x + 22, 90);
  }
  drawWindow(graphics, 24, 96, 42, 25);
  drawWindow(graphics, 94, 96, 42, 25);
  drawDoor(graphics, 68, 95, 24, 40, PALETTE.saffron);
}

function drawCivic(graphics: Graphics) {
  const width = 176;
  const height = 160;
  drawBuildingBase(graphics, width, height, PALETTE.plaster);
  drawShingles(graphics, 12, 22, 152, 3, PALETTE.slate, PALETTE.slateLight);
  graphics.fillStyle(PALETTE.night, 1);
  graphics.fillTriangle(55, 43, 88, 5, 121, 43);
  graphics.fillStyle(PALETTE.turquoise, 1);
  graphics.fillTriangle(61, 40, 88, 11, 115, 40);
  outlinedRect(graphics, 78, 21, 20, 16, PALETTE.wool, PALETTE.night, 3);
  pixelRect(graphics, PALETTE.saffron, 86, 25, 4, 8);
  pixelRect(graphics, PALETTE.saffron, 86, 29, 7, 3);
  drawWindow(graphics, 24, 72, 32, 28);
  drawWindow(graphics, 120, 72, 32, 28);
  drawWindow(graphics, 67, 62, 42, 25);
  drawDoor(graphics, 70, 105, 36, 46, PALETTE.turquoise);
  pixelRect(graphics, PALETTE.night, 15, 134, 45, 5);
  pixelRect(graphics, PALETTE.night, 116, 134, 45, 5);
  [24, 45, 120, 141].forEach((x) => {
    pixelRect(graphics, PALETTE.night, x, 103, 8, 33);
    pixelRect(graphics, PALETTE.wool, x + 2, 105, 4, 28);
  });
}

function drawHome(
  graphics: Graphics,
  roofColor: number = PALETTE.saffron,
  roofLight: number = PALETTE.saffronLight,
) {
  const width = 144;
  const height = 136;
  drawBuildingBase(graphics, width, height, PALETTE.plaster);
  graphics.fillStyle(PALETTE.night, 1);
  graphics.fillTriangle(5, 47, 72, 5, 139, 47);
  graphics.fillStyle(roofColor, 1);
  graphics.fillTriangle(12, 43, 72, 11, 132, 43);
  for (let y = 22; y < 43; y += 7) {
    pixelRect(graphics, roofLight, 28 + (y % 2) * 4, y, 88 - y, 3, 0.52);
  }
  drawWindow(graphics, 21, 68, 34, 27);
  drawWindow(graphics, 89, 68, 34, 27);
  drawDoor(graphics, 58, 88, 28, 40, roofColor);
  outlinedRect(graphics, 16, 103, 39, 13, PALETTE.wood, PALETTE.night, 2);
  outlinedRect(graphics, 89, 103, 39, 13, PALETTE.wood, PALETTE.night, 2);
  [23, 32, 42, 96, 106, 116].forEach((x, index) => {
    pixelRect(
      graphics,
      index % 2 === 0 ? PALETTE.magentaLight : PALETTE.turquoiseLight,
      x,
      100,
      5,
      6,
    );
  });
}

function drawCave(graphics: Graphics) {
  pixelRect(graphics, PALETTE.night, 12, 142, 200, 18, 0.42);
  outlinedRect(graphics, 18, 76, 188, 70, PALETTE.slate, PALETTE.night, 5);
  outlinedRect(graphics, 34, 48, 154, 84, PALETTE.slate, PALETTE.night, 5);
  outlinedRect(graphics, 57, 24, 110, 102, PALETTE.slate, PALETTE.night, 5);
  pixelRect(graphics, PALETTE.slateLight, 62, 29, 94, 13);
  pixelRect(graphics, PALETTE.slateLight, 39, 54, 42, 12);
  pixelRect(graphics, PALETTE.slateLight, 155, 59, 27, 11);
  pixelRect(graphics, PALETTE.rockDark, 23, 124, 44, 15);
  pixelRect(graphics, PALETTE.rock, 29, 119, 30, 9);
  pixelRect(graphics, PALETTE.rockDark, 163, 127, 38, 13);
  pixelRect(graphics, PALETTE.rockLight, 170, 121, 23, 8);

  outlinedRect(graphics, 72, 72, 80, 72, PALETTE.night, PALETTE.night, 5);
  pixelRect(graphics, PALETTE.nightLight, 81, 78, 62, 8, 0.7);
  pixelRect(graphics, PALETTE.saffron, 73, 143, 78, 7);
  pixelRect(graphics, PALETTE.saffronLight, 82, 143, 26, 3);
  [31, 49, 174, 191].forEach((x, index) => {
    pixelRect(
      graphics,
      index % 2 === 0 ? PALETTE.slateLight : PALETTE.slate,
      x,
      91 + (index % 2) * 13,
      13,
      10,
    );
  });
}

function drawElder(
  graphics: Graphics,
  pose: "idle" | "cheer" | "wave-out" | "wave-in" = "idle",
) {
  if (pose !== "cheer") pixelRect(graphics, PALETTE.night, 5, 65, 38, 5, 0.35);
  const waving = pose === "wave-out" || pose === "wave-in";
  outlinedRect(graphics, 11, 43, 10, 22, PALETTE.nightLight, PALETTE.night, 2);
  outlinedRect(graphics, 26, 43, 10, 22, PALETTE.nightLight, PALETTE.night, 2);
  pixelRect(graphics, PALETTE.night, 8, 62, 15, 5);
  pixelRect(graphics, PALETTE.night, 25, 62, 15, 5);
  outlinedRect(graphics, 7, 28, 33, 23, PALETTE.saffron, PALETTE.night, 3);
  pixelRect(graphics, PALETTE.saffronLight, 11, 32, 7, 14);
  pixelRect(graphics, PALETTE.wool, 19, 30, 10, 18);
  pixelRect(graphics, PALETTE.nightLight, 22, 35, 4, 10);

  outlinedRect(graphics, 12, 8, 23, 21, 0xc98b6e, PALETTE.night, 3);
  pixelRect(graphics, PALETTE.wool, 11, 5, 25, 7);
  pixelRect(graphics, PALETTE.wool, 9, 9, 7, 12);
  pixelRect(graphics, PALETTE.wool, 31, 9, 7, 12);
  pixelRect(graphics, PALETTE.night, waving ? 16 : 17, 15, 3, 3);
  pixelRect(graphics, PALETTE.night, waving ? 26 : 27, 15, 3, 3);
  pixelRect(graphics, PALETTE.wool, 14, 24, 19, 15);
  pixelRect(graphics, PALETTE.wool, 11, 27, 7, 8);
  pixelRect(graphics, PALETTE.wool, 29, 27, 7, 8);
  pixelRect(graphics, PALETTE.slateLight, 20, 33, 7, 6);

  pixelRect(graphics, PALETTE.night, 41, 8, 4, 59);
  pixelRect(graphics, PALETTE.woodLight, 42, 9, 2, 57);
  pixelRect(graphics, PALETTE.saffronLight, 38, 7, 10, 5);
  if (pose === "cheer") {
    outlinedRect(graphics, 2, 23, 9, 11, PALETTE.saffron, PALETTE.night, 2);
    outlinedRect(graphics, 1, 17, 7, 10, 0xc98b6e, PALETTE.night, 2);
  } else if (waving) {
    const wrist = pose === "wave-out" ? 0 : 4;
    outlinedRect(graphics, 2, 24, 10, 10, PALETTE.saffron, PALETTE.night, 2);
    outlinedRect(graphics, wrist + 1, 16, 7, 12, 0xc98b6e, PALETTE.night, 1);
    outlinedRect(graphics, wrist, 11, 7, 8, 0xe2ac88, PALETTE.night, 1);
    pixelRect(graphics, 0xc98b6e, wrist + 6, 15, 3, 4);
  }
}

function drawNetworkHub(graphics: Graphics) {
  const width = 168;
  const height = 152;
  drawBuildingBase(graphics, width, height, 0xd8e3e7);
  drawShingles(graphics, 8, 20, 152, 3, PALETTE.nightLight, PALETTE.slate);
  pixelRect(graphics, PALETTE.night, 128, 4, 8, 24);
  pixelRect(graphics, PALETTE.turquoise, 130, 2, 4, 14);
  pixelRect(graphics, PALETTE.saffron, 124, 2, 16, 4);
  outlinedRect(graphics, 52, 49, 64, 25, PALETTE.night, PALETTE.night, 3);
  [
    [64, 61, PALETTE.magenta],
    [84, 56, PALETTE.turquoise],
    [104, 61, PALETTE.saffron],
  ].forEach(([x, y, color]) => {
    pixelRect(graphics, Number(color), Number(x) - 4, Number(y) - 4, 8, 8);
  });
  pixelRect(graphics, PALETTE.wool, 67, 60, 14, 3);
  pixelRect(graphics, PALETTE.wool, 91, 60, 10, 3);
  drawWindow(graphics, 22, 86, 38, 27);
  drawWindow(graphics, 108, 86, 38, 27);
  drawDoor(graphics, 67, 88, 34, 55, PALETTE.turquoise);
  pixelRect(graphics, PALETTE.turquoiseLight, 74, 97, 20, 13);
  pixelRect(graphics, PALETTE.night, 80, 101, 8, 5);
  pixelRect(graphics, PALETTE.saffron, 24, 122, 34, 8);
  pixelRect(graphics, PALETTE.magenta, 110, 122, 34, 8);
}

function drawArchive(graphics: Graphics) {
  const width = 176;
  const height = 152;
  drawBuildingBase(graphics, width, height, 0xd8e3e7);
  drawShingles(graphics, 8, 18, 160, 3, PALETTE.nightLight, PALETTE.slate);
  pixelRect(graphics, PALETTE.night, 17, 45, 142, 28);
  pixelRect(graphics, PALETTE.water, 24, 51, 128, 15);
  for (let x = 29; x < 148; x += 18) {
    pixelRect(
      graphics,
      x % 36 === 11 ? PALETTE.saffron : PALETTE.waterLight,
      x,
      55,
      8,
      4,
    );
  }
  drawWindow(graphics, 23, 84, 38, 27);
  drawWindow(graphics, 115, 84, 38, 27);
  drawDoor(graphics, 69, 83, 38, 60, PALETTE.water);
  pixelRect(graphics, PALETTE.waterLight, 77, 94, 22, 14);
  pixelRect(graphics, PALETTE.night, 83, 98, 10, 6);
  outlinedRect(graphics, 61, 3, 54, 22, PALETTE.wool, PALETTE.night, 3);
  pixelRect(graphics, PALETTE.water, 70, 10, 36, 4);
  pixelRect(graphics, PALETTE.waterLight, 81, 7, 14, 3);
  pixelRect(graphics, PALETTE.night, 133, 0, 7, 21);
  pixelRect(graphics, PALETTE.waterLight, 135, 0, 3, 12);
}

function drawCharacter(
  graphics: Graphics,
  palette: CharacterPalette,
  frame: "idle" | "walkA" | "walkB" | "cheer",
  player: boolean,
) {
  const bob = frame === "idle" ? 0 : 1;
  const leftLegX = frame === "walkA" ? 9 : frame === "walkB" ? 14 : 11;
  const rightLegX = frame === "walkA" ? 24 : frame === "walkB" ? 19 : 22;
  if (frame !== "cheer") pixelRect(graphics, PALETTE.night, 7, 51, 27, 3, 0.28);
  outlinedRect(
    graphics,
    leftLegX,
    39 + bob,
    7,
    13,
    palette.trousers,
    PALETTE.night,
    2,
  );
  outlinedRect(
    graphics,
    rightLegX,
    39 + bob,
    7,
    13,
    palette.trousers,
    PALETTE.night,
    2,
  );
  pixelRect(graphics, PALETTE.night, leftLegX - 1, 49 + bob, 9, 4);
  pixelRect(graphics, PALETTE.night, rightLegX, 49 + bob, 9, 4);
  pixelRect(graphics, PALETTE.wool, leftLegX + 1, 49 + bob, 5, 1, 0.55);
  pixelRect(graphics, PALETTE.wool, rightLegX + 2, 49 + bob, 5, 1, 0.55);

  if (frame === "cheer") {
    for (const [sleeve, wrist] of [
      [3, 1],
      [28, 33],
    ]) {
      outlinedRect(
        graphics,
        sleeve,
        23,
        10,
        10,
        palette.shirt,
        PALETTE.night,
        2,
      );
      outlinedRect(graphics, wrist, 15, 6, 13, palette.skin, PALETTE.night, 1);
      pixelRect(graphics, palette.skinShade, wrist + 1, 17, 2, 4);
    }
  } else {
    const armShift = frame === "walkA" ? 2 : frame === "walkB" ? -2 : 0;
    outlinedRect(
      graphics,
      4,
      27 + bob + armShift,
      7,
      14,
      palette.shirt,
      PALETTE.night,
      2,
    );
    pixelRect(graphics, palette.skin, 6, 35 + bob + armShift, 4, 6);
    pixelRect(graphics, palette.skinShade, 6, 39 + bob + armShift, 4, 2);
    outlinedRect(
      graphics,
      29,
      27 + bob - armShift,
      7,
      14,
      palette.shirt,
      PALETTE.night,
      2,
    );
    pixelRect(graphics, palette.skin, 30, 35 + bob - armShift, 4, 6);
    pixelRect(graphics, palette.skinShade, 30, 39 + bob - armShift, 4, 2);
  }
  outlinedRect(graphics, 9, 24 + bob, 22, 18, palette.shirt, PALETTE.night, 2);
  pixelRect(graphics, palette.shirtLight, 12, 27 + bob, 5, 11);
  pixelRect(graphics, palette.skinShade, 17, 21 + bob, 6, 5);

  if (palette.accessory === "apron") {
    pixelRect(graphics, PALETTE.wool, 16, 27 + bob, 10, 13);
    pixelRect(graphics, palette.shirt, 19, 29 + bob, 4, 2);
    pixelRect(graphics, PALETTE.night, 18, 36 + bob, 6, 2, 0.4);
  }
  if (palette.accessory === "scarf") {
    pixelRect(graphics, PALETTE.saffronLight, 12, 24 + bob, 16, 4);
    pixelRect(graphics, PALETTE.saffron, 24, 27 + bob, 4, 10);
  }
  if (palette.accessory === "bag") {
    pixelRect(graphics, PALETTE.rockDark, 27, 30 + bob, 7, 10);
    pixelRect(graphics, PALETTE.rockLight, 29, 32 + bob, 3, 2);
    pixelRect(graphics, PALETTE.rockDark, 25, 24 + bob, 2, 9);
  }
  if (palette.accessory === "badge") {
    outlinedRect(
      graphics,
      24,
      28 + bob,
      5,
      6,
      PALETTE.saffron,
      PALETTE.night,
      1,
    );
  }
  if (player) {
    pixelRect(graphics, PALETTE.turquoise, 12, 26 + bob, 3, 13);
    pixelRect(graphics, PALETTE.turquoise, 26, 26 + bob, 3, 13);
    outlinedRect(
      graphics,
      14,
      28 + bob,
      13,
      10,
      PALETTE.night,
      PALETTE.turquoiseLight,
      2,
    );
    pixelRect(graphics, PALETTE.turquoiseLight, 17, 31 + bob, 3, 2);
    pixelRect(graphics, PALETTE.turquoiseLight, 20, 33 + bob, 3, 2);
    pixelRect(graphics, PALETTE.saffron, 27, 39 + bob, 4, 3);
  }

  pixelRect(graphics, PALETTE.night, 8, 11 + bob, 4, 10);
  pixelRect(graphics, PALETTE.night, 28, 11 + bob, 4, 10);
  outlinedRect(graphics, 10, 5 + bob, 20, 19, palette.skin, PALETTE.night, 2);
  pixelRect(graphics, palette.skinShade, 12, 20 + bob, 16, 2);
  pixelRect(graphics, PALETTE.night, 14, 12 + bob, 3, 3);
  pixelRect(graphics, PALETTE.night, 23, 12 + bob, 3, 3);
  pixelRect(graphics, PALETTE.wool, 15, 12 + bob, 1, 1);
  pixelRect(graphics, PALETTE.wool, 24, 12 + bob, 1, 1);
  pixelRect(graphics, palette.skinShade, 19, 15 + bob, 3, 2);
  pixelRect(graphics, PALETTE.night, 18, 19 + bob, 5, 2);
  if (frame === "cheer") {
    pixelRect(graphics, PALETTE.wool, 18, 19 + bob, 5, 1);
    pixelRect(graphics, PALETTE.night, 17, 18 + bob, 1, 2);
    pixelRect(graphics, PALETTE.night, 23, 18 + bob, 1, 2);
  }
  pixelRect(graphics, palette.skinShade, 12, 16 + bob, 2, 2, 0.65);
  pixelRect(graphics, palette.skinShade, 26, 16 + bob, 2, 2, 0.65);

  if (palette.hairStyle === "short" || palette.hairStyle === "side") {
    pixelRect(graphics, palette.hair, 10, 4 + bob, 20, 6);
    pixelRect(
      graphics,
      palette.hair,
      10,
      8 + bob,
      palette.hairStyle === "side" ? 9 : 5,
      6,
    );
    if (palette.hairStyle === "side")
      pixelRect(graphics, palette.hair, 12, 2 + bob, 14, 4);
  } else if (palette.hairStyle === "bob") {
    pixelRect(graphics, palette.hair, 9, 4 + bob, 22, 7);
    pixelRect(graphics, palette.hair, 9, 8 + bob, 5, 15);
    pixelRect(graphics, palette.hair, 27, 8 + bob, 4, 15);
  } else if (palette.hairStyle === "curls") {
    [
      [9, 5],
      [14, 2],
      [20, 3],
      [26, 5],
      [8, 10],
      [28, 10],
    ].forEach(([x, y]) =>
      outlinedRect(graphics, x, y + bob, 6, 7, palette.hair, PALETTE.night, 1),
    );
  } else if (palette.hairStyle === "bun") {
    pixelRect(graphics, palette.hair, 10, 4 + bob, 20, 7);
    outlinedRect(graphics, 23, 0 + bob, 9, 8, palette.hair, PALETTE.night, 2);
    pixelRect(graphics, palette.hair, 10, 9 + bob, 4, 8);
  } else if (palette.hairStyle === "cap") {
    pixelRect(graphics, palette.hair, 11, 5 + bob, 18, 5);
    outlinedRect(
      graphics,
      9,
      2 + bob,
      22,
      7,
      palette.shirtLight,
      PALETTE.night,
      2,
    );
    pixelRect(graphics, palette.shirtLight, 28, 7 + bob, 7, 3);
  } else if (palette.hairStyle === "ponytail") {
    pixelRect(graphics, palette.hair, 10, 4 + bob, 20, 7);
    pixelRect(graphics, palette.hair, 27, 8 + bob, 5, 12);
    outlinedRect(graphics, 30, 16 + bob, 7, 11, palette.hair, PALETTE.night, 1);
  } else {
    pixelRect(graphics, palette.hair, 11, 5 + bob, 18, 5);
    pixelRect(graphics, palette.hair, 10, 8 + bob, 4, 5);
  }

  if (palette.accessory === "glasses") {
    outlinedRect(graphics, 12, 10 + bob, 7, 6, palette.skin, PALETTE.night, 2);
    outlinedRect(graphics, 21, 10 + bob, 7, 6, palette.skin, PALETTE.night, 2);
    pixelRect(graphics, PALETTE.night, 18, 12 + bob, 4, 2);
  }
  if (palette.accessory === "headphones") {
    pixelRect(graphics, PALETTE.night, 9, 8 + bob, 3, 10);
    pixelRect(graphics, PALETTE.night, 29, 8 + bob, 3, 10);
    pixelRect(graphics, PALETTE.turquoiseLight, 8, 13 + bob, 5, 7);
    pixelRect(graphics, PALETTE.turquoiseLight, 28, 13 + bob, 5, 7);
  }
  if (player) {
    pixelRect(graphics, PALETTE.turquoise, 9, 8 + bob, 3, 11);
    pixelRect(graphics, PALETTE.turquoise, 29, 8 + bob, 3, 11);
    pixelRect(graphics, PALETTE.turquoiseLight, 8, 14 + bob, 5, 6);
    pixelRect(graphics, PALETTE.turquoiseLight, 28, 14 + bob, 5, 6);
    pixelRect(graphics, PALETTE.turquoiseLight, 12, 11 + bob, 7, 2);
    pixelRect(graphics, PALETTE.turquoiseLight, 21, 11 + bob, 7, 2);
    pixelRect(graphics, PALETTE.turquoise, 18, 12 + bob, 4, 1);
    pixelRect(graphics, PALETTE.turquoiseLight, 29, 19 + bob, 2, 4);
    pixelRect(graphics, PALETTE.turquoiseLight, 26, 22 + bob, 5, 2);
  }
}

function drawObjectiveKnot(graphics: Graphics) {
  pixelRect(graphics, PALETTE.night, 3, 10, 26, 13);
  pixelRect(graphics, PALETTE.threadGreen, 2, 13, 28, 7);
  pixelRect(graphics, PALETTE.threadGreenLight, 5, 14, 20, 2);
  outlinedRect(graphics, 11, 8, 10, 16, PALETTE.threadGreen, PALETTE.night, 2);
  pixelRect(graphics, PALETTE.wool, 14, 11, 4, 10);
  pixelRect(graphics, PALETTE.saffronLight, 15, 14, 3, 3);
}

function drawKnot(graphics: Graphics) {
  pixelRect(graphics, PALETTE.night, 4, 9, 24, 14);
  pixelRect(graphics, PALETTE.magenta, 2, 11, 17, 6);
  pixelRect(graphics, PALETTE.turquoise, 13, 5, 6, 22);
  pixelRect(graphics, PALETTE.saffron, 13, 15, 17, 6);
  pixelRect(graphics, PALETTE.magentaLight, 4, 12, 10, 2);
  pixelRect(graphics, PALETTE.turquoiseLight, 15, 7, 2, 8);
  pixelRect(graphics, PALETTE.saffronLight, 19, 16, 9, 2);
  outlinedRect(graphics, 12, 12, 8, 8, PALETTE.wool, PALETTE.night, 2);
}

function drawCrossing(graphics: Graphics) {
  pixelRect(graphics, PALETTE.night, 4, 14, 32, 12);
  pixelRect(graphics, PALETTE.turquoise, 2, 17, 36, 6);
  pixelRect(graphics, PALETTE.night, 14, 4, 12, 32);
  pixelRect(graphics, PALETTE.saffron, 17, 2, 6, 36);
  pixelRect(graphics, PALETTE.magenta, 8, 14, 24, 4);
  pixelRect(graphics, PALETTE.wool, 18, 17, 4, 4);
}

function drawLockNode(graphics: Graphics) {
  outlinedRect(graphics, 8, 15, 24, 21, PALETTE.turquoise, PALETTE.night, 3);
  pixelRect(graphics, PALETTE.turquoiseLight, 13, 19, 14, 4);
  pixelRect(graphics, PALETTE.night, 12, 5, 16, 13);
  pixelRect(graphics, PALETTE.wool, 15, 8, 10, 10);
  pixelRect(graphics, PALETTE.turquoise, 18, 10, 4, 8);
  pixelRect(graphics, PALETTE.night, 18, 25, 5, 7);
}

function drawSafeStatus(graphics: Graphics) {
  graphics.fillStyle(PALETTE.night, 1);
  graphics.fillTriangle(12, 0, 24, 12, 12, 24);
  graphics.fillTriangle(12, 0, 0, 12, 12, 24);
  graphics.fillStyle(PALETTE.turquoise, 1);
  graphics.fillTriangle(12, 4, 20, 12, 12, 20);
  graphics.fillTriangle(12, 4, 4, 12, 12, 20);
  pixelRect(graphics, PALETTE.wool, 7, 11, 5, 3);
  pixelRect(graphics, PALETTE.wool, 10, 13, 3, 4);
  pixelRect(graphics, PALETTE.wool, 12, 9, 7, 3);
}

function drawRiskStatus(graphics: Graphics) {
  graphics.fillStyle(PALETTE.night, 1);
  graphics.fillTriangle(12, 0, 24, 23, 0, 23);
  graphics.fillStyle(PALETTE.saffron, 1);
  graphics.fillTriangle(12, 5, 20, 20, 4, 20);
  pixelRect(graphics, PALETTE.night, 10, 9, 4, 7);
  pixelRect(graphics, PALETTE.night, 10, 18, 4, 3);
}

function drawCompromisedStatus(graphics: Graphics) {
  pixelRect(graphics, PALETTE.night, 2, 0, 7, 7);
  pixelRect(graphics, PALETTE.night, 7, 5, 7, 7);
  pixelRect(graphics, PALETTE.night, 12, 10, 7, 7);
  pixelRect(graphics, PALETTE.night, 17, 15, 7, 7);
  pixelRect(graphics, PALETTE.night, 17, 0, 7, 7);
  pixelRect(graphics, PALETTE.night, 12, 5, 7, 7);
  pixelRect(graphics, PALETTE.night, 7, 10, 7, 7);
  pixelRect(graphics, PALETTE.night, 2, 15, 7, 7);
  pixelRect(graphics, PALETTE.vermilion, 4, 2, 4, 4);
  pixelRect(graphics, PALETTE.vermilion, 9, 7, 4, 4);
  pixelRect(graphics, PALETTE.vermilion, 14, 12, 4, 4);
  pixelRect(graphics, PALETTE.vermilion, 19, 17, 4, 4);
  pixelRect(graphics, PALETTE.vermilion, 19, 2, 4, 4);
  pixelRect(graphics, PALETTE.vermilion, 14, 7, 4, 4);
  pixelRect(graphics, PALETTE.vermilion, 9, 12, 4, 4);
  pixelRect(graphics, PALETTE.vermilion, 4, 17, 4, 4);
}

export function cheerTexture(idle: string): string {
  return idle + "-cheer";
}

export function createPixelTextures(scene: Phaser.Scene): void {
  makeTexture(scene, PIXEL_TEXTURES.tiles.grassA, 32, 32, (graphics) =>
    drawGrassTile(graphics, 0),
  );
  makeTexture(scene, PIXEL_TEXTURES.tiles.grassB, 32, 32, (graphics) =>
    drawGrassTile(graphics, 1),
  );
  makeTexture(scene, PIXEL_TEXTURES.tiles.grassC, 32, 32, (graphics) =>
    drawGrassTile(graphics, 2),
  );
  makeTexture(scene, PIXEL_TEXTURES.tiles.path, 32, 32, drawPathTile);
  makeTexture(scene, PIXEL_TEXTURES.tiles.water, 32, 32, drawWaterTile);
  makeTexture(scene, PIXEL_TEXTURES.tiles.shoreline, 32, 32, drawShorelineTile);

  makeTexture(scene, PIXEL_TEXTURES.trees.broadleaf, 80, 96, (graphics) =>
    drawTree(graphics, "broadleaf"),
  );
  makeTexture(scene, PIXEL_TEXTURES.trees.flowering, 80, 96, (graphics) =>
    drawTree(graphics, "flowering"),
  );
  makeTexture(scene, PIXEL_TEXTURES.trees.conifer, 64, 96, (graphics) =>
    drawTree(graphics, "conifer"),
  );

  makeTexture(scene, PIXEL_TEXTURES.props.rockSmall, 32, 24, (graphics) =>
    drawRock(graphics, false),
  );
  makeTexture(scene, PIXEL_TEXTURES.props.rockLarge, 48, 32, (graphics) =>
    drawRock(graphics, true),
  );
  makeTexture(scene, PIXEL_TEXTURES.props.flowersMagenta, 24, 24, (graphics) =>
    drawFlowers(graphics, PALETTE.magentaLight),
  );
  makeTexture(scene, PIXEL_TEXTURES.props.flowersSaffron, 24, 24, (graphics) =>
    drawFlowers(graphics, PALETTE.saffronLight),
  );
  makeTexture(scene, PIXEL_TEXTURES.props.fenceHorizontal, 64, 32, (graphics) =>
    drawFence(graphics, false),
  );
  makeTexture(scene, PIXEL_TEXTURES.props.fenceVertical, 32, 64, (graphics) =>
    drawFence(graphics, true),
  );

  makeTexture(scene, PIXEL_TEXTURES.buildings.shop, 160, 144, drawShop);
  makeTexture(scene, PIXEL_TEXTURES.buildings.civic, 176, 160, drawCivic);
  makeTexture(scene, PIXEL_TEXTURES.buildings.home, 144, 136, drawHome);
  makeTexture(scene, PIXEL_TEXTURES.buildings.greenHome, 144, 136, (graphics) =>
    drawHome(graphics, PALETTE.threadGreen, PALETTE.threadGreenLight),
  );
  makeTexture(scene, PIXEL_TEXTURES.buildings.mintHome, 144, 136, (graphics) =>
    drawHome(graphics, PALETTE.threadMint, PALETTE.threadMintLight),
  );
  makeTexture(
    scene,
    PIXEL_TEXTURES.buildings.networkHub,
    168,
    152,
    drawNetworkHub,
  );
  makeTexture(scene, PIXEL_TEXTURES.buildings.cave, 224, 168, drawCave);
  makeTexture(scene, PIXEL_TEXTURES.buildings.archive, 176, 152, drawArchive);
  makeTexture(scene, PIXEL_TEXTURES.characters.elder, 48, 72, drawElder);
  makeTexture(
    scene,
    cheerTexture(PIXEL_TEXTURES.characters.elder),
    48,
    72,
    (g) => drawElder(g, "cheer"),
  );
  const wave = PIXEL_TEXTURES.characters.elderWave;
  makeTexture(scene, wave[0], 48, 72, (g) => drawElder(g, "wave-out"));
  makeTexture(scene, wave[1], 48, 72, (g) => drawElder(g, "wave-in"));

  const archivistPalette: CharacterPalette = {
    shirt: PALETTE.water,
    shirtLight: PALETTE.waterLight,
    trousers: PALETTE.night,
    skin: 0xb9785e,
    skinShade: 0x8e533f,
    hair: PALETTE.night,
    hairStyle: "bob",
    accessory: "glasses",
  };
  makeTexture(scene, PIXEL_TEXTURES.characters.archivist, 40, 56, (graphics) =>
    drawCharacter(graphics, archivistPalette, "idle", false),
  );
  makeTexture(
    scene,
    cheerTexture(PIXEL_TEXTURES.characters.archivist),
    40,
    56,
    (g) => drawCharacter(g, archivistPalette, "cheer", false),
  );

  const playerPalette: CharacterPalette = {
    shirt: PALETTE.nightLight,
    shirtLight: PALETTE.slate,
    trousers: PALETTE.night,
    skin: 0xd99b78,
    skinShade: 0xaa694f,
    hair: PALETTE.night,
    hairStyle: "side",
    accessory: "none",
  };
  const frames = ["idle", "walkA", "walkB"] as const;
  makeTexture(
    scene,
    cheerTexture(PIXEL_TEXTURES.characters.player.idle),
    40,
    56,
    (g) => drawCharacter(g, playerPalette, "cheer", true),
  );
  frames.forEach((frame) => {
    makeTexture(
      scene,
      PIXEL_TEXTURES.characters.player[frame],
      40,
      56,
      (graphics) => drawCharacter(graphics, playerPalette, frame, true),
    );
  });
  PIXEL_TEXTURES.characters.villagers.forEach((keys, index) => {
    makeTexture(scene, cheerTexture(keys.idle), 40, 56, (g) =>
      drawCharacter(g, CHARACTER_PALETTES[index], "cheer", false),
    );
    frames.forEach((frame) => {
      makeTexture(scene, keys[frame], 40, 56, (graphics) =>
        drawCharacter(graphics, CHARACTER_PALETTES[index], frame, false),
      );
    });
  });

  makeTexture(scene, PIXEL_TEXTURES.nodes.knot, 32, 32, drawKnot);
  makeTexture(scene, PIXEL_TEXTURES.nodes.crossing, 40, 40, drawCrossing);
  makeTexture(scene, PIXEL_TEXTURES.nodes.lock, 40, 40, drawLockNode);
  makeTexture(scene, PIXEL_TEXTURES.nodes.objective, 32, 32, drawObjectiveKnot);
  makeTexture(scene, PIXEL_TEXTURES.status.safe, 24, 24, drawSafeStatus);
  makeTexture(scene, PIXEL_TEXTURES.status.risk, 24, 24, drawRiskStatus);
  makeTexture(
    scene,
    PIXEL_TEXTURES.status.compromised,
    24,
    24,
    drawCompromisedStatus,
  );
}
