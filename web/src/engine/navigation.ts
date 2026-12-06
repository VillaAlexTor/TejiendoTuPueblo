import { BRIDGE_SAFE_SURFACE } from "./villageBridge";

export type Point = Readonly<{ x: number; y: number }>;

export type WorldBounds = Readonly<{
  width: number;
  height: number;
}>;

export type SolidRect = Readonly<{
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}>;

export type DoorZone = Readonly<{
  id: string;
  missionId: string;
  x: number;
  y: number;
  radius: number;
}>;

export type BuildingKind =
  | "shop"
  | "civic"
  | "home"
  | "greenHome"
  | "mintHome"
  | "networkHub"
  | "cave"
  | "archive";

export type BuildingPlacement = Readonly<{
  id: string;
  kind: BuildingKind;
  x: number;
  y: number;
  scale: number;
  solid: SolidRect;
  door?: DoorZone;
}>;

export const VILLAGE_WORLD: WorldBounds = Object.freeze({
  width: 5200,
  height: 4700,
});

export const PLAYER_START: Point = Object.freeze({ x: 1600, y: 1360 });
export const PLAZA_CENTER: Point = Object.freeze({ x: 1600, y: 1300 });
export const PLAYER_RADIUS = 22;

export const WATER_HAZARD: SolidRect = Object.freeze({
  id: "southwest-water",
  x: 800,
  y: 3300,
  width: 1600,
  height: 2000,
});

const WATER_SAFE_SURFACES: readonly SolidRect[] = Object.freeze([
  Object.freeze({
    id: "waterfront-dock",
    x: 396,
    y: 2324,
    width: 184,
    height: 160,
  }),
]);

function building(
  id: string,
  kind: BuildingKind,
  x: number,
  y: number,
  scale: number,
  width: number,
  height: number,
  door?: Omit<DoorZone, "id">,
): BuildingPlacement {
  return Object.freeze({
    id,
    kind,
    x,
    y,
    scale,
    solid: Object.freeze({ id, x, y, width, height }),
    door: door ? Object.freeze({ id: `${id}-door`, ...door }) : undefined,
  });
}

export const VILLAGE_BUILDINGS: readonly BuildingPlacement[] = Object.freeze([
  building("northwest-shop", "shop", 350, 340, 1.72, 252, 222),
  building("north-home", "home", 920, 330, 1.66, 222, 206),
  building("north-civic", "civic", 1600, 300, 1.62, 264, 232),
  building("northeast-home", "home", 2320, 350, 1.72, 230, 214),
  building("east-shop", "shop", 2850, 700, 1.68, 246, 220, {
    missionId: "sixth-thread",
    x: 2850,
    y: 850,
    radius: 38,
  }),
  building("west-home", "home", 420, 1060, 1.7, 226, 210),
  building("school-home", "home", 960, 930, 1.62, 216, 202, {
    missionId: "third-piece",
    x: 960,
    y: 1065,
    radius: 36,
  }),
  building("network-hub", "networkHub", 2580, 1000, 1.7, 260, 228, {
    missionId: "fourth-piece",
    x: 2580,
    y: 1150,
    radius: 38,
  }),
  building("secure-web-relay", "networkHub", 4300, 650, 1.74, 270, 232, {
    missionId: "fifth-piece",
    x: 4300,
    y: 805,
    radius: 40,
  }),
  building("privacy-lookout", "civic", 4540, 1360, 1.65, 254, 226, {
    missionId: "sixth-piece",
    x: 4540,
    y: 1510,
    radius: 40,
  }),
  building("night-market", "shop", 3980, 2330, 1.72, 252, 222, {
    missionId: "seventh-thread",
    x: 3980,
    y: 2480,
    radius: 40,
  }),
  building("account-watchtower", "networkHub", 3350, 1850, 1.74, 270, 232, {
    missionId: "seventh-piece",
    x: 3350,
    y: 2005,
    radius: 40,
  }),
  building("memory-vault", "archive", 3600, 330, 1.72, 286, 236, {
    missionId: "eighth-thread",
    x: 3600,
    y: 495,
    radius: 42,
  }),
  building("telenodo-mail", "networkHub", 3860, 1040, 1.72, 270, 232, {
    missionId: "fifth-thread",
    x: 3860,
    y: 1195,
    radius: 40,
  }),
  building("east-civic", "civic", 2830, 1590, 1.58, 254, 226),
  building("south-home", "home", 1120, 2030, 1.72, 230, 214),
  building("south-civic", "civic", 2140, 2060, 1.6, 258, 228),
  building("second-mint-home", "mintHome", 2820, 2310, 1.82, 238, 222, {
    missionId: "second-thread",
    x: 2820,
    y: 2460,
    radius: 34,
  }),
  building("first-green-home", "greenHome", 390, 2040, 1.86, 246, 228, {
    missionId: "first-thread",
    x: 390,
    y: 2190,
    radius: 34,
  }),
  building("elder-cave", "cave", 4880, 390, 1.65, 330, 238, {
    missionId: "third-thread",
    x: 4880,
    y: 565,
    radius: 42,
  }),
  building("digital-archive", "archive", 4880, 1960, 1.7, 286, 236, {
    missionId: "fourth-thread",
    x: 4880,
    y: 2125,
    radius: 40,
  }),
]);

