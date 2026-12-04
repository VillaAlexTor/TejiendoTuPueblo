import type { Point } from "./navigation";
import { BEAST_ENCOUNTER_TRIGGER } from "./villageBridge";

export type BeastEncounterState = Readonly<{
  phase: "waiting" | "blackout";
}>;

export type BeastEncounterAction = Readonly<{ type: "trigger" }>;

const STORAGE_VERSION = 1;
const ENCOUNTER_RADIUS = 44;

export function createBeastEncounterState(): BeastEncounterState {
  return Object.freeze({ phase: "waiting" });
}

export function beastEncounterReducer(
  state: BeastEncounterState,
  action: BeastEncounterAction,
): BeastEncounterState {
  if (action.type !== "trigger" || state.phase === "blackout") return state;
  return Object.freeze({ phase: "blackout" });
}

export function canTriggerBeastEncounter(
  position: Point,
  actorRadius: number,
  bridgeBuilt: boolean,
  alreadyTriggered: boolean,
): boolean {
  if (!bridgeBuilt || alreadyTriggered) return false;
  const dx = position.x - BEAST_ENCOUNTER_TRIGGER.x;
  const dy = position.y - BEAST_ENCOUNTER_TRIGGER.y;
  const contactDistance = actorRadius + ENCOUNTER_RADIUS;
  return dx * dx + dy * dy <= contactDistance * contactDistance;
}

export function serializeBeastEncounterState(
  state: BeastEncounterState,
): string {
  return JSON.stringify({ version: STORAGE_VERSION, state });
}

export function parseBeastEncounterState(
  raw: string | null,
): BeastEncounterState {
  if (!raw) return createBeastEncounterState();
  try {
    const parsed = JSON.parse(raw) as {
      version?: unknown;
      state?: { phase?: unknown };
    };
    if (parsed.version !== STORAGE_VERSION || !parsed.state) {
      return createBeastEncounterState();
    }
    return parsed.state.phase === "blackout"
      ? Object.freeze({ phase: "blackout" })
      : createBeastEncounterState();
  } catch {
    return createBeastEncounterState();
  }
}
