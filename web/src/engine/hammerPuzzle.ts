import { PLAZA_CENTER, type Point } from "./navigation";

export const HAMMER_PUZZLE_SAVE_VERSION = 1;
export const HAMMER_PUZZLE_PICKUP_RADIUS = 30;
export const HAMMER_PUZZLE_POSITION: Point = Object.freeze({
  x: PLAZA_CENTER.x,
  y: PLAZA_CENTER.y,
});

export const HAMMER_PIECE_IDS = [
  "head-left",
  "head-center",
  "head-right",
  "claw",
  "collar",
  "handle-upper",
  "handle-lower",
  "pommel",
] as const;

export type HammerPieceId = (typeof HAMMER_PIECE_IDS)[number];
export type HammerPuzzlePhase = "assemble" | "complete";
export type HammerPuzzleStatus = "idle" | "select-piece" | "wrong-slot";

export type HammerPuzzleState = Readonly<{
  phase: HammerPuzzlePhase;
  selectedPiece?: HammerPieceId;
  slots: readonly (HammerPieceId | null)[];
  status: HammerPuzzleStatus;
}>;

export type HammerPuzzleAction =
  | Readonly<{ type: "select-piece"; piece: HammerPieceId }>
  | Readonly<{ type: "place-selected"; slot: number }>
  | Readonly<{ type: "remove-piece"; slot: number }>
  | Readonly<{ type: "restart" }>;

export const HAMMER_SLOT_ORDER: readonly HammerPieceId[] = Object.freeze([
  "claw",
  "head-left",
  "head-center",
  "head-right",
  "collar",
  "handle-upper",
  "handle-lower",
  "pommel",
]);

export function createHammerPuzzleState(): HammerPuzzleState {
  return {
    phase: "assemble",
    slots: Array.from({ length: HAMMER_SLOT_ORDER.length }, () => null),
    status: "idle",
  };
}

export function hammerPuzzleReducer(
  state: HammerPuzzleState,
  action: HammerPuzzleAction,
): HammerPuzzleState {
  if (action.type === "restart") return createHammerPuzzleState();
  if (state.phase === "complete") return state;
  if (action.type === "select-piece") {
    if (state.slots.includes(action.piece)) return state;
    return { ...state, selectedPiece: action.piece, status: "idle" };
  }
  if (action.type === "remove-piece") {
    if (action.slot < 0 || action.slot >= state.slots.length) return state;
    const piece = state.slots[action.slot];
    if (!piece) return state;
    const slots = [...state.slots];
    slots[action.slot] = null;
    return { ...state, slots, selectedPiece: piece, status: "idle" };
  }
  if (action.type === "place-selected") {
    if (!state.selectedPiece) return { ...state, status: "select-piece" };
    if (
      action.slot < 0 ||
      action.slot >= HAMMER_SLOT_ORDER.length ||
      state.slots[action.slot] !== null
    ) {
      return state;
    }
    if (HAMMER_SLOT_ORDER[action.slot] !== state.selectedPiece) {
      return { ...state, status: "wrong-slot" };
    }
    const slots = [...state.slots];
    slots[action.slot] = state.selectedPiece;
    const complete = slots.every((piece) => piece !== null);
    return {
      phase: complete ? "complete" : "assemble",
      slots,
      status: "idle",
    };
  }
  return state;
}

export function touchesHammerPuzzle(
  player: Point,
  playerRadius: number,
): boolean {
  const dx = player.x - HAMMER_PUZZLE_POSITION.x;
  const dy = player.y - HAMMER_PUZZLE_POSITION.y;
  const contactDistance = playerRadius + HAMMER_PUZZLE_PICKUP_RADIUS;
  return dx * dx + dy * dy <= contactDistance * contactDistance;
}

export function canOpenHammerPuzzle(
  player: Point,
  playerRadius: number,
  available: boolean,
): boolean {
  return available && touchesHammerPuzzle(player, playerRadius);
}

function isPiece(value: unknown): value is HammerPieceId {
  return HAMMER_PIECE_IDS.includes(value as HammerPieceId);
}

export function serializeHammerPuzzleState(state: HammerPuzzleState): string {
  return JSON.stringify({ version: HAMMER_PUZZLE_SAVE_VERSION, state });
}

export function parseHammerPuzzleState(value: string | null): HammerPuzzleState {
  if (!value) return createHammerPuzzleState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Record<string, unknown>;
    };
    if (parsed.version !== HAMMER_PUZZLE_SAVE_VERSION || !parsed.state) {
      return createHammerPuzzleState();
    }
    const rawSlots = Array.isArray(parsed.state.slots)
      ? parsed.state.slots
      : [];
    const slots = HAMMER_SLOT_ORDER.map((expected, index) =>
      rawSlots[index] === expected && isPiece(rawSlots[index])
        ? expected
        : null,
    );
    const complete = slots.every((piece) => piece !== null);
    const selectedPiece = isPiece(parsed.state.selectedPiece) &&
      !slots.includes(parsed.state.selectedPiece)
      ? parsed.state.selectedPiece
      : undefined;
    return {
      phase: complete ? "complete" : "assemble",
      selectedPiece,
      slots,
      status: "idle",
    };
  } catch {
    return createHammerPuzzleState();
  }
}