export const BUILDING_SOLIDS: readonly SolidRect[] = Object.freeze(
  VILLAGE_BUILDINGS.map((item) => item.solid),
);

export const FIRST_MISSION_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "first-green-home",
)?.door;

export const SECOND_MISSION_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "second-mint-home",
)?.door;

export const THIRD_MISSION_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "elder-cave",
)?.door;

export const FOURTH_MISSION_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "digital-archive",
)?.door;

export const FIFTH_MISSION_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "telenodo-mail",
)?.door;

export const SIXTH_MISSION_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "east-shop",
)?.door;

export const THIRD_PIECE_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "school-home",
)?.door;

export const FOURTH_PIECE_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "network-hub",
)?.door;

export const FIFTH_PIECE_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "secure-web-relay",
)?.door;

export const SIXTH_PIECE_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "privacy-lookout",
)?.door;

export const SEVENTH_THREAD_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "night-market",
)?.door;

export const SEVENTH_PIECE_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "account-watchtower",
)?.door;

export const EIGHTH_THREAD_DOOR = VILLAGE_BUILDINGS.find(
  (item) => item.id === "memory-vault",
)?.door;

export const MISSION_DOORS: readonly DoorZone[] = Object.freeze(
  VILLAGE_BUILDINGS.flatMap((item) => (item.door ? [item.door] : [])),
);

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}

function pointInsideExpandedRect(
  point: Point,
  rect: SolidRect,
  radius: number,
): boolean {
  const halfWidth = rect.width / 2 + radius;
  const halfHeight = rect.height / 2 + radius;
  return (
    point.x > rect.x - halfWidth &&
    point.x < rect.x + halfWidth &&
    point.y > rect.y - halfHeight &&
    point.y < rect.y + halfHeight
  );
}

export function readVillagePosition(raw: string | null, bridgeBuilt: boolean): Point {
  if (!raw) return PLAYER_START;
  try {
    const p = JSON.parse(raw);
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y) ||
        p.x < PLAYER_RADIUS || p.x > VILLAGE_WORLD.width - PLAYER_RADIUS ||
        p.y < PLAYER_RADIUS || p.y > VILLAGE_WORLD.height - PLAYER_RADIUS ||
        BUILDING_SOLIDS.some((solid) => pointInsideExpandedRect(p, solid, PLAYER_RADIUS)) ||
        touchesWater(p, PLAYER_RADIUS, bridgeBuilt)) return PLAYER_START;
    return { x: p.x, y: p.y };
  } catch {
    return PLAYER_START;
  }
}

