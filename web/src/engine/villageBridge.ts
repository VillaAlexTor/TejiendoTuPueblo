import type { Point, SolidRect } from "./navigation";

export const BRIDGE_ANCHOR_COUNT = 4;
export const BRIDGE_THREAD_COUNT = 8;
export const BRIDGE_PLANK_COUNT = 6;

export const BRIDGE_CENTER_X = 700;
export const BRIDGE_LENGTH = 2000;
export const BRIDGE_CENTER_Y = 3300;
export const BRIDGE_WORKSITE: Point = Object.freeze({
  x: BRIDGE_CENTER_X,
  y: 2260,
});
export const BEAST_ENCOUNTER_TRIGGER: Point = Object.freeze({
  x: BRIDGE_CENTER_X,
  y: BRIDGE_CENTER_Y,
});
export const MORDIBYTE_POSITION: Point = Object.freeze({
  x: BRIDGE_CENTER_X,
  y: 4490,
});
export const BRIDGE_SAFE_SURFACE: SolidRect = Object.freeze({
  id: "woven-water-bridge",
  x: BRIDGE_CENTER_X,
  y: BRIDGE_CENTER_Y,
  width: 168,
  height: BRIDGE_LENGTH,
});

export type VillageBridgePhase = "anchors" | "threads" | "deck" | "complete";

export type VillageBridgeState = Readonly<{
  phase: VillageBridgePhase;
  anchors: readonly boolean[];
  threads: readonly boolean[];
  planks: readonly boolean[];
}>;

export type VillageBridgeAction =
  | Readonly<{ type: "install-anchor"; index: number }>
  | Readonly<{ type: "weave-thread"; index: number }>
  | Readonly<{ type: "secure-plank"; index: number }>
  | Readonly<{ type: "restart" }>;

const STORAGE_VERSION = 1;
const WORKSITE_RADIUS = 40;

function emptyTargets(count: number): readonly boolean[] {
  return Object.freeze(Array.from({ length: count }, () => false));
}

export function createVillageBridgeState(): VillageBridgeState {
  return Object.freeze({
    phase: "anchors",
    anchors: emptyTargets(BRIDGE_ANCHOR_COUNT),
    threads: emptyTargets(BRIDGE_THREAD_COUNT),
    planks: emptyTargets(BRIDGE_PLANK_COUNT),
  });
}

function installAt(
  targets: readonly boolean[],
  index: number,
): readonly boolean[] {
  if (!Number.isInteger(index) || index < 0 || index >= targets.length) {
    return targets;
  }
  const next = [...targets];
  next[index] = true;
  return Object.freeze(next);
}

function allInstalled(targets: readonly boolean[]): boolean {
  return targets.every(Boolean);
}

export function villageBridgeReducer(
  state: VillageBridgeState,
  action: VillageBridgeAction,
): VillageBridgeState {
  if (action.type === "restart") return createVillageBridgeState();
  if (state.phase === "complete") return state;

  if (action.type === "install-anchor" && state.phase === "anchors") {
    const anchors = installAt(state.anchors, action.index);
    return Object.freeze({
      ...state,
      anchors,
      phase: allInstalled(anchors) ? "threads" : "anchors",
    });
  }

  if (action.type === "weave-thread" && state.phase === "threads") {
    const threads = installAt(state.threads, action.index);
    return Object.freeze({
      ...state,
      threads,
      phase: allInstalled(threads) ? "deck" : "threads",
    });
  }

  if (action.type === "secure-plank" && state.phase === "deck") {
    const planks = installAt(state.planks, action.index);
    return Object.freeze({
      ...state,
      planks,
      phase: allInstalled(planks) ? "complete" : "deck",
    });
  }

  return state;
}

export function canOpenVillageBridge(
  position: Point,
  actorRadius: number,
  available: boolean,
): boolean {
  if (!available) return false;
  const dx = position.x - BRIDGE_WORKSITE.x;
  const dy = position.y - BRIDGE_WORKSITE.y;
  const contactDistance = actorRadius + WORKSITE_RADIUS;
  return dx * dx + dy * dy <= contactDistance * contactDistance;
}

function readBooleanTargets(value: unknown, count: number): readonly boolean[] {
  if (!Array.isArray(value) || value.length !== count)
    return emptyTargets(count);
  return Object.freeze(value.map((item) => item === true));
}

function phaseForProgress(
  anchors: readonly boolean[],
  threads: readonly boolean[],
  planks: readonly boolean[],
): VillageBridgePhase {
  if (!allInstalled(anchors)) return "anchors";
  if (!allInstalled(threads)) return "threads";
  if (!allInstalled(planks)) return "deck";
  return "complete";
}

export function serializeVillageBridgeState(state: VillageBridgeState): string {
  return JSON.stringify({ version: STORAGE_VERSION, state });
}

export function parseVillageBridgeState(
  raw: string | null,
): VillageBridgeState {
  if (!raw) return createVillageBridgeState();
  try {
    const parsed = JSON.parse(raw) as {
      version?: unknown;
      state?: { anchors?: unknown; threads?: unknown; planks?: unknown };
    };
    if (parsed.version !== STORAGE_VERSION || !parsed.state) {
      return createVillageBridgeState();
    }
    const anchors = readBooleanTargets(
      parsed.state.anchors,
      BRIDGE_ANCHOR_COUNT,
    );
    const threads = readBooleanTargets(
      parsed.state.threads,
      BRIDGE_THREAD_COUNT,
    );
    const planks = readBooleanTargets(parsed.state.planks, BRIDGE_PLANK_COUNT);
    return Object.freeze({
      phase: phaseForProgress(anchors, threads, planks),
      anchors,
      threads,
      planks,
    });
  } catch {
    return createVillageBridgeState();
  }
}
