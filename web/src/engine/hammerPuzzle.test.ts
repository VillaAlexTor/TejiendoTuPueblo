import { describe, expect, it } from "vitest";
import { PLAZA_CENTER } from "./navigation";
import {
  HAMMER_PIECE_IDS,
  HAMMER_SLOT_ORDER,
  canOpenHammerPuzzle,
  createHammerPuzzleState,
  hammerPuzzleReducer,
  parseHammerPuzzleState,
  serializeHammerPuzzleState,
} from "./hammerPuzzle";

describe("plaza hammer puzzle", () => {
  it("opens only when available and the player reaches the plaza center", () => {
    expect(canOpenHammerPuzzle(PLAZA_CENTER, 22, true)).toBe(true);
    expect(canOpenHammerPuzzle(PLAZA_CENTER, 22, false)).toBe(false);
    expect(
      canOpenHammerPuzzle({ x: PLAZA_CENTER.x + 200, y: PLAZA_CENTER.y }, 22, true),
    ).toBe(false);
  });

  it("rejects a selected piece in the wrong slot", () => {
    let state = hammerPuzzleReducer(createHammerPuzzleState(), {
      type: "select-piece",
      piece: "pommel",
    });
    state = hammerPuzzleReducer(state, { type: "place-selected", slot: 0 });
    expect(state).toMatchObject({ phase: "assemble", status: "wrong-slot" });
    expect(state.slots.every((piece) => piece === null)).toBe(true);
  });

  it("lets a placed piece return to the tray", () => {
    let state = hammerPuzzleReducer(createHammerPuzzleState(), {
      type: "select-piece",
      piece: HAMMER_SLOT_ORDER[0],
    });
    state = hammerPuzzleReducer(state, { type: "place-selected", slot: 0 });
    state = hammerPuzzleReducer(state, { type: "remove-piece", slot: 0 });
    expect(state.slots[0]).toBeNull();
    expect(state.selectedPiece).toBe(HAMMER_SLOT_ORDER[0]);
  });

  it("forges the hammer only after all eight correct placements", () => {
    let state = createHammerPuzzleState();
    HAMMER_SLOT_ORDER.forEach((piece, slot) => {
      state = hammerPuzzleReducer(state, { type: "select-piece", piece });
      state = hammerPuzzleReducer(state, { type: "place-selected", slot });
    });
    expect(state).toMatchObject({ phase: "complete", status: "idle" });
    expect(state.slots).toEqual(HAMMER_SLOT_ORDER);
  });

  it("round-trips progress and ignores forged or duplicated placements", () => {
    let state = createHammerPuzzleState();
    for (let slot = 0; slot < 3; slot += 1) {
      const piece = HAMMER_SLOT_ORDER[slot];
      state = hammerPuzzleReducer(state, { type: "select-piece", piece });
      state = hammerPuzzleReducer(state, { type: "place-selected", slot });
    }
    expect(parseHammerPuzzleState(serializeHammerPuzzleState(state))).toEqual(state);
    expect(
      parseHammerPuzzleState(
        JSON.stringify({
          version: 1,
          state: { phase: "complete", slots: HAMMER_PIECE_IDS },
        }),
      ).phase,
    ).toBe("assemble");
  });
});
