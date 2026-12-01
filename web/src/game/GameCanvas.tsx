import { useEffect, useRef } from "react";
import { createPixelTextures, PIXEL_TEXTURES } from "./pixelTextures";

const WORLD_SIZE = 1600;

const PATHS = [
  { x: 0, y: 748, width: 1600, height: 128 },
  { x: 736, y: 0, width: 128, height: 1600 },
  { x: 288, y: 482, width: 1040, height: 112 },
  { x: 256, y: 860, width: 112, height: 322 },
  { x: 1152, y: 540, width: 112, height: 438 },
] as const;

const BUILDINGS = [
  { texture: PIXEL_TEXTURES.buildings.shop, x: 270, y: 330, scale: 1.75 },
  { texture: PIXEL_TEXTURES.buildings.civic, x: 1180, y: 324, scale: 1.65 },
  {
    texture: PIXEL_TEXTURES.buildings.networkHub,
    x: 1175,
    y: 1110,
    scale: 1.7,
  },
  { texture: PIXEL_TEXTURES.buildings.home, x: 520, y: 1075, scale: 1.72 },
] as const;

const TREE_LAYOUT = [
  [112, 160, "broadleaf"],
  [250, 155, "flowering"],
  [418, 185, "conifer"],
  [565, 120, "broadleaf"],
  [1015, 145, "flowering"],
  [1160, 120, "conifer"],
  [1355, 158, "broadleaf"],
  [1490, 230, "flowering"],
  [110, 510, "conifer"],
  [1480, 520, "broadleaf"],
  [120, 970, "flowering"],
  [1400, 1090, "conifer"],
  [730, 1330, "broadleaf"],
  [905, 1360, "flowering"],
  [1230, 1380, "broadleaf"],
] as const;

const VILLAGERS = [
  { x: 565, y: 718, status: "risk", route: "x", distance: 34 },
  { x: 1000, y: 770, status: "safe", route: "y", distance: 30 },
  { x: 700, y: 1010, status: "safe", route: "x", distance: 28 },
  { x: 370, y: 690, status: "risk", route: "y", distance: 26 },
  { x: 1190, y: 875, status: "safe", route: "y", distance: 34 },
  { x: 850, y: 550, status: "safe", route: "x", distance: 38 },
  { x: 505, y: 1150, status: "safe", route: "x", distance: 30 },
  { x: 1300, y: 585, status: "compromised", route: "y", distance: 24 },
] as const;

