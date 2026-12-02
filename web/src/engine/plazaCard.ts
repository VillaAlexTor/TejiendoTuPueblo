import { PLAZA_CENTER, type Point } from "./navigation";

export const PLAZA_CARD_SAVE_VERSION = 1;
export const PLAZA_CARD_PICKUP_RADIUS = 18;
export const PLAZA_CARD_POSITION: Point = Object.freeze({
  x: PLAZA_CENTER.x,
  y: PLAZA_CENTER.y,
});

export type PlazaCardState = Readonly<{
  collected: boolean;
}>;

export type PlazaCardAction =
  Readonly<{ type: "collect" }> | Readonly<{ type: "restart" }>;

export function createPlazaCardState(): PlazaCardState {
  return { collected: false };
}

export function plazaCardReducer(
  state: PlazaCardState,
  action: PlazaCardAction,
): PlazaCardState {
  if (action.type === "restart") return createPlazaCardState();
  if (action.type === "collect" && !state.collected) {
    return { collected: true };
  }
  return state;
}

export function touchesPlazaCard(player: Point, playerRadius: number): boolean {
  const dx = player.x - PLAZA_CARD_POSITION.x;
  const dy = player.y - PLAZA_CARD_POSITION.y;
  const contactDistance = playerRadius + PLAZA_CARD_PICKUP_RADIUS;
  return dx * dx + dy * dy <= contactDistance * contactDistance;
}

export function canCollectPlazaCard(
  player: Point,
  playerRadius: number,
  available: boolean,
  collected: boolean,
): boolean {
  return available && !collected && touchesPlazaCard(player, playerRadius);
}

export function serializePlazaCardState(state: PlazaCardState): string {
  return JSON.stringify({ version: PLAZA_CARD_SAVE_VERSION, state });
}

export function parsePlazaCardState(value: string | null): PlazaCardState {
  if (!value) return createPlazaCardState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: { collected?: unknown };
    };
    if (parsed.version !== PLAZA_CARD_SAVE_VERSION || !parsed.state) {
      return createPlazaCardState();
    }
    return { collected: parsed.state.collected === true };
  } catch {
    return createPlazaCardState();
  }
}