function pointOnSafeSurface(
  point: Point,
  rect: SolidRect,
  approachMargin: number,
): boolean {
  const halfWidth = rect.width / 2;
  const halfHeight = rect.height / 2 + approachMargin;
  return (
    point.x >= rect.x - halfWidth &&
    point.x <= rect.x + halfWidth &&
    point.y >= rect.y - halfHeight &&
    point.y <= rect.y + halfHeight
  );
}

function circleTouchesRect(
  position: Point,
  radius: number,
  rect: SolidRect,
): boolean {
  const left = rect.x - rect.width / 2;
  const right = rect.x + rect.width / 2;
  const top = rect.y - rect.height / 2;
  const bottom = rect.y + rect.height / 2;
  const nearestX = clamp(position.x, left, right);
  const nearestY = clamp(position.y, top, bottom);
  const dx = position.x - nearestX;
  const dy = position.y - nearestY;
  return dx * dx + dy * dy <= radius * radius;
}

function resolveAxis(
  current: Point,
  amount: number,
  axis: "x" | "y",
  radius: number,
  solids: readonly SolidRect[],
): Point {
  if (amount === 0) return current;
  let candidate: Point =
    axis === "x"
      ? { x: current.x + amount, y: current.y }
      : { x: current.x, y: current.y + amount };

  for (const solid of solids) {
    const left = solid.x - solid.width / 2 - radius;
    const right = solid.x + solid.width / 2 + radius;
    const top = solid.y - solid.height / 2 - radius;
    const bottom = solid.y + solid.height / 2 + radius;
    if (axis === "x") {
      const overlapsVertically = current.y > top && current.y < bottom;
      if (!overlapsVertically) continue;
      if (amount > 0 && current.x <= left && candidate.x > left) {
        candidate = { x: Math.min(candidate.x, left), y: candidate.y };
      } else if (amount < 0 && current.x >= right && candidate.x < right) {
        candidate = { x: Math.max(candidate.x, right), y: candidate.y };
      } else if (pointInsideExpandedRect(candidate, solid, radius)) {
        candidate = { x: amount > 0 ? left : right, y: candidate.y };
      }
    } else {
      const overlapsHorizontally = current.x > left && current.x < right;
      if (!overlapsHorizontally) continue;
      if (amount > 0 && current.y <= top && candidate.y > top) {
        candidate = { x: candidate.x, y: Math.min(candidate.y, top) };
      } else if (amount < 0 && current.y >= bottom && candidate.y < bottom) {
        candidate = { x: candidate.x, y: Math.max(candidate.y, bottom) };
      } else if (pointInsideExpandedRect(candidate, solid, radius)) {
        candidate = { x: candidate.x, y: amount > 0 ? top : bottom };
      }
    }
  }

  return candidate;
}

export function moveWithCollisions(
  position: Point,
  movement: Point,
  radius: number,
  world: WorldBounds,
  solids: readonly SolidRect[],
): Point {
  const afterX = resolveAxis(position, movement.x, "x", radius, solids);
  const afterY = resolveAxis(afterX, movement.y, "y", radius, solids);
  return {
    x: clamp(afterY.x, radius, world.width - radius),
    y: clamp(afterY.y, radius, world.height - radius),
  };
}

export function touchesDoor(
  position: Point,
  actorRadius: number,
  door: DoorZone,
): boolean {
  const dx = position.x - door.x;
  const dy = position.y - door.y;
  const contactDistance = actorRadius + door.radius;
  return dx * dx + dy * dy <= contactDistance * contactDistance;
}

export function touchesWater(
  position: Point,
  actorRadius: number,
  bridgeBuilt = false,
): boolean {
  const safeSurfaces = bridgeBuilt
    ? [...WATER_SAFE_SURFACES, BRIDGE_SAFE_SURFACE]
    : WATER_SAFE_SURFACES;
  const standingOnSafeSurface = safeSurfaces.some((surface) =>
    pointOnSafeSurface(position, surface, actorRadius),
  );
  return (
    !standingOnSafeSurface &&
    circleTouchesRect(position, actorRadius, WATER_HAZARD)
  );
}
