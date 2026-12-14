import type { Point } from "./navigation";
import {
  advanceExchange,
  readExchange,
  migrateExchangeV2,
  resultAction,
  startExchange,
  type Exchange,
  type ExchangeAction,
} from "./firstExchange";
import { BEAST_ENCOUNTER_TRIGGER } from "./villageBridge";

export type BeastEncounterState = Readonly<{
  phase:
    | "waiting"
    | "blackout"
    | "cinematic"
    | "ready"
    | "arena"
    | "unlocking"
    | "celebrating"
    | "freed";
  exchange?: Exchange;
}>;

export type BeastEncounterAction = Readonly<
  | { type: "trigger" }
  | { type: "blackout-complete" }
  | { type: "cinematic-complete" }
  | { type: "replay-cinematic" }
  | { type: "enter-arena" }
  | { type: "leave-arena" }
  | { type: "lock-opened" }
  | { type: "return-to-village" }
  | { type: "exchange"; action: ExchangeAction }
>;

const STORAGE_VERSION = 3;
const ENCOUNTER_RADIUS = 44;

export function createBeastEncounterState(): BeastEncounterState {
  return Object.freeze({ phase: "waiting" });
}

export function beastEncounterReducer(
  state: BeastEncounterState,
  action: BeastEncounterAction,
): BeastEncounterState {
  if (action.type === "trigger" && state.phase === "waiting") {
    return Object.freeze({ phase: "blackout" });
  }
  if (action.type === "blackout-complete" && state.phase === "blackout") {
    return Object.freeze({ phase: "cinematic" });
  }
  if (action.type === "cinematic-complete" && state.phase === "cinematic") {
    return Object.freeze({ phase: "ready" });
  }
  if (action.type === "replay-cinematic" && state.phase === "ready") {
    return Object.freeze({ phase: "cinematic" });
  }
  if (action.type === "enter-arena" && state.phase === "ready") {
    return Object.freeze({ phase: "arena", exchange: startExchange() });
  }
  if (action.type === "exchange" && state.phase === "arena") {
    const previous = state.exchange ?? startExchange();
    if (
      action.action.type === "unlock-village" &&
      resultAction(previous) === "unlock-village"
    )
      return Object.freeze({ phase: "unlocking" });
    const exchange = advanceExchange(previous, action.action);
    return exchange === previous ? state : { phase: "arena", exchange };
  }
  if (action.type === "leave-arena" && state.phase === "arena") {
    return Object.freeze({ phase: "ready" });
  }
  if (action.type === "lock-opened" && state.phase === "unlocking") {
    return Object.freeze({ phase: "celebrating" });
  }
  if (action.type === "return-to-village" && state.phase === "celebrating") {
    return Object.freeze({ phase: "freed" });
  }
  return state;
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
      state?: { phase?: unknown; exchange?: unknown };
    };
    if (!parsed.state) {
      return createBeastEncounterState();
    }
    if (parsed.version === 1) {
      return parsed.state.phase === "blackout"
        ? Object.freeze({ phase: "cinematic" })
        : createBeastEncounterState();
    }
    if (parsed.version !== 2 && parsed.version !== STORAGE_VERSION) {
      return createBeastEncounterState();
    }
    if (parsed.state.phase === "arena")
      return {
        phase: "arena",
        exchange:
          parsed.version === 2
            ? migrateExchangeV2(parsed.state.exchange)
            : readExchange(parsed.state.exchange),
      };
    if (
      parsed.state.phase === "waiting" ||
      parsed.state.phase === "blackout" ||
      parsed.state.phase === "cinematic" ||
      parsed.state.phase === "ready" ||
      parsed.state.phase === "unlocking" ||
      parsed.state.phase === "celebrating" ||
      parsed.state.phase === "freed"
    ) {
      return Object.freeze({ phase: parsed.state.phase });
    }
    return createBeastEncounterState();
  } catch {
    return createBeastEncounterState();
  }
}
