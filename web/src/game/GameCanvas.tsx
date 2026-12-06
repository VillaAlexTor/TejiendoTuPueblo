import { useEffect, useRef } from "react";
import {
  BUILDING_SOLIDS,
  MISSION_DOORS,
  PLAYER_RADIUS,
  PLAYER_START,
  PLAZA_CENTER,
  VILLAGE_BUILDINGS,
  VILLAGE_WORLD,
  WATER_HAZARD,
  moveWithCollisions,
  touchesDoor,
  touchesWater,
  type BuildingKind,
  type Point,
} from "../engine/navigation";
import { canCollectPlazaCard } from "../engine/plazaCard";
import { canOpenHammerPuzzle } from "../engine/hammerPuzzle";
import { canTriggerBeastEncounter } from "../engine/beastEncounter";
import {
  BRIDGE_SAFE_SURFACE,
  BRIDGE_WORKSITE,
  MORDIBYTE_POSITION,
  canOpenVillageBridge,
} from "../engine/villageBridge";
import { createPixelTextures, PIXEL_TEXTURES } from "./pixelTextures";
import { VillageCelebration, type PlazaCue } from "./villageCelebration";

const PATHS = [
  { x: 0, y: 1236, width: 5200, height: 132 },
  { x: 1534, y: 0, width: 132, height: 2800 },
  { x: 220, y: 500, width: 2760, height: 116 },
  { x: 210, y: 2110, width: 2780, height: 116 },
  { x: 492, y: 500, width: 116, height: 1726 },
  { x: 2580, y: 500, width: 116, height: 1726 },
  { x: 850, y: 500, width: 112, height: 820 },
  { x: 2200, y: 500, width: 112, height: 820 },
  { x: 3160, y: 500, width: 1780, height: 112 },
  { x: 4824, y: 500, width: 116, height: 800 },
  { x: 4824, y: 1236, width: 116, height: 990 },
  { x: 2940, y: 2110, width: 2260, height: 116 },
  { x: 644, y: 4300, width: 112, height: 400 },
] as const;

const TREE_LAYOUT = [
  [100, 150, "broadleaf"],
  [220, 150, "flowering"],
  [520, 160, "conifer"],
  [720, 130, "broadleaf"],
  [1120, 150, "flowering"],
  [1340, 130, "conifer"],
  [1880, 140, "broadleaf"],
  [2080, 150, "flowering"],
  [2660, 140, "conifer"],
  [3000, 160, "broadleaf"],
  [3090, 420, "flowering"],
  [100, 690, "conifer"],
  [720, 760, "flowering"],
  [1180, 720, "broadleaf"],
  [2030, 720, "conifer"],
  [2390, 700, "flowering"],
  [3100, 1020, "broadleaf"],
  [120, 1440, "flowering"],
  [760, 1510, "conifer"],
  [1110, 1510, "broadleaf"],
  [2050, 1510, "flowering"],
  [2420, 1500, "conifer"],
  [3060, 1950, "broadleaf"],
  [1880, 2490, "conifer"],
  [2400, 2510, "flowering"],
  [3050, 2570, "broadleaf"],
  [3320, 170, "flowering"],
  [3490, 210, "conifer"],
  [4010, 190, "broadleaf"],
  [4320, 180, "flowering"],
  [4550, 210, "conifer"],
  [5080, 170, "broadleaf"],
  [3290, 780, "broadleaf"],
  [4070, 850, "conifer"],
  [4380, 820, "broadleaf"],
  [5150, 900, "conifer"],
  [3440, 1510, "flowering"],
  [4020, 1590, "broadleaf"],
  [3340, 2240, "conifer"],
  [3950, 2470, "flowering"],
] as const;

const VILLAGERS = [
  { x: 1360, y: 1180, status: "risk", route: "x", distance: 44 },
  { x: 1850, y: 1260, status: "safe", route: "y", distance: 42 },
  { x: 1450, y: 1530, status: "safe", route: "x", distance: 36 },
  { x: 910, y: 1210, status: "risk", route: "y", distance: 38 },
  { x: 2240, y: 1410, status: "safe", route: "y", distance: 46 },
  { x: 1650, y: 540, status: "safe", route: "x", distance: 48 },
  { x: 560, y: 1840, status: "safe", route: "x", distance: 42 },
  { x: 2640, y: 580, status: "compromised", route: "y", distance: 34 },
] as const;

const BUILDING_TEXTURES: Readonly<Record<BuildingKind, string>> = {
  shop: PIXEL_TEXTURES.buildings.shop,
  civic: PIXEL_TEXTURES.buildings.civic,
  home: PIXEL_TEXTURES.buildings.home,
  greenHome: PIXEL_TEXTURES.buildings.greenHome,
  mintHome: PIXEL_TEXTURES.buildings.mintHome,
  networkHub: PIXEL_TEXTURES.buildings.networkHub,
  cave: PIXEL_TEXTURES.buildings.cave,
  archive: PIXEL_TEXTURES.buildings.archive,
};

const THREAD_COLORS = [
  { base: 0x087f3b, light: 0x9affb5 },
  { base: 0x70e88c, light: 0xd5ffdf },
  { base: 0xf4a81d, light: 0xfff0a3 },
  { base: 0x3aa7f2, light: 0xd9f7ff },
  { base: 0xf02f92, light: 0xffc4e3 },
  { base: 0xff694f, light: 0xffd0c7 },
  { base: 0xf58220, light: 0xffe0a3 },
  { base: 0xa91538, light: 0xff9bb0 },
] as const;

type GameCanvasProps = {
  initialPosition?: Point;
  onSafePosition?: (where: Point) => void;
  availableMissionIds?: readonly string[];
  onMissionStart?: (missionId: string) => void;
  onPlazaCardCollect?: () => void;
  onHammerPuzzleOpen?: () => void;
  onVillageBridgeOpen?: () => void;
  onBeastEncounter?: () => void;
  onPlayerDrowned?: () => void;
  paused?: boolean;
  plazaCardAvailable?: boolean;
  hammerPuzzleAvailable?: boolean;
  villageBridgeAvailable?: boolean;
  villageBridgeBuilt?: boolean;
  beastEncounterComplete?: boolean;
  beastEncounterPreview?: boolean;
  plazaGathered?: boolean;
  onPlazaCue?: (cue: PlazaCue | undefined) => void;
  celebrating?: boolean;
};

