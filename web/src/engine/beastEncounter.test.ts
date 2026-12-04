import { describe, expect, it } from "vitest";
import { MORDIBYTE_POSITION } from "./villageBridge";
import {
  beastEncounterReducer,
  canTriggerBeastEncounter,
  createBeastEncounterState,
  parseBeastEncounterState,
  serializeBeastEncounterState,
} from "./beastEncounter";

describe("Mordibyte encounter", () => {
  it("starts only after the bridge is built and the player reaches Mordibyte", () => {
    expect(canTriggerBeastEncounter(MORDIBYTE_POSITION, 22, true, false)).toBe(
      true,
    );
    expect(canTriggerBeastEncounter(MORDIBYTE_POSITION, 22, false, false)).toBe(
      false,
    );
    expect(canTriggerBeastEncounter(MORDIBYTE_POSITION, 22, true, true)).toBe(
      false,
    );
    expect(
      canTriggerBeastEncounter(
        { x: MORDIBYTE_POSITION.x + 300, y: MORDIBYTE_POSITION.y },
        22,
        true,
        false,
      ),
    ).toBe(false);
  });

  it("moves from waiting to a persistent blackout", () => {
    const state = beastEncounterReducer(createBeastEncounterState(), {
      type: "trigger",
    });
    expect(state.phase).toBe("blackout");
    expect(parseBeastEncounterState(serializeBeastEncounterState(state))).toEqual(
      state,
    );
  });

  it("recovers safely from corrupt or unsupported saves", () => {
    expect(parseBeastEncounterState("not-json")).toEqual(
      createBeastEncounterState(),
    );
    expect(
      parseBeastEncounterState(
        JSON.stringify({ version: 9, state: { phase: "blackout" } }),
      ),
    ).toEqual(createBeastEncounterState());
  });
});