export function GameCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hostRef.current) return;

    let disposed = false;
    let destroyGame: (() => void) | undefined;

    void import("phaser").then(({ default: Phaser }) => {
      if (disposed || !hostRef.current) return;

      class VillageScene extends Phaser.Scene {
        private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
        private keys?: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>;
        private moveTarget?: Phaser.Math.Vector2;
        private player?: Phaser.GameObjects.Container;
        private playerSprite?: Phaser.GameObjects.Image;
        private playerMarker?: Phaser.GameObjects.Rectangle;
        private villagers: Phaser.GameObjects.Container[] = [];
        private readonly reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        constructor() {
          super("pixel-village");
        }

        create() {
          createPixelTextures(this);
          this.cameras.main.setBackgroundColor(0x4b9b48);
          this.drawTerrain();
          this.drawPaths();
          this.drawThreadNetwork();
          this.drawVillage();
          this.drawScenery();
          this.createVillagers();
          this.createPlayer();

          this.cameras.main.setBounds(0, 0, WORLD_SIZE, WORLD_SIZE);
          this.cameras.main.roundPixels = true;
          this.cameras.main.startFollow(this.player!, true, 0.09, 0.09);
          this.updateCamera();

          if (this.input.keyboard) {
            this.cursors = this.input.keyboard.createCursorKeys();
            this.keys = this.input.keyboard.addKeys("W,A,S,D") as Record<
              "W" | "A" | "S" | "D",
              Phaser.Input.Keyboard.Key
            >;
          }

          this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
            this.moveTarget = new Phaser.Math.Vector2(
              pointer.worldX,
              pointer.worldY,
            );
          });
          this.scale.on("resize", this.updateCamera, this);
        }

        update(time: number, delta: number) {
          this.updatePlayer(time, delta);
          this.updateVillagers(time);
        }

        private updatePlayer(time: number, delta: number) {
          const player = this.player;
          const sprite = this.playerSprite;
          if (!player || !sprite) return;

          const direction = new Phaser.Math.Vector2(0, 0);
          if (this.cursors?.left.isDown || this.keys?.A.isDown)
            direction.x -= 1;
          if (this.cursors?.right.isDown || this.keys?.D.isDown)
            direction.x += 1;
          if (this.cursors?.up.isDown || this.keys?.W.isDown) direction.y -= 1;
          if (this.cursors?.down.isDown || this.keys?.S.isDown)
            direction.y += 1;

          if (direction.lengthSq() > 0) {
            this.moveTarget = undefined;
            direction.normalize();
          } else if (this.moveTarget) {
            direction.set(
              this.moveTarget.x - player.x,
              this.moveTarget.y - player.y,
            );
            if (direction.length() < 8) {
              this.moveTarget = undefined;
              direction.set(0, 0);
            } else {
              direction.normalize();
            }
          }

          const moving = direction.lengthSq() > 0;
          if (moving) {
            const speed = 196 * (delta / 1000);
            player.x = Phaser.Math.Clamp(
              player.x + direction.x * speed,
              56,
              WORLD_SIZE - 56,
            );
            player.y = Phaser.Math.Clamp(
              player.y + direction.y * speed,
              70,
              WORLD_SIZE - 56,
            );
            sprite.setFlipX(direction.x < 0);
            const frame = Math.floor(time / 145) % 2 === 0 ? "walkA" : "walkB";
            sprite.setTexture(PIXEL_TEXTURES.characters.player[frame]);
          } else {
            sprite.setTexture(PIXEL_TEXTURES.characters.player.idle);
          }

          player.setDepth(18 + player.y / 100);
          this.playerMarker?.setPosition(player.x, player.y + 40);
        }

        private updateVillagers(time: number) {
          this.villagers.forEach((villager, index) => {
            const baseX = Number(villager.getData("baseX"));
            const baseY = Number(villager.getData("baseY"));
            const distance = Number(villager.getData("distance"));
            const route = String(villager.getData("route"));
            const sprite = villager.getData(
              "sprite",
            ) as Phaser.GameObjects.Image;
            const phase = time * (0.00032 + index * 0.000012) + index * 0.7;
            const travel = this.reducedMotion ? 0 : Math.sin(phase) * distance;
            villager.x = route === "x" ? baseX + travel : baseX;
            villager.y = route === "y" ? baseY + travel : baseY;
            villager.setDepth(17 + villager.y / 100);
            if (!this.reducedMotion) {
              const direction = Math.cos(phase);
              sprite.setFlipX(route === "x" && direction < 0);
              const frame =
                Math.floor(time / 210 + index) % 2 === 0 ? "walkA" : "walkB";
              sprite.setTexture(
                PIXEL_TEXTURES.characters.villagers[index][frame],
              );
            }
          });
        }

        private updateCamera = () => {
          const width = this.scale.width;
          const height = this.scale.height;
          const portrait = height > width;
          const zoom = portrait
            ? Phaser.Math.Clamp(width / 700, 0.52, 0.72)
            : Phaser.Math.Clamp(
                Math.min(width / 1180, height / 760),
                0.72,
                1.16,
              );
          this.cameras.main.setZoom(zoom);
        };

        private drawTerrain() {
          this.add
            .tileSprite(
              WORLD_SIZE / 2,
              WORLD_SIZE / 2,
              WORLD_SIZE,
              WORLD_SIZE,
              PIXEL_TEXTURES.tiles.grassA,
            )
            .setDepth(0);
          for (let y = 32; y < WORLD_SIZE; y += 96) {
            for (let x = 32; x < WORLD_SIZE; x += 96) {
              const variant =
                (x / 96 + y / 96) % 2 === 0
                  ? PIXEL_TEXTURES.tiles.grassB
                  : PIXEL_TEXTURES.tiles.grassC;
              this.add.image(x, y, variant).setDepth(0.2).setAlpha(0.72);
            }
          }

          this.add
            .tileSprite(280, 1340, 560, 520, PIXEL_TEXTURES.tiles.water)
            .setDepth(1);
          this.add
            .tileSprite(280, 1088, 560, 32, PIXEL_TEXTURES.tiles.shoreline)
            .setDepth(2);

          const coast = this.add.graphics().setDepth(2.1);
          coast.fillStyle(0x7a4b2d, 1);
          for (let x = 0; x < 560; x += 64) {
            coast.fillRect(x, 1072 + ((x / 64) % 2) * 8, 64, 8);
          }
        }

        private drawPaths() {
          const edges = this.add.graphics().setDepth(2.3);
          PATHS.forEach(({ x, y, width, height }) => {
            edges.fillStyle(0x7a4b2d, 0.9);
            edges.fillRect(x - 6, y - 6, width + 12, height + 12);
            this.add
              .tileSprite(
                x + width / 2,
                y + height / 2,
                width,
                height,
                PIXEL_TEXTURES.tiles.path,
              )
              .setDepth(2.4);
          });

          edges.fillStyle(0x1b1f4b, 0.22);
          edges.fillRect(632, 632, 336, 336);
          this.add
            .tileSprite(800, 800, 320, 320, PIXEL_TEXTURES.tiles.path)
            .setDepth(2.5);
        }

        private drawThreadNetwork() {
          const shadow = this.add.graphics().setDepth(4);
          const lower = this.add.graphics().setDepth(4.2);
          const upper = this.add.graphics().setDepth(4.4);
          const routeA = [
            new Phaser.Math.Vector2(214, 575),
            new Phaser.Math.Vector2(470, 655),
            new Phaser.Math.Vector2(800, 800),
            new Phaser.Math.Vector2(1090, 700),
            new Phaser.Math.Vector2(1375, 920),
          ];
          const routeB = [
            new Phaser.Math.Vector2(300, 1035),
            new Phaser.Math.Vector2(545, 930),
            new Phaser.Math.Vector2(800, 800),
            new Phaser.Math.Vector2(1040, 545),
            new Phaser.Math.Vector2(1310, 470),
          ];
          const firstThread = [
            new Phaser.Math.Vector2(800, 800),
            new Phaser.Math.Vector2(720, 895),
            new Phaser.Math.Vector2(625, 985),
            new Phaser.Math.Vector2(555, 1080),
            new Phaser.Math.Vector2(520, 1170),
          ];

          const drawBraid = (
            graphics: Phaser.GameObjects.Graphics,
            points: Phaser.Math.Vector2[],
            order: readonly number[],
          ) => {
            const colors = [0xd6247a, 0x1fb5a8, 0xf4a81d];
            const spline = new Phaser.Curves.Spline(points);
            shadow.lineStyle(28, 0x1b1f4b, 0.5);
            spline.draw(shadow, 96);
            order.forEach((strand, index) => {
              const offset = (index - 1) * 9;
              const offsetPath = new Phaser.Curves.Spline(
                points.map(
                  (point) => new Phaser.Math.Vector2(point.x, point.y + offset),
                ),
              );
              graphics.lineStyle(7, colors[strand], 1);
              offsetPath.draw(graphics, 96);
              graphics.lineStyle(2, strand === 1 ? 0x73e0d5 : 0xf6f3ff, 0.42);
              offsetPath.draw(graphics, 96);
            });
          };

          drawBraid(lower, routeA, [0, 1, 2]);
          drawBraid(upper, routeB, [2, 0, 1]);

          const firstThreadSpline = new Phaser.Curves.Spline(firstThread);
          shadow.lineStyle(24, 0x1b1f4b, 0.62);
          firstThreadSpline.draw(shadow, 96);
          upper.lineStyle(12, 0x35bd63, 1);
          firstThreadSpline.draw(upper, 96);
          upper.lineStyle(3, 0xa9efa3, 0.92);
          firstThreadSpline.draw(upper, 96);
          firstThreadSpline.getSpacedPoints(13).forEach((point, index) => {
            if (index === 0 || index === 13) return;
            upper.fillStyle(index % 2 === 0 ? 0xf6f3ff : 0xa9efa3, 0.9);
            upper.fillRect(point.x - 2, point.y - 2, 5, 5);
          });

          const crossingMask = this.add.graphics().setDepth(4.3);
          crossingMask.fillStyle(0x1b1f4b, 1);
          crossingMask.fillRect(776, 776, 48, 48);
          this.add
            .image(800, 800, PIXEL_TEXTURES.nodes.crossing)
            .setDepth(4.8)
            .setScale(1.35);

          [routeA[1], routeA[3], routeB[1], routeB[3]].forEach(
            (point, index) => {
              const texture =
                index === 3
                  ? PIXEL_TEXTURES.nodes.lock
                  : PIXEL_TEXTURES.nodes.knot;
              this.add
                .image(point.x, point.y, texture)
                .setDepth(4.9)
                .setScale(1.35);
            },
          );
          [firstThread[0], firstThread[firstThread.length - 1]].forEach(
            (point, index) => {
              this.add
                .image(point.x, point.y, PIXEL_TEXTURES.nodes.objective)
                .setDepth(5.1)
                .setScale(index === 0 ? 1.55 : 1.75);
            },
          );
        }

        private drawVillage() {
          BUILDINGS.forEach(({ texture, x, y, scale }) => {
            const image = this.add.image(x, y, texture).setScale(scale);
            image.setDepth(9 + (y + image.displayHeight / 2) / 100);
          });

          const square = this.add.graphics().setDepth(6);
          square.fillStyle(0x1b1f4b, 0.22);
          square.fillRect(745, 682, 110, 84);
          this.add
            .image(800, 720, PIXEL_TEXTURES.nodes.knot)
            .setScale(1.7)
            .setDepth(7);

          this.add
            .tileSprite(
              426,
              1090,
              176,
              34,
              PIXEL_TEXTURES.props.fenceHorizontal,
            )
            .setDepth(10);
          const dock = this.add.graphics().setDepth(10);
          dock.fillStyle(0x1b1f4b, 0.5);
          dock.fillRect(338, 1056, 162, 18);
          dock.fillStyle(0xa76535, 1);
          for (let x = 346; x < 494; x += 24) dock.fillRect(x, 1050, 18, 120);
          dock.fillStyle(0xd18c4d, 1);
          dock.fillRect(342, 1050, 156, 8);
        }

        private drawScenery() {
          TREE_LAYOUT.forEach(([x, y, kind]) => {
            const texture = PIXEL_TEXTURES.trees[kind];
            const tree = this.add.image(x, y, texture).setScale(1.45);
            tree.setDepth(9 + (y + tree.displayHeight / 2) / 100);
          });

          const propLayout = [
            [620, 260, PIXEL_TEXTURES.props.rockLarge, 1.3],
            [970, 490, PIXEL_TEXTURES.props.rockSmall, 1.4],
            [1370, 770, PIXEL_TEXTURES.props.rockLarge, 1.25],
            [610, 1210, PIXEL_TEXTURES.props.rockSmall, 1.4],
            [560, 680, PIXEL_TEXTURES.props.flowersMagenta, 1.4],
            [1030, 880, PIXEL_TEXTURES.props.flowersSaffron, 1.4],
            [1340, 500, PIXEL_TEXTURES.props.flowersMagenta, 1.4],
            [690, 1130, PIXEL_TEXTURES.props.flowersSaffron, 1.4],
          ] as const;
          propLayout.forEach(([x, y, texture, scale]) => {
            this.add
              .image(x, y, texture)
              .setScale(scale)
              .setDepth(12 + y / 100);
          });

          [96, 160, 224, 1090, 1154, 1218, 1282, 1346].forEach((x, index) => {
            const y = index < 3 ? 640 : 630;
            this.add
              .image(x, y, PIXEL_TEXTURES.props.fenceHorizontal)
              .setDepth(13)
              .setScale(1.05);
          });
        }

        private createVillagers() {
          VILLAGERS.forEach((config, index) => {
            const sprite = this.add
              .image(0, 0, PIXEL_TEXTURES.characters.villagers[index].idle)
              .setScale(1.86);
            const statusTexture = PIXEL_TEXTURES.status[config.status];
            const status = this.add
              .image(30, -62, statusTexture)
              .setScale(1.05);
            const villager = this.add.container(config.x, config.y, [
              sprite,
              status,
            ]);
            villager.setData({
              baseX: config.x,
              baseY: config.y,
              distance: config.distance,
              route: config.route,
              sprite,
            });
            villager.setSize(76, 108).setInteractive();
            villager.on("pointerdown", () => {
              this.moveTarget = new Phaser.Math.Vector2(
                villager.x,
                villager.y + 60,
              );
            });
            this.villagers.push(villager);
          });
        }

        private createPlayer() {
          this.playerSprite = this.add
            .image(0, 0, PIXEL_TEXTURES.characters.player.idle)
            .setScale(2.02);
          this.player = this.add.container(800, 830, [this.playerSprite]);
          this.player.setSize(82, 112);
          this.playerMarker = this.add
            .rectangle(800, 870, 34, 34, 0x000000, 0)
            .setStrokeStyle(5, 0xfff3a6, 1)
            .setAngle(45)
            .setDepth(17);
        }
      }

      const game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: hostRef.current,
        backgroundColor: "#4b9b48",
        scene: VillageScene,
        pixelArt: true,
        scale: {
          mode: Phaser.Scale.RESIZE,
          width: "100%",
          height: "100%",
        },
        render: {
          antialias: false,
          roundPixels: true,
        },
      });

      destroyGame = () => game.destroy(true);
    });

    return () => {
      disposed = true;
      destroyGame?.();
    };
  }, []);

  return <div ref={hostRef} className="game-canvas" aria-hidden="true" />;
}
