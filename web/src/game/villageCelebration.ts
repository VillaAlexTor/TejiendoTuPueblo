import type Phaser from "phaser";
import { PLAYER_START } from "../engine/navigation";
import { cheerTexture, PIXEL_TEXTURES } from "./pixelTextures";

const ribbonColors = [
  0x36b765, 0x9af6bd, 0xffcd40, 0x6cd2f6, 0xe25cb4, 0xff9465, 0x88e7db,
  0xc3a2ff,
];
export type PlazaCue = "greeting" | "cheering" | "victory";
const greetingDuration = 3.75;
const places = [
  [-198, -56],
  [-113, -127],
  [-8, -155],
  [107, -125],
  [202, -61],
  [-205, 56],
  [203, 61],
  [-109, 112],
  [76, 72],
  [3, 146],
];

export class VillageCelebration {
  private readonly neighbors: {
    image: Phaser.GameObjects.Image;
    shadow: Phaser.GameObjects.Ellipse;
    idle: string;
    x: number;
    y: number;
    scale: number;
  }[];
  private readonly ribbons: Phaser.GameObjects.Graphics;
  private readonly player: Phaser.GameObjects.Image;
  private readonly playerShadow: Phaser.GameObjects.Ellipse;
  private readonly elder: Phaser.GameObjects.Image;
  private readonly camera: Phaser.Cameras.Scene2D.Camera;

  constructor(scene: Phaser.Scene, player: Phaser.GameObjects.Image) {
    this.player = player;
    this.camera = scene.cameras.main;
    const cast = PIXEL_TEXTURES.characters;
    const textures = [
      ...cast.villagers.map((c) => c.idle),
      cast.elder,
      cast.archivist,
    ];
    const { x, y } = PLAYER_START;
    const flags = scene.add.graphics().setDepth(14);
    flags.lineStyle(3, 0x464563, 1);
    const cordY = (u: number) => y - 249 + 38 * Math.sin(Math.PI * u);
    flags.beginPath().moveTo(x - 265, cordY(0));
    for (let i = 1; i <= 24; i++)
      flags.lineTo(x - 265 + (530 * i) / 24, cordY(i / 24));
    flags.strokePath();
    ribbonColors.forEach((color, i) => {
      const u = (i + 0.5) / 8,
        px = x - 265 + 530 * u,
        py = cordY(u);
      flags
        .fillStyle(color)
        .fillTriangle(px - 10, py - 1, px + 10, py + 1, px + 2, py + 17);
    });
    this.neighbors = textures.map((idle, i) => {
      const [dx, dy] = places[i];
      const px = x + dx,
        py = y + dy,
        scale = i === 8 ? 1.56 : 1.8,
        depth = 17 + py / 100;
      const shadow = scene.add
        .ellipse(px, py + (i === 8 ? 50 : 42), 47, 9, 0x25223c, 0.32)
        .setDepth(depth - 0.01)
        .setVisible(false);
      const image = scene.add
        .image(px, py, idle)
        .setScale(scale)
        .setDepth(depth)
        .setName("celebrant-" + (i + 1));
      return { image, shadow, idle, x: px, y: py, scale };
    });
    this.elder = this.neighbors[cast.villagers.length].image;
    this.playerShadow = scene.add
      .ellipse(x, y + 47, 55, 11, 0x25223c, 0.32)
      .setDepth(17 + y / 100)
      .setVisible(false);
    this.ribbons = scene.add.graphics().setDepth(53);
  }

  celebrate(seconds: number, still: boolean, villageZoom: number): PlazaCue {
    const crowdTime = seconds - greetingDuration;
    const camera = this.camera;
    const closeZoom = Math.min(3.1, camera.width / 237, camera.height / 227);
    const reveal = still
      ? Number(crowdTime >= 0)
      : Math.min(1, Math.max(0, crowdTime / 1.35));
    const wide = reveal * reveal * (3 - 2 * reveal);
    const { x, y } = PLAYER_START;
    camera.setZoom(closeZoom + (villageZoom - closeZoom) * wide);
    camera.centerOn(x + 58 * (1 - wide), y + 48 - 12 * wide);

    if (crowdTime < 0) {
      const wave = PIXEL_TEXTURES.characters.elderWave;
      const index =
        !still && seconds > 0.4 && seconds < 1.8
          ? Math.floor((seconds - 0.4) / 0.27) % 2
          : 0;
      const raised = still || seconds >= 0.27;
      this.elder.setTexture(
        raised ? wave[index] : PIXEL_TEXTURES.characters.elder,
      );
      return "greeting";
    }
    this.cheer(crowdTime, still);
    return crowdTime < 1.62 ? "cheering" : "victory";
  }

  private cheer(seconds: number, still: boolean) {
    this.neighbors.forEach(({ image, shadow, idle, x, y, scale }, i) => {
      const beat = still
        ? 0
        : Math.max(0, seconds - 0.12 - ((i * 7) % 11) * 0.067);
      const wave = (beat / (1.08 + (i % 3) * 0.1)) % 1;
      const leap = Math.max(0, Math.sin(Math.PI * Math.min(1, wave / 0.67)));
      const lift = (i === 8 ? 17 : 25 + (i % 3) * 3) * leap;
      image
        .setTexture(cheerTexture(idle))
        .setPosition(x, y - lift)
        .setAngle((i % 2 ? -1 : 1) * leap * 4)
        .setScale(scale * (1 - 0.025 * leap), scale * (1 + 0.04 * leap));
      shadow.setVisible(true).setScale(1 - 0.22 * leap);
    });
    const heroHop = still
      ? 0
      : Math.sin(
          Math.PI * Math.min(1, (Math.max(0, seconds - 0.5) % 1.36) / 0.8),
        );
    this.player
      .setTexture(cheerTexture(PIXEL_TEXTURES.characters.player.idle))
      .setY(-27 * heroHop)
      .setScale(2.02, 2.02 + 0.06 * heroHop);
    this.playerShadow.setVisible(true).setScale(1 - 0.22 * heroHop);
    this.ribbons.clear();
    if (still || seconds > 6) return;
    for (let i = 0; i < 40; i++) {
      const age = seconds - 0.4 - (i % 10) * 0.14 - Math.floor(i / 20) * 2.0;
      if (age < 0 || age > 1.5) continue;
      const side = i % 2 ? 1 : -1,
        { x, y } = PLAYER_START;
      const px =
        x +
        side * (180 - age * (39 + ((i * 13) % 75))) +
        Math.sin(age * 5 + i) * 8;
      const py = y - 43 - age * (158 + ((i * 17) % 106)) + 116 * age * age;
      this.ribbons.fillStyle(ribbonColors[i % 8], Math.min(1, (1.5 - age) * 3));
      this.ribbons.fillRect(
        Math.round(px),
        Math.round(py),
        2 + Math.abs(Math.cos(i + age * 6)) * 6,
        4,
      );
    }
  }

  rest() {
    this.ribbons.clear();
    this.playerShadow.setVisible(false);
    this.player
      .setTexture(PIXEL_TEXTURES.characters.player.idle)
      .setY(0)
      .setScale(2.02);
    this.neighbors.forEach(({ image, shadow, idle, x, y, scale }) => {
      image.setTexture(idle).setPosition(x, y).setScale(scale).setAngle(0);
      shadow.setVisible(false);
    });
  }
}