export function GameCanvas({
  initialPosition = PLAYER_START,
  onSafePosition,
  availableMissionIds = ["first-thread"],
  onMissionStart,
  onPlazaCardCollect,
  onHammerPuzzleOpen,
  onVillageBridgeOpen,
  onBeastEncounter,
  onPlayerDrowned,
  paused = false,
  plazaCardAvailable = false,
  hammerPuzzleAvailable = false,
  villageBridgeAvailable = false,
  villageBridgeBuilt = false,
  beastEncounterComplete = false,
  beastEncounterPreview = false,
  plazaGathered = false,
  onPlazaCue,
  celebrating = false,
}: GameCanvasProps) {
  const spawn = useRef(initialPosition);
  const hostRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  const celebratingRef = useRef(celebrating);
  useEffect(() => {
    celebratingRef.current = celebrating;
  }, [celebrating]);
  const availableMissionIdsRef = useRef(availableMissionIds);
  const onPlayerDrownedRef = useRef(onPlayerDrowned);
  const onPlazaCardCollectRef = useRef(onPlazaCardCollect);
  const onHammerPuzzleOpenRef = useRef(onHammerPuzzleOpen);
  const onVillageBridgeOpenRef = useRef(onVillageBridgeOpen);
  const onBeastEncounterRef = useRef(onBeastEncounter);
  const plazaCardAvailableRef = useRef(plazaCardAvailable);
  const hammerPuzzleAvailableRef = useRef(hammerPuzzleAvailable);
  const villageBridgeAvailableRef = useRef(villageBridgeAvailable);
  const villageBridgeBuiltRef = useRef(villageBridgeBuilt);
  const beastEncounterCompleteRef = useRef(beastEncounterComplete);
  const beastEncounterPreviewRef = useRef(beastEncounterPreview);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    availableMissionIdsRef.current = availableMissionIds;
  }, [availableMissionIds]);

  useEffect(() => {
    onPlayerDrownedRef.current = onPlayerDrowned;
  }, [onPlayerDrowned]);

  useEffect(() => {
    onPlazaCardCollectRef.current = onPlazaCardCollect;
  }, [onPlazaCardCollect]);

  useEffect(() => {
    onHammerPuzzleOpenRef.current = onHammerPuzzleOpen;
  }, [onHammerPuzzleOpen]);

  useEffect(() => {
    onVillageBridgeOpenRef.current = onVillageBridgeOpen;
  }, [onVillageBridgeOpen]);

  useEffect(() => {
    onBeastEncounterRef.current = onBeastEncounter;
  }, [onBeastEncounter]);

  useEffect(() => {
    plazaCardAvailableRef.current = plazaCardAvailable;
  }, [plazaCardAvailable]);

  useEffect(() => {
    hammerPuzzleAvailableRef.current = hammerPuzzleAvailable;
  }, [hammerPuzzleAvailable]);

  useEffect(() => {
    villageBridgeAvailableRef.current = villageBridgeAvailable;
  }, [villageBridgeAvailable]);

  useEffect(() => {
    villageBridgeBuiltRef.current = villageBridgeBuilt;
  }, [villageBridgeBuilt]);

  useEffect(() => {
    beastEncounterCompleteRef.current = beastEncounterComplete;
  }, [beastEncounterComplete]);

  useEffect(() => {
    beastEncounterPreviewRef.current = beastEncounterPreview;
  }, [beastEncounterPreview]);

  useEffect(() => {
    if (!hostRef.current) return;

    let disposed = false;
    let destroyGame: (() => void) | undefined;

    void import("phaser").then(({ default: Phaser }) => {
      if (disposed || !hostRef.current) return;
      const host = hostRef.current;

      class VillageScene extends Phaser.Scene {
        private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
        private keys?: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>;
        private moveTarget?: Phaser.Math.Vector2;
        private player?: Phaser.GameObjects.Container;
        private playerSprite?: Phaser.GameObjects.Image;
        private playerMarker?: Phaser.GameObjects.Rectangle;
        private reunion?: VillageCelebration;
        private celebrationStartedAt?: number;
        private partyCue?: PlazaCue;
        private villageZoom = 1;
        private plazaCard?: Phaser.GameObjects.Container;
        private hammerPuzzleBeacon?: Phaser.GameObjects.Container;
        private bridgeWorksite?: Phaser.GameObjects.Container;
        private villageBridge?: Phaser.GameObjects.Container;
        private mordibyte?: Phaser.GameObjects.Container;
        private villagers: Phaser.GameObjects.Container[] = [];
        private missionDoorLatched = false;
        private hammerPuzzleLatched = false;
        private villageBridgeLatched = false;
        private beastEncounterStarted = false;
        private keyboardCapturePaused = false;
        private drowning = false;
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
          this.createPlazaCard();
          this.createHammerPuzzleBeacon();
          this.createVillageBridge();
          this.createBridgeWorksite();
          this.createMordibyte();
          if (!plazaGathered) this.createVillagers();
          this.createPlayer();
          if (plazaGathered && this.player && this.playerSprite) {
            this.reunion = new VillageCelebration(this, this.playerSprite);
            this.player.setDepth(18 + this.player.y / 100);
          }

          this.cameras.main.setBounds(
            0,
            0,
            VILLAGE_WORLD.width,
            VILLAGE_WORLD.height,
          );
          this.cameras.main.roundPixels = true;
          this.cameras.main.startFollow(this.player!, true, 0.09, 0.09);
          this.updateCamera();

          if (this.input.keyboard) {
            this.cursors = this.input.keyboard.createCursorKeys();
            this.keys = this.input.keyboard.addKeys("W,A,S,D", false) as Record<
              "W" | "A" | "S" | "D",
              Phaser.Input.Keyboard.Key
            >;
          }

          this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
            if (pausedRef.current) return;
            this.moveTarget = new Phaser.Math.Vector2(
              pointer.worldX,
              pointer.worldY,
            );
          });
          this.scale.on("resize", this.updateCamera, this);
        }

        update(time: number, delta: number) {
          const keyboard = this.input.keyboard;
          if (keyboard && pausedRef.current !== this.keyboardCapturePaused) {
            if (pausedRef.current) keyboard.disableGlobalCapture();
            else keyboard.enableGlobalCapture();
            this.keyboardCapturePaused = pausedRef.current;
          }
          if (
            beastEncounterPreviewRef.current &&
            beastEncounterCompleteRef.current &&
            !this.beastEncounterStarted
          ) {
            this.startBeastEncounter(false);
          }
          if (this.reunion && celebratingRef.current) {
            this.celebrationStartedAt ??= time;
            if (!this.partyCue) {
              this.player
                ?.setPosition(PLAYER_START.x, PLAYER_START.y)
                .setDepth(18 + PLAYER_START.y / 100);
              this.playerSprite
                ?.setTexture(PIXEL_TEXTURES.characters.player.idle)
                .setFlipX(false);
              this.cameras.main.stopFollow();
              this.moveTarget = undefined;
            }
            const cue = this.reunion.celebrate(
              (time - this.celebrationStartedAt) / 1000,
              this.reducedMotion,
              this.villageZoom,
            );
            if (this.partyCue !== cue) {
              this.partyCue = cue;
              this.game.events.once(Phaser.Core.Events.POST_RENDER, () => {
                if (!disposed && celebratingRef.current) onPlazaCue?.(cue);
              });
            }
            this.playerMarker?.setVisible(false);
            return;
          }
          if (this.partyCue) {
            this.reunion?.rest();
            this.cameras.main
              .setZoom(this.villageZoom)
              .startFollow(this.player!, true, 0.09, 0.09);
            this.partyCue = undefined;
            this.celebrationStartedAt = undefined;
            onPlazaCue?.(undefined);
            this.playerMarker?.setVisible(true);
          }
          if (pausedRef.current) return;
          this.plazaCard?.setVisible(plazaCardAvailableRef.current);
          this.hammerPuzzleBeacon?.setVisible(hammerPuzzleAvailableRef.current);
          this.bridgeWorksite?.setVisible(villageBridgeAvailableRef.current);
          this.villageBridge?.setVisible(villageBridgeBuiltRef.current);
          this.mordibyte?.setVisible(
            !beastEncounterCompleteRef.current &&
              (villageBridgeAvailableRef.current ||
                villageBridgeBuiltRef.current),
          );
          this.updatePlayer(time, delta);
          this.updateVillagers(time);
        }

        private updatePlayer(time: number, delta: number) {
          const player = this.player;
          const sprite = this.playerSprite;
          if (!player || !sprite) return;
          if (this.drowning) return;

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
            const nextPosition = moveWithCollisions(
              { x: player.x, y: player.y },
              { x: direction.x * speed, y: direction.y * speed },
              PLAYER_RADIUS,
              VILLAGE_WORLD,
              BUILDING_SOLIDS,
            );
            player.setPosition(nextPosition.x, nextPosition.y);
            if (
              touchesWater(
                nextPosition,
                PLAYER_RADIUS,
                villageBridgeBuiltRef.current,
              )
            ) {
              this.startDrowning();
              return;
            }
            onSafePosition?.(nextPosition);
            sprite.setFlipX(direction.x < 0);
            const frame = Math.floor(time / 145) % 2 === 0 ? "walkA" : "walkB";
            sprite.setTexture(PIXEL_TEXTURES.characters.player[frame]);
          } else {
            sprite.setTexture(PIXEL_TEXTURES.characters.player.idle);
          }

          player.setDepth(18 + player.y / 100);
          this.playerMarker?.setPosition(player.x, player.y + 40);

          if (
            canCollectPlazaCard(
              { x: player.x, y: player.y },
              PLAYER_RADIUS,
              plazaCardAvailableRef.current,
              false,
            )
          ) {
            plazaCardAvailableRef.current = false;
            this.plazaCard?.setVisible(false);
            this.moveTarget = undefined;
            onPlazaCardCollectRef.current?.();
            return;
          }

          const touchingHammerPuzzle = canOpenHammerPuzzle(
            { x: player.x, y: player.y },
            PLAYER_RADIUS,
            hammerPuzzleAvailableRef.current,
          );
          if (touchingHammerPuzzle) {
            if (!this.hammerPuzzleLatched) {
              this.hammerPuzzleLatched = true;
              this.moveTarget = undefined;
              onHammerPuzzleOpenRef.current?.();
              return;
            }
          } else {
            this.hammerPuzzleLatched = false;
          }

          const touchingBridgeWorksite = canOpenVillageBridge(
            { x: player.x, y: player.y },
            PLAYER_RADIUS,
            villageBridgeAvailableRef.current,
          );
          if (touchingBridgeWorksite) {
            if (!this.villageBridgeLatched) {
              this.villageBridgeLatched = true;
              this.moveTarget = undefined;
              onVillageBridgeOpenRef.current?.();
              return;
            }
          } else {
            this.villageBridgeLatched = false;
          }

          if (
            canTriggerBeastEncounter(
              { x: player.x, y: player.y },
              PLAYER_RADIUS,
              villageBridgeBuiltRef.current,
              beastEncounterCompleteRef.current || this.beastEncounterStarted,
            )
          ) {
            this.startBeastEncounter(true);
            return;
          }

          const touchingDoor = MISSION_DOORS.find(
            (door) =>
              availableMissionIdsRef.current.includes(door.missionId) &&
              touchesDoor({ x: player.x, y: player.y }, PLAYER_RADIUS, door),
          );
          if (touchingDoor) {
            if (!this.missionDoorLatched) {
              this.missionDoorLatched = true;
              this.moveTarget = undefined;
              onMissionStart?.(touchingDoor.missionId);
            }
          } else {
            this.missionDoorLatched = false;
          }
        }

        private startDrowning() {
          const player = this.player;
          const sprite = this.playerSprite;
          if (!player || !sprite || this.drowning) return;

          this.drowning = true;
          this.moveTarget = undefined;
          this.missionDoorLatched = false;
          this.playerMarker?.setVisible(false);
          sprite.setTexture(PIXEL_TEXTURES.characters.player.idle);
          onPlayerDrownedRef.current?.();

          const ripple = this.add
            .ellipse(player.x, player.y + 30, 62, 24, 0x83d5ee, 0.16)
            .setStrokeStyle(4, 0x83d5ee, 0.95)
            .setDepth(18 + player.y / 100);
          const duration = this.reducedMotion ? 120 : 520;

          if (this.reducedMotion) {
            sprite.setAlpha(0.25);
            this.time.delayedCall(duration, () => this.finishDrowning(ripple));
          } else {
            this.tweens.add({
              targets: sprite,
              y: 15,
              alpha: 0,
              scaleX: 0.72,
              scaleY: 0.72,
              duration,
              ease: "Quad.easeIn",
              onComplete: () => this.finishDrowning(ripple),
            });
            this.tweens.add({
              targets: ripple,
              scaleX: 1.7,
              scaleY: 1.7,
              alpha: 0,
              duration,
              ease: "Quad.easeOut",
            });
          }
        }

        private startBeastEncounter(notify: boolean) {
          const player = this.player;
          const sprite = this.playerSprite;
          if (!player || !sprite || this.beastEncounterStarted) return;

          this.beastEncounterStarted = true;
          this.moveTarget = undefined;
          this.missionDoorLatched = true;
          this.villageBridgeLatched = true;
          this.playerMarker?.setVisible(false);
          sprite.setTexture(PIXEL_TEXTURES.characters.player.idle);

          if (this.reducedMotion) {
            sprite.setAngle(86).setPosition(12, 22).setAlpha(0.92);
            this.cameras.main.fadeOut(420, 2, 3, 12);
          } else {
            this.cameras.main.shake(2350, 0.012, true);
            this.tweens.add({
              targets: sprite,
              angle: 88,
              x: 16,
              y: 24,
              alpha: 0.82,
              duration: 780,
              delay: 520,
              ease: "Cubic.easeIn",
            });
            this.tweens.add({
              targets: player,
              y: player.y + 12,
              duration: 780,
              delay: 520,
              ease: "Cubic.easeIn",
            });
          }

          if (notify) onBeastEncounterRef.current?.();
        }

        private finishDrowning(ripple: Phaser.GameObjects.Ellipse) {
          const player = this.player;
          const sprite = this.playerSprite;
          if (!player || !sprite || !this.drowning) return;

          this.tweens.killTweensOf(sprite);
          this.tweens.killTweensOf(ripple);
          ripple.destroy();
          player.setPosition(PLAYER_START.x, PLAYER_START.y);
          onSafePosition?.(PLAYER_START);
          player.setDepth(18 + PLAYER_START.y / 100);
          sprite
            .setPosition(0, 0)
            .setScale(2.02)
            .setAlpha(1)
            .setFlipX(false)
            .setTexture(PIXEL_TEXTURES.characters.player.idle);
          this.playerMarker
            ?.setPosition(PLAYER_START.x, PLAYER_START.y + 40)
            .setVisible(true);
          this.drowning = false;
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

        private createPlazaCard() {
          const shadow = this.add
            .ellipse(0, 16, 76, 26, 0x101739, 0.34)
            .setStrokeStyle(3, 0x1b1f4b, 0.62);
          const northRay = this.add.rectangle(0, -50, 8, 18, 0xf6f3ff, 0.96);
          const southRay = this.add.rectangle(0, 48, 8, 18, 0x66c9f2, 0.96);
          const westRay = this.add.rectangle(-52, -1, 18, 8, 0x66c9f2, 0.96);
          const eastRay = this.add.rectangle(52, -1, 18, 8, 0xf6f3ff, 0.96);
          const cardBody = this.add
            .rectangle(0, -10, 74, 46, 0x1b1f4b, 1)
            .setStrokeStyle(5, 0x66c9f2, 1)
            .setAngle(-7);
          const cardFace = this.add
            .rectangle(0, -10, 62, 34, 0x273166, 1)
            .setAngle(-7);
          const chip = this.add
            .rectangle(-19, -12, 15, 12, 0xf4a81d, 1)
            .setStrokeStyle(2, 0xffd36a, 1)
            .setAngle(-7);
          const accountLine = this.add
            .rectangle(10, -2, 27, 4, 0xf6f3ff, 0.9)
            .setAngle(-7);
          const detailLine = this.add
            .rectangle(16, 8, 16, 3, 0x8ff5e9, 0.9)
            .setAngle(-7);

          this.plazaCard = this.add
            .container(PLAZA_CENTER.x, PLAZA_CENTER.y, [
              shadow,
              northRay,
              southRay,
              westRay,
              eastRay,
              cardBody,
              cardFace,
              chip,
              accountLine,
              detailLine,
            ])
            .setDepth(17.2)
            .setVisible(plazaCardAvailableRef.current);

          if (!this.reducedMotion) {
            this.tweens.add({
              targets: [cardBody, cardFace, chip, accountLine, detailLine],
              y: "-=8",
              duration: 880,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
            });
            this.tweens.add({
              targets: [northRay, southRay, westRay, eastRay],
              alpha: 0.34,
              duration: 620,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
            });
          }
        }

        private createHammerPuzzleBeacon() {
          const shadow = this.add
            .ellipse(0, 20, 94, 30, 0x101739, 0.4)
            .setStrokeStyle(3, 0x1b1f4b, 0.7);
          const outer = this.add
            .rectangle(0, -8, 58, 58, 0x1b1f4b, 1)
            .setStrokeStyle(6, 0xf4a81d, 1)
            .setAngle(45);
          const inner = this.add
            .rectangle(0, -8, 34, 34, 0x2b356b, 1)
            .setStrokeStyle(4, 0x1fb5a8, 1)
            .setAngle(45);
          const head = this.add
            .rectangle(0, -17, 28, 12, 0xd6247a, 1)
            .setStrokeStyle(2, 0xf6f3ff, 1);
          const handle = this.add
            .rectangle(0, 2, 8, 26, 0xf4a81d, 1)
            .setStrokeStyle(2, 0xf6f3ff, 1);
          const rays = [
            this.add.rectangle(0, -57, 6, 18, 0xf6f3ff, 0.95),
            this.add.rectangle(0, 42, 6, 18, 0x8ad3f5, 0.95),
            this.add.rectangle(-54, -8, 18, 6, 0x1fb5a8, 0.95),
            this.add.rectangle(54, -8, 18, 6, 0xf4a81d, 0.95),
          ];

          this.hammerPuzzleBeacon = this.add
            .container(PLAZA_CENTER.x, PLAZA_CENTER.y, [
              shadow,
              ...rays,
              outer,
              inner,
              head,
              handle,
            ])
            .setDepth(17.4)
            .setVisible(hammerPuzzleAvailableRef.current);

          if (!this.reducedMotion) {
            this.tweens.add({
              targets: [outer, inner, head, handle],
              y: "-=9",
              duration: 900,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
            });
            this.tweens.add({
              targets: rays,
              alpha: 0.25,
              duration: 560,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
            });
          }
        }

        private createBridgeWorksite() {
          const shadow = this.add
            .ellipse(0, 22, 104, 32, 0x101739, 0.42)
            .setStrokeStyle(3, 0x1b1f4b, 0.7);
          const base = this.add
            .rectangle(0, -6, 62, 62, 0x1b1f4b, 1)
            .setStrokeStyle(6, 0x1fb5a8, 1)
            .setAngle(45);
          const head = this.add
            .rectangle(0, -20, 34, 13, 0xf4a81d, 1)
            .setStrokeStyle(3, 0xf6f3ff, 1);
          const handle = this.add
            .rectangle(0, 3, 9, 34, 0xc98b4e, 1)
            .setStrokeStyle(3, 0xf6f3ff, 1);
          const postLeft = this.add
            .rectangle(-32, 18, 9, 30, 0xf0bf78, 1)
            .setStrokeStyle(3, 0x1b1f4b, 1);
          const postRight = this.add
            .rectangle(32, 18, 9, 30, 0xf0bf78, 1)
            .setStrokeStyle(3, 0x1b1f4b, 1);
          const rays = [
            this.add.rectangle(0, -60, 6, 18, 0xfff3a6, 0.96),
            this.add.rectangle(-58, -6, 18, 6, 0x1fb5a8, 0.96),
            this.add.rectangle(58, -6, 18, 6, 0xf4a81d, 0.96),
          ];
          this.bridgeWorksite = this.add
            .container(BRIDGE_WORKSITE.x, BRIDGE_WORKSITE.y, [
              shadow,
              ...rays,
              base,
              postLeft,
              postRight,
              head,
              handle,
            ])
            .setDepth(17.5)
            .setVisible(villageBridgeAvailableRef.current);
          if (!this.reducedMotion) {
            this.tweens.add({
              targets: [base, head, handle, postLeft, postRight],
              y: "-=8",
              duration: 900,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
            });
            this.tweens.add({
              targets: rays,
              alpha: 0.28,
              duration: 620,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
            });
          }
        }

        private createVillageBridge() {
          const parts: Phaser.GameObjects.GameObject[] = [];
          const halfLength = BRIDGE_SAFE_SURFACE.height / 2;
          const railTop = -halfLength + 10;
          const railBottom = halfLength - 10;
          const shadow = this.add
            .rectangle(0, 0, 214, BRIDGE_SAFE_SURFACE.height, 0x101739, 0.36)
            .setStrokeStyle(4, 0x1b1f4b, 0.52);
          parts.push(shadow);
          const railGraphics = this.add.graphics();
          railGraphics.lineStyle(8, 0x1b1f4b, 1);
          railGraphics.lineBetween(-82, railTop, -82, railBottom);
          railGraphics.lineBetween(82, railTop, 82, railBottom);
          [
            0x35bd63, 0xb8ffb1, 0xf4a81d, 0x66c9f2, 0xd6247a, 0xff786d,
            0x1fb5a8, 0xa98cff,
          ].forEach((color, index) => {
            const x = -70 + index * 20;
            if (index === 0) {
              railGraphics.lineStyle(5, color, 1);
              railGraphics.lineBetween(x, railTop, x, railBottom);
            } else if (index === 1) {
              railGraphics.lineStyle(2, color, 1);
              railGraphics.lineBetween(x - 3, railTop, x - 3, railBottom);
              railGraphics.lineBetween(x + 3, railTop, x + 3, railBottom);
            } else if (index === 2 || index === 7) {
              for (
                let y = railTop;
                y < railBottom;
                y += index === 2 ? 26 : 34
              ) {
                railGraphics.lineStyle(index === 2 ? 5 : 7, color, 1);
                railGraphics.lineBetween(x, y, x, y + (index === 2 ? 14 : 18));
              }
            } else if (index === 3) {
              railGraphics.lineStyle(5, color, 1);
              railGraphics.lineBetween(x, railTop, x, railBottom);
              railGraphics.lineStyle(2, 0xf6f3ff, 0.9);
              railGraphics.lineBetween(x + 4, railTop, x + 4, railBottom);
            } else if (index === 4) {
              railGraphics.lineStyle(7, color, 1);
              railGraphics.lineBetween(x, railTop, x, railBottom);
              railGraphics.lineStyle(2, 0xf05a9d, 1);
              railGraphics.lineBetween(x, railTop, x, railBottom);
            } else if (index === 5) {
              for (let y = railTop + 4; y <= railBottom - 4; y += 24) {
                railGraphics.fillStyle(color, 1);
                railGraphics.fillRect(x - 3, y - 3, 7, 7);
              }
            } else {
              railGraphics.lineStyle(8, color, 1);
              railGraphics.lineBetween(x, railTop, x, railBottom);
              for (let y = railTop + 20; y < railBottom - 10; y += 42) {
                railGraphics.fillStyle(0xf6f3ff, 0.95);
                railGraphics.fillRect(x - 4, y, 8, 5);
              }
            }
          });
          parts.push(railGraphics);
          const renderedPlankCount = Math.floor(
            (BRIDGE_SAFE_SURFACE.height - 84) / 84,
          );
          for (let index = 0; index <= renderedPlankCount; index += 1) {
            const plankY = -halfLength + 42 + index * 84;
            const plank = this.add
              .rectangle(0, plankY, 168, 58, 0xc98b4e, 1)
              .setStrokeStyle(5, 0x1b1f4b, 1);
            const highlight = this.add.rectangle(
              -28,
              plankY - 18,
              76,
              6,
              0xf0bf78,
              0.9,
            );
            parts.push(plank, highlight);
          }
          [-88, 88].forEach((x) => {
            [railTop + 4, railBottom - 4].forEach((y) => {
              parts.push(
                this.add
                  .rectangle(x, y, 16, 54, 0xf4a81d, 1)
                  .setStrokeStyle(4, 0x1b1f4b, 1),
              );
            });
          });
          this.villageBridge = this.add
            .container(BRIDGE_SAFE_SURFACE.x, BRIDGE_SAFE_SURFACE.y, parts)
            .setDepth(7.8)
            .setVisible(villageBridgeBuiltRef.current);
        }

        private createMordibyte() {
          const shadow = this.add.ellipse(0, 54, 150, 48, 0x101739, 0.48);
          const body = this.add
            .rectangle(0, 8, 104, 104, 0x54205d, 1)
            .setStrokeStyle(7, 0x1b1f4b, 1);
          const lower = this.add.rectangle(0, 42, 82, 32, 0x30123c, 1);
          const hornLeft = this.add
            .rectangle(-43, -52, 24, 48, 0xc53343, 1)
            .setStrokeStyle(6, 0x1b1f4b, 1)
            .setAngle(-18);
          const hornRight = this.add
            .rectangle(43, -52, 24, 48, 0xc53343, 1)
            .setStrokeStyle(6, 0x1b1f4b, 1)
            .setAngle(18);
          const eyeLeft = this.add.rectangle(-25, -6, 18, 12, 0xfff3a6, 1);
          const eyeRight = this.add.rectangle(25, -6, 18, 12, 0xfff3a6, 1);
          const pupilLeft = this.add.rectangle(-21, -5, 5, 8, 0x1b1f4b, 1);
          const pupilRight = this.add.rectangle(21, -5, 5, 8, 0x1b1f4b, 1);
          const mouth = this.add.rectangle(0, 29, 40, 8, 0xf6f3ff, 1);
          const lock = this.add
            .rectangle(0, 58, 34, 28, 0x1fb5a8, 1)
            .setStrokeStyle(5, 0x1b1f4b, 1);
          const shackle = this.add
            .arc(0, 44, 15, 190, 350, false, 0x000000, 0)
            .setStrokeStyle(5, 0xf6f3ff, 1);
          this.mordibyte = this.add
            .container(MORDIBYTE_POSITION.x, MORDIBYTE_POSITION.y, [
              shadow,
              hornLeft,
              hornRight,
              body,
              lower,
              eyeLeft,
              eyeRight,
              pupilLeft,
              pupilRight,
              mouth,
              shackle,
              lock,
            ])
            .setDepth(18 + MORDIBYTE_POSITION.y / 100)
            .setVisible(
              !beastEncounterCompleteRef.current &&
                (villageBridgeAvailableRef.current ||
                  villageBridgeBuiltRef.current),
            );
          if (!this.reducedMotion) {
            this.tweens.add({
              targets: [
                body,
                lower,
                eyeLeft,
                eyeRight,
                pupilLeft,
                pupilRight,
                mouth,
                lock,
                shackle,
              ],
              y: "-=5",
              duration: 1100,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut",
            });
          }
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
          this.villageZoom = zoom;
          if (!this.partyCue) this.cameras.main.setZoom(zoom);
        };

        private drawTerrain() {
          this.add
            .tileSprite(
              VILLAGE_WORLD.width / 2,
              VILLAGE_WORLD.height / 2,
              VILLAGE_WORLD.width,
              VILLAGE_WORLD.height,
              PIXEL_TEXTURES.tiles.grassA,
            )
            .setDepth(0);
          for (let y = 32; y < VILLAGE_WORLD.height; y += 96) {
            for (let x = 32; x < VILLAGE_WORLD.width; x += 96) {
              const variant =
                (x / 96 + y / 96) % 2 === 0
                  ? PIXEL_TEXTURES.tiles.grassB
                  : PIXEL_TEXTURES.tiles.grassC;
              this.add.image(x, y, variant).setDepth(0.2).setAlpha(0.72);
            }
          }

          const waterTop = WATER_HAZARD.y - WATER_HAZARD.height / 2;
          const waterBottom = WATER_HAZARD.y + WATER_HAZARD.height / 2;
          const waterLeft = WATER_HAZARD.x - WATER_HAZARD.width / 2;
          const waterRight = WATER_HAZARD.x + WATER_HAZARD.width / 2;
          this.add
            .tileSprite(
              WATER_HAZARD.x,
              WATER_HAZARD.y,
              WATER_HAZARD.width,
              WATER_HAZARD.height,
              PIXEL_TEXTURES.tiles.water,
            )
            .setDepth(1);
          this.add
            .tileSprite(
              WATER_HAZARD.x,
              waterTop - 4,
              WATER_HAZARD.width,
              32,
              PIXEL_TEXTURES.tiles.shoreline,
            )
            .setDepth(2);
          this.add
            .tileSprite(
              WATER_HAZARD.x,
              waterBottom + 4,
              WATER_HAZARD.width,
              32,
              PIXEL_TEXTURES.tiles.shoreline,
            )
            .setFlipY(true)
            .setDepth(2);

          const coast = this.add.graphics().setDepth(2.1);
          coast.fillStyle(0x7a4b2d, 1);
          for (let x = waterLeft; x < waterRight; x += 64) {
            const offset = ((x - waterLeft) / 64) % 2;
            coast.fillRect(x, waterTop - 20 + offset * 8, 64, 8);
            coast.fillRect(x, waterBottom + 12 - offset * 8, 64, 8);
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
          edges.fillRect(1408, 1108, 384, 384);
          this.add
            .tileSprite(1600, 1300, 368, 368, PIXEL_TEXTURES.tiles.path)
            .setDepth(2.5);
        }

        private drawThreadNetwork() {
          const shadow = this.add.graphics().setDepth(4);
          const lower = this.add.graphics().setDepth(4.2);
          const upper = this.add.graphics().setDepth(4.4);
          const routeA = [
            new Phaser.Math.Vector2(260, 730),
            new Phaser.Math.Vector2(920, 940),
            new Phaser.Math.Vector2(1600, 1300),
            new Phaser.Math.Vector2(2240, 1050),
            new Phaser.Math.Vector2(2940, 1520),
          ];
          const routeB = [
            new Phaser.Math.Vector2(820, 2200),
            new Phaser.Math.Vector2(1180, 1760),
            new Phaser.Math.Vector2(1600, 1300),
            new Phaser.Math.Vector2(2050, 780),
            new Phaser.Math.Vector2(2800, 520),
          ];
          const firstThread = [
            new Phaser.Math.Vector2(1600, 1300),
            new Phaser.Math.Vector2(1370, 1480),
            new Phaser.Math.Vector2(1100, 1700),
            new Phaser.Math.Vector2(790, 1890),
            new Phaser.Math.Vector2(560, 2070),
            new Phaser.Math.Vector2(390, 2190),
          ];
          const secondThread = [
            new Phaser.Math.Vector2(1600, 1300),
            new Phaser.Math.Vector2(1830, 1480),
            new Phaser.Math.Vector2(2080, 1740),
            new Phaser.Math.Vector2(2360, 1990),
            new Phaser.Math.Vector2(2640, 2200),
            new Phaser.Math.Vector2(2820, 2460),
          ];
          const thirdThread = [
            new Phaser.Math.Vector2(1600, 1300),
            new Phaser.Math.Vector2(2070, 1220),
            new Phaser.Math.Vector2(2540, 1110),
            new Phaser.Math.Vector2(3010, 920),
            new Phaser.Math.Vector2(3420, 720),
            new Phaser.Math.Vector2(3820, 650),
            new Phaser.Math.Vector2(4300, 590),
            new Phaser.Math.Vector2(4880, 565),
          ];
          const fourthThread = [
            new Phaser.Math.Vector2(1600, 1300),
            new Phaser.Math.Vector2(2200, 1400),
            new Phaser.Math.Vector2(2800, 1550),
            new Phaser.Math.Vector2(3420, 1740),
            new Phaser.Math.Vector2(4020, 1930),
            new Phaser.Math.Vector2(4500, 2070),
            new Phaser.Math.Vector2(4880, 2125),
          ];
          const fifthThread = [
            new Phaser.Math.Vector2(1600, 1300),
            new Phaser.Math.Vector2(2100, 1270),
            new Phaser.Math.Vector2(2580, 1220),
            new Phaser.Math.Vector2(3040, 1170),
            new Phaser.Math.Vector2(3460, 1140),
            new Phaser.Math.Vector2(3860, 1195),
          ];
          const sixthThread = [
            new Phaser.Math.Vector2(1600, 1300),
            new Phaser.Math.Vector2(1850, 1140),
            new Phaser.Math.Vector2(2130, 990),
            new Phaser.Math.Vector2(2440, 900),
            new Phaser.Math.Vector2(2850, 850),
          ];
          const thirdPieceTrail = [
            new Phaser.Math.Vector2(1600, 1300),
            new Phaser.Math.Vector2(1450, 1200),
            new Phaser.Math.Vector2(1280, 1125),
            new Phaser.Math.Vector2(1110, 1080),
            new Phaser.Math.Vector2(960, 1065),
          ];
          const fourthPieceTrail = [
            new Phaser.Math.Vector2(1600, 1300),
            new Phaser.Math.Vector2(1810, 1340),
            new Phaser.Math.Vector2(2050, 1320),
            new Phaser.Math.Vector2(2320, 1240),
            new Phaser.Math.Vector2(2580, 1150),
          ];
          const fifthPieceTrail = [
            new Phaser.Math.Vector2(2580, 1150),
            new Phaser.Math.Vector2(2900, 1060),
            new Phaser.Math.Vector2(3250, 980),
            new Phaser.Math.Vector2(3600, 920),
            new Phaser.Math.Vector2(3970, 850),
            new Phaser.Math.Vector2(4300, 805),
          ];
          const sixthPieceTrail = [
            new Phaser.Math.Vector2(4300, 805),
            new Phaser.Math.Vector2(4440, 930),
            new Phaser.Math.Vector2(4500, 1100),
            new Phaser.Math.Vector2(4525, 1290),
            new Phaser.Math.Vector2(4540, 1510),
          ];
          const seventhThreadTrail = [
            new Phaser.Math.Vector2(4540, 1510),
            new Phaser.Math.Vector2(4460, 1690),
            new Phaser.Math.Vector2(4320, 1900),
            new Phaser.Math.Vector2(4160, 2110),
            new Phaser.Math.Vector2(3980, 2480),
          ];
          const seventhPieceTrail = [
            new Phaser.Math.Vector2(3980, 2480),
            new Phaser.Math.Vector2(3820, 2350),
            new Phaser.Math.Vector2(3630, 2210),
            new Phaser.Math.Vector2(3450, 2070),
            new Phaser.Math.Vector2(3350, 2005),
          ];
          const eighthThreadTrail = [
            new Phaser.Math.Vector2(3350, 2005),
            new Phaser.Math.Vector2(3500, 1810),
            new Phaser.Math.Vector2(3740, 1530),
            new Phaser.Math.Vector2(3980, 1220),
            new Phaser.Math.Vector2(3880, 850),
            new Phaser.Math.Vector2(3600, 495),
          ];

          const addThreadBadge = (
            point: Phaser.Math.Vector2,
            threadNumber: number,
            depth: number,
          ) => {
            const colors = THREAD_COLORS[threadNumber - 1];
            if (!colors) return;
            const plate = this.add
              .rectangle(0, 0, 46, 34, 0x1b1f4b, 0.96)
              .setStrokeStyle(4, colors.base, 1);
            const stitch = this.add.rectangle(-15, 0, 6, 20, colors.light);
            const number = this.add
              .text(7, 0, String(threadNumber), {
                color: "#f6f3ff",
                fontFamily: "Arial, sans-serif",
                fontSize: "20px",
                fontStyle: "bold",
              })
              .setOrigin(0.5);
            this.add
              .container(point.x, point.y - 52, [plate, stitch, number])
              .setDepth(depth);
          };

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
          upper.lineStyle(12, THREAD_COLORS[0].base, 1);
          firstThreadSpline.draw(upper, 96);
          upper.lineStyle(3, THREAD_COLORS[0].light, 0.92);
          firstThreadSpline.draw(upper, 96);
          firstThreadSpline.getSpacedPoints(13).forEach((point, index) => {
            if (index === 0 || index === 13) return;
            upper.fillStyle(
              index % 2 === 0 ? 0xf6f3ff : THREAD_COLORS[0].light,
              0.9,
            );
            upper.fillRect(point.x - 2, point.y - 2, 5, 5);
          });

          const secondThreadSpline = new Phaser.Curves.Spline(secondThread);
          shadow.lineStyle(25, 0x1b1f4b, 0.66);
          secondThreadSpline.draw(shadow, 96);
          lower.lineStyle(13, THREAD_COLORS[1].base, 1);
          secondThreadSpline.draw(lower, 96);
          lower.lineStyle(3, 0xf6f3ff, 0.96);
          secondThreadSpline.draw(lower, 96);
          secondThreadSpline.getSpacedPoints(15).forEach((point, index) => {
            if (index === 0 || index === 15) return;
            const stitch = this.add
              .rectangle(
                point.x,
                point.y,
                index % 2 === 0 ? 8 : 6,
                index % 2 === 0 ? 8 : 6,
                index % 2 === 0 ? 0x1b1f4b : THREAD_COLORS[1].light,
              )
              .setAngle(45)
              .setDepth(4.6);
            stitch.setStrokeStyle(2, 0xf6f3ff, 0.82);
          });

          const thirdThreadSpline = new Phaser.Curves.Spline(thirdThread);
          shadow.lineStyle(26, 0x1b1f4b, 0.68);
          thirdThreadSpline.draw(shadow, 128);
          upper.lineStyle(13, THREAD_COLORS[2].base, 1);
          thirdThreadSpline.draw(upper, 128);
          upper.lineStyle(3, 0xffd15c, 1);
          thirdThreadSpline.draw(upper, 128);
          thirdThreadSpline.getSpacedPoints(18).forEach((point, index) => {
            if (index === 0 || index === 18) return;
            const stitch = this.add
              .rectangle(
                point.x,
                point.y,
                index % 2 === 0 ? 8 : 5,
                index % 2 === 0 ? 8 : 5,
                index % 2 === 0 ? 0x1b1f4b : 0xffd15c,
              )
              .setAngle(45)
              .setDepth(4.7);
            stitch.setStrokeStyle(2, 0xf6f3ff, 0.82);
          });

          const fourthThreadSpline = new Phaser.Curves.Spline(fourthThread);
          shadow.lineStyle(26, 0x1b1f4b, 0.7);
          fourthThreadSpline.draw(shadow, 128);
          lower.lineStyle(13, THREAD_COLORS[3].base, 1);
          fourthThreadSpline.draw(lower, 128);
          lower.lineStyle(3, 0xd9f7ff, 1);
          fourthThreadSpline.draw(lower, 128);
          fourthThreadSpline.getSpacedPoints(18).forEach((point, index) => {
            if (index === 0 || index === 18) return;
            const stitch = this.add
              .rectangle(
                point.x,
                point.y,
                index % 2 === 0 ? 8 : 5,
                index % 2 === 0 ? 8 : 5,
                index % 2 === 0 ? 0x1b1f4b : 0xd9f7ff,
              )
              .setAngle(45)
              .setDepth(4.65);
            stitch.setStrokeStyle(2, 0x66c9f2, 0.9);
          });

          const fifthThreadSpline = new Phaser.Curves.Spline(fifthThread);
          shadow.lineStyle(26, 0x1b1f4b, 0.7);
          fifthThreadSpline.draw(shadow, 128);
          upper.lineStyle(13, THREAD_COLORS[4].base, 1);
          fifthThreadSpline.draw(upper, 128);
          upper.lineStyle(3, 0xffb8df, 1);
          fifthThreadSpline.draw(upper, 128);
          fifthThreadSpline.getSpacedPoints(16).forEach((point, index) => {
            if (index === 0 || index === 16) return;
            const envelope = this.add
              .rectangle(point.x, point.y, 10, 7, 0xffb8df)
              .setStrokeStyle(2, 0x1b1f4b, 1)
              .setDepth(4.72);
            envelope.setAngle(index % 2 === 0 ? -12 : 12);
          });

          const sixthThreadSpline = new Phaser.Curves.Spline(sixthThread);
          shadow.lineStyle(26, 0x1b1f4b, 0.7);
          sixthThreadSpline.draw(shadow, 112);
          lower.lineStyle(13, THREAD_COLORS[5].base, 1);
          sixthThreadSpline.draw(lower, 112);
          lower.lineStyle(3, 0xffc2b5, 1);
          sixthThreadSpline.draw(lower, 112);
          sixthThreadSpline.getSpacedPoints(14).forEach((point, index) => {
            if (index === 0 || index === 14) return;
            this.add
              .rectangle(
                point.x,
                point.y,
                8,
                8,
                index % 2 === 0 ? 0xffc2b5 : 0xf4a81d,
              )
              .setStrokeStyle(2, 0x1b1f4b, 1)
              .setAngle(45)
              .setDepth(4.74);
          });

          const pieceTrailSpline = new Phaser.Curves.Spline(thirdPieceTrail);
          shadow.lineStyle(20, 0x1b1f4b, 0.64);
          pieceTrailSpline.draw(shadow, 80);
          upper.lineStyle(5, 0xad8cff, 0.88);
          pieceTrailSpline.draw(upper, 80);
          thirdPieceTrail.forEach((point, index) => {
            if (index === 0) return;
            this.add
              .rectangle(point.x, point.y, 13, 13, 0xeadfff)
              .setStrokeStyle(3, 0x5a4d8a, 1)
              .setAngle(45)
              .setDepth(4.76);
          });

          const fourthPieceTrailSpline = new Phaser.Curves.Spline(
            fourthPieceTrail,
          );
          shadow.lineStyle(20, 0x1b1f4b, 0.66);
          fourthPieceTrailSpline.draw(shadow, 80);
          lower.lineStyle(5, 0x70a7ff, 0.92);
          fourthPieceTrailSpline.draw(lower, 80);
          fourthPieceTrailSpline.getSpacedPoints(9).forEach((point, index) => {
            if (index === 0 || index === 9) return;
            this.add
              .rectangle(
                point.x,
                point.y,
                index % 2 === 0 ? 13 : 9,
                index % 2 === 0 ? 13 : 9,
                index % 2 === 0 ? 0xdce8ff : 0x9078e8,
              )
              .setStrokeStyle(3, 0x1b1f4b, 1)
              .setAngle(45)
              .setDepth(4.78);
          });

          const fifthPieceTrailSpline = new Phaser.Curves.Spline(
            fifthPieceTrail,
          );
          shadow.lineStyle(22, 0x1b1f4b, 0.68);
          fifthPieceTrailSpline.draw(shadow, 90);
          upper.lineStyle(6, 0x53d7d0, 0.96);
          fifthPieceTrailSpline.draw(upper, 90);
          fifthPieceTrailSpline.getSpacedPoints(11).forEach((point, index) => {
            if (index === 0 || index === 11) return;
            this.add
              .rectangle(
                point.x,
                point.y,
                index % 3 === 0 ? 15 : 9,
                index % 3 === 0 ? 15 : 9,
                index % 2 === 0 ? 0xc8fffb : 0x5c9dff,
              )
              .setStrokeStyle(3, 0x1b1f4b, 1)
              .setAngle(45)
              .setDepth(4.8);
          });

          const sixthPieceTrailSpline = new Phaser.Curves.Spline(
            sixthPieceTrail,
          );
          shadow.lineStyle(22, 0x1b1f4b, 0.68);
          sixthPieceTrailSpline.draw(shadow, 72);
          lower.lineStyle(6, 0xff786d, 0.96);
          sixthPieceTrailSpline.draw(lower, 72);
          sixthPieceTrailSpline.getSpacedPoints(9).forEach((point, index) => {
            if (index === 0 || index === 9) return;
            this.add
              .rectangle(
                point.x,
                point.y,
                index % 3 === 0 ? 15 : 9,
                index % 3 === 0 ? 15 : 9,
                index % 2 === 0 ? 0x78d9ef : 0xffc44f,
              )
              .setStrokeStyle(3, 0x1b1f4b, 1)
              .setAngle(45)
              .setDepth(4.82);
          });

          const seventhThreadTrailSpline = new Phaser.Curves.Spline(
            seventhThreadTrail,
          );
          shadow.lineStyle(24, 0x1b1f4b, 0.7);
          seventhThreadTrailSpline.draw(shadow, 78);
          upper.lineStyle(7, THREAD_COLORS[6].base, 0.98);
          seventhThreadTrailSpline.draw(upper, 78);
          upper.lineStyle(2, 0xffe0a3, 0.72);
          seventhThreadTrailSpline.draw(upper, 78);
          seventhThreadTrailSpline
            .getSpacedPoints(10)
            .forEach((point, index) => {
              if (index === 0 || index === 10) return;
              this.add
                .rectangle(
                  point.x,
                  point.y,
                  index % 3 === 0 ? 16 : 10,
                  index % 3 === 0 ? 16 : 10,
                  index % 2 === 0 ? 0x2bd6c4 : 0xffba55,
                )
                .setStrokeStyle(3, 0x1b1f4b, 1)
                .setAngle(index % 2 === 0 ? 45 : 0)
                .setDepth(4.84);
            });

          const seventhPieceTrailSpline = new Phaser.Curves.Spline(
            seventhPieceTrail,
          );
          shadow.lineStyle(24, 0x1b1f4b, 0.72);
          seventhPieceTrailSpline.draw(shadow, 76);
          lower.lineStyle(7, 0xb58cff, 0.98);
          seventhPieceTrailSpline.draw(lower, 76);
          lower.lineStyle(2, 0xefe4ff, 0.78);
          seventhPieceTrailSpline.draw(lower, 76);
          seventhPieceTrailSpline.getSpacedPoints(9).forEach((point, index) => {
            if (index === 0 || index === 9) return;
            this.add
              .rectangle(
                point.x,
                point.y,
                index % 3 === 0 ? 16 : 10,
                index % 3 === 0 ? 16 : 10,
                index % 2 === 0 ? 0x63dfd2 : 0xefe4ff,
              )
              .setStrokeStyle(3, 0x1b1f4b, 1)
              .setAngle(45)
              .setDepth(4.86);
          });

          const eighthThreadTrailSpline = new Phaser.Curves.Spline(
            eighthThreadTrail,
          );
          shadow.lineStyle(26, 0x1b1f4b, 0.74);
          eighthThreadTrailSpline.draw(shadow, 88);
          upper.lineStyle(9, THREAD_COLORS[7].base, 1);
          eighthThreadTrailSpline.draw(upper, 88);
          upper.lineStyle(3, 0xffa0aa, 0.82);
          eighthThreadTrailSpline.draw(upper, 88);
          eighthThreadTrailSpline
            .getSpacedPoints(12)
            .forEach((point, index) => {
              if (index === 0 || index === 12) return;
              this.add
                .rectangle(
                  point.x,
                  point.y,
                  index % 4 === 0 ? 18 : 10,
                  index % 4 === 0 ? 18 : 10,
                  index % 2 === 0 ? 0xf4a81d : 0xff8794,
                )
                .setStrokeStyle(3, 0x1b1f4b, 1)
                .setAngle(45)
                .setDepth(4.88);
            });

          // After liberation the connected threads remain and the mission markers retire.
          if (plazaGathered) return;
          const crossingMask = this.add.graphics().setDepth(4.3);
          crossingMask.fillStyle(0x1b1f4b, 1);
          crossingMask.fillRect(1576, 1276, 48, 48);
          this.add
            .image(1600, 1300, PIXEL_TEXTURES.nodes.crossing)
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
          [secondThread[0], secondThread[secondThread.length - 1]].forEach(
            (point, index) => {
              this.add
                .rectangle(point.x, point.y, 30, 30, THREAD_COLORS[1].light)
                .setStrokeStyle(7, 0x1b1f4b, 1)
                .setAngle(45)
                .setDepth(5.2)
                .setScale(index === 0 ? 1.25 : 1.45);
            },
          );
          [thirdThread[0], thirdThread[thirdThread.length - 1]].forEach(
            (point, index) => {
              this.add
                .rectangle(point.x, point.y, 32, 32, THREAD_COLORS[2].base)
                .setStrokeStyle(7, 0x1b1f4b, 1)
                .setAngle(45)
                .setDepth(5.3)
                .setScale(index === 0 ? 1.25 : 1.55);
            },
          );
          [fourthThread[0], fourthThread[fourthThread.length - 1]].forEach(
            (point, index) => {
              this.add
                .rectangle(point.x, point.y, 32, 32, THREAD_COLORS[3].base)
                .setStrokeStyle(7, 0x1b1f4b, 1)
                .setAngle(45)
                .setDepth(5.35)
                .setScale(index === 0 ? 1.25 : 1.55);
            },
          );
          [fifthThread[0], fifthThread[fifthThread.length - 1]].forEach(
            (point, index) => {
              this.add
                .rectangle(point.x, point.y, 32, 32, THREAD_COLORS[4].base)
                .setStrokeStyle(7, 0x1b1f4b, 1)
                .setAngle(45)
                .setDepth(5.4)
                .setScale(index === 0 ? 1.25 : 1.55);
            },
          );
          [sixthThread[0], sixthThread[sixthThread.length - 1]].forEach(
            (point, index) => {
              this.add
                .rectangle(point.x, point.y, 32, 32, THREAD_COLORS[5].base)
                .setStrokeStyle(7, 0x1b1f4b, 1)
                .setAngle(45)
                .setDepth(5.42)
                .setScale(index === 0 ? 1.25 : 1.55);
            },
          );
          const pieceGoal = thirdPieceTrail[thirdPieceTrail.length - 1];
          this.add
            .rectangle(pieceGoal.x, pieceGoal.y, 30, 30, 0xad8cff)
            .setStrokeStyle(7, 0x1b1f4b, 1)
            .setAngle(45)
            .setDepth(5.44)
            .setScale(1.45);
          const fourthPieceGoal = fourthPieceTrail[fourthPieceTrail.length - 1];
          this.add
            .rectangle(fourthPieceGoal.x, fourthPieceGoal.y, 32, 32, 0x70a7ff)
            .setStrokeStyle(7, 0x1b1f4b, 1)
            .setAngle(45)
            .setDepth(5.46)
            .setScale(1.5);
          const fifthPieceGoal = fifthPieceTrail[fifthPieceTrail.length - 1];
          this.add
            .rectangle(fifthPieceGoal.x, fifthPieceGoal.y, 34, 34, 0x53d7d0)
            .setStrokeStyle(7, 0x1b1f4b, 1)
            .setAngle(45)
            .setDepth(5.48)
            .setScale(1.55);
          const sixthPieceGoal = sixthPieceTrail[sixthPieceTrail.length - 1];
          this.add
            .rectangle(sixthPieceGoal.x, sixthPieceGoal.y, 34, 34, 0xff786d)
            .setStrokeStyle(7, 0x1b1f4b, 1)
            .setAngle(45)
            .setDepth(5.5)
            .setScale(1.55);
          const seventhThreadGoal =
            seventhThreadTrail[seventhThreadTrail.length - 1];
          this.add
            .rectangle(
              seventhThreadGoal.x,
              seventhThreadGoal.y,
              36,
              36,
              THREAD_COLORS[6].base,
            )
            .setStrokeStyle(8, 0x1b1f4b, 1)
            .setAngle(45)
            .setDepth(5.52)
            .setScale(1.58);
          const seventhPieceGoal =
            seventhPieceTrail[seventhPieceTrail.length - 1];
          this.add
            .rectangle(seventhPieceGoal.x, seventhPieceGoal.y, 36, 36, 0xb58cff)
            .setStrokeStyle(8, 0x1b1f4b, 1)
            .setAngle(45)
            .setDepth(5.54)
            .setScale(1.6);
          const eighthThreadGoal =
            eighthThreadTrail[eighthThreadTrail.length - 1];
          this.add
            .rectangle(
              eighthThreadGoal.x,
              eighthThreadGoal.y,
              38,
              38,
              THREAD_COLORS[7].base,
            )
            .setStrokeStyle(8, 0x1b1f4b, 1)
            .setAngle(45)
            .setDepth(5.56)
            .setScale(1.65);
          addThreadBadge(firstThread[firstThread.length - 1], 1, 5.7);
          addThreadBadge(secondThread[secondThread.length - 1], 2, 5.72);
          addThreadBadge(thirdThread[thirdThread.length - 1], 3, 5.74);
          addThreadBadge(fourthThread[fourthThread.length - 1], 4, 5.76);
          addThreadBadge(fifthThread[fifthThread.length - 1], 5, 5.78);
          addThreadBadge(sixthThread[sixthThread.length - 1], 6, 5.8);
          addThreadBadge(seventhThreadGoal, 7, 5.82);
          addThreadBadge(eighthThreadGoal, 8, 5.84);
        }

        private drawVillage() {
          const foundations = this.add.graphics().setDepth(8.8);
          VILLAGE_BUILDINGS.forEach(({ kind, x, y, scale, solid }) => {
            foundations.fillStyle(0x1b1f4b, 0.72);
            foundations.fillRect(
              solid.x - solid.width / 2 - 10,
              solid.y + solid.height / 2 - 24,
              solid.width + 20,
              34,
            );
            const foundationColor =
              kind === "greenHome"
                ? THREAD_COLORS[0].base
                : kind === "mintHome"
                  ? THREAD_COLORS[1].light
                  : kind === "cave"
                    ? 0xf4a81d
                    : kind === "archive"
                      ? 0x66c9f2
                      : 0xc98b4e;
            foundations.fillStyle(foundationColor, 1);
            foundations.fillRect(
              solid.x - solid.width / 2 - 4,
              solid.y + solid.height / 2 - 22,
              solid.width + 8,
              22,
            );
            foundations.fillStyle(0xf0bf78, 0.68);
            foundations.fillRect(
              solid.x - solid.width / 2,
              solid.y + solid.height / 2 - 20,
              solid.width,
              5,
            );

            const image = this.add
              .image(x, y, BUILDING_TEXTURES[kind])
              .setScale(scale);
            image.setDepth(9 + (y + image.displayHeight / 2) / 100);
          });

          const elderCave = VILLAGE_BUILDINGS.find(
            (building) => building.kind === "cave",
          );
          if (elderCave?.door && !plazaGathered) {
            this.add
              .image(
                elderCave.door.x + 18,
                elderCave.door.y - 10,
                PIXEL_TEXTURES.characters.elder,
              )
              .setScale(1.8)
              .setDepth(17 + elderCave.door.y / 100);
          }

          const digitalArchive = VILLAGE_BUILDINGS.find(
            (building) => building.kind === "archive",
          );
          if (digitalArchive?.door && !plazaGathered) {
            this.add
              .image(
                digitalArchive.door.x + 26,
                digitalArchive.door.y - 8,
                PIXEL_TEXTURES.characters.archivist,
              )
              .setScale(2)
              .setDepth(17 + digitalArchive.door.y / 100);
          }

          const square = this.add.graphics().setDepth(6);
          square.fillStyle(0x1b1f4b, 0.22);
          square.fillRect(1536, 1236, 128, 96);
          this.add
            .image(
              PLAZA_CENTER.x,
              PLAZA_CENTER.y - 70,
              PIXEL_TEXTURES.nodes.knot,
            )
            .setScale(1.7)
            .setDepth(7);

          this.add
            .tileSprite(
              390,
              2260,
              250,
              34,
              PIXEL_TEXTURES.props.fenceHorizontal,
            )
            .setDepth(10);
          const dock = this.add.graphics().setDepth(10);
          dock.fillStyle(0x1b1f4b, 0.5);
          dock.fillRect(300, 2250, 190, 18);
          dock.fillStyle(0xa76535, 1);
          for (let x = 308; x < 480; x += 24) dock.fillRect(x, 2244, 18, 160);
          dock.fillStyle(0xd18c4d, 1);
          dock.fillRect(304, 2244, 184, 8);
        }

        private drawScenery() {
          TREE_LAYOUT.forEach(([x, y, kind]) => {
            const texture = PIXEL_TEXTURES.trees[kind];
            const tree = this.add.image(x, y, texture).setScale(1.45);
            tree.setDepth(9 + (y + tree.displayHeight / 2) / 100);
          });

          const propLayout = [
            [700, 280, PIXEL_TEXTURES.props.rockLarge, 1.3],
            [1270, 690, PIXEL_TEXTURES.props.rockSmall, 1.4],
            [1940, 940, PIXEL_TEXTURES.props.rockLarge, 1.25],
            [900, 1600, PIXEL_TEXTURES.props.rockSmall, 1.4],
            [650, 720, PIXEL_TEXTURES.props.flowersMagenta, 1.4],
            [1280, 1080, PIXEL_TEXTURES.props.flowersSaffron, 1.4],
            [2380, 620, PIXEL_TEXTURES.props.flowersMagenta, 1.4],
            [1880, 1730, PIXEL_TEXTURES.props.flowersSaffron, 1.4],
            [2720, 1860, PIXEL_TEXTURES.props.rockLarge, 1.3],
            [740, 2010, PIXEL_TEXTURES.props.flowersSaffron, 1.4],
            [2420, 2290, PIXEL_TEXTURES.props.flowersMagenta, 1.4],
            [3270, 560, PIXEL_TEXTURES.props.rockLarge, 1.5],
            [3500, 410, PIXEL_TEXTURES.props.rockSmall, 1.55],
            [4070, 520, PIXEL_TEXTURES.props.rockLarge, 1.45],
            [4320, 620, PIXEL_TEXTURES.props.rockSmall, 1.55],
            [4580, 430, PIXEL_TEXTURES.props.rockLarge, 1.45],
            [5120, 560, PIXEL_TEXTURES.props.rockSmall, 1.5],
            [3370, 1050, PIXEL_TEXTURES.props.flowersSaffron, 1.4],
            [3910, 990, PIXEL_TEXTURES.props.flowersSaffron, 1.4],
            [3560, 1850, PIXEL_TEXTURES.props.rockLarge, 1.35],
            [3990, 2130, PIXEL_TEXTURES.props.flowersMagenta, 1.4],
          ] as const;
          propLayout.forEach(([x, y, texture, scale]) => {
            this.add
              .image(x, y, texture)
              .setScale(scale)
              .setDepth(12 + y / 100);
          });

          [96, 160, 224, 740, 804, 868, 2380, 2444, 2508, 2940, 3004].forEach(
            (x, index) => {
              const y =
                index < 3 ? 820 : index < 6 ? 1640 : index < 9 ? 1780 : 1120;
              this.add
                .image(x, y, PIXEL_TEXTURES.props.fenceHorizontal)
                .setDepth(13)
                .setScale(1.05);
            },
          );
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
          const start = plazaGathered ? PLAYER_START : spawn.current;
          this.player = this.add.container(start.x, start.y, [
            this.playerSprite,
          ]);
          this.player.setSize(82, 112);
          this.playerMarker = this.add
            .rectangle(start.x, start.y + 40, 34, 34, 0x000000, 0)
            .setStrokeStyle(5, 0xfff3a6, 1)
            .setAngle(45)
            .setDepth(17);
        }
      }

      const game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: host,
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

      // A mobile rotation can reach Phaser before the browser lays out the host.
      // Refresh against its settled size so the canvas and camera change together.
      const layout = new ResizeObserver(() => {
        const { clientWidth: width, clientHeight: height } = host;
        if (!game.isBooted || !game.canvas || !width || !height) return;
        if (game.scale.width !== width || game.scale.height !== height) {
          game.scale.getParentBounds();
          game.scale.refresh();
        }
      });
      layout.observe(host);
      destroyGame = () => {
        layout.disconnect();
        game.destroy(true);
      };
    });

    return () => {
      disposed = true;
      destroyGame?.();
    };
  }, [onMissionStart, onPlazaCue, onSafePosition, plazaGathered]);

  return <div ref={hostRef} className="game-canvas" aria-hidden="true" />;
}
