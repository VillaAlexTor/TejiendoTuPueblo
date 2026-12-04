import { describe, expect, it } from "vitest";
import { BEAST_ENCOUNTER_TRIGGER, BRIDGE_SAFE_SURFACE } from "./villageBridge";
import {
  beastEncounterReducer,
  canTriggerBeastEncounter,
  createBeastEncounterState,
  parseBeastEncounterState,
  serializeBeastEncounterState,
} from "./beastEncounter";

describe("Mordibyte encounter", () => {
  it("starts halfway across the completed bridge", () => {
    expect(
      canTriggerBeastEncounter(BEAST_ENCOUNTER_TRIGGER, 22, true, false),
    ).toBe(true);
    expect(
      canTriggerBeastEncounter(BEAST_ENCOUNTER_TRIGGER, 22, false, false),
    ).toBe(false);
    expect(
      canTriggerBeastEncounter(BEAST_ENCOUNTER_TRIGGER, 22, true, true),
    ).toBe(false);
    expect(
      canTriggerBeastEncounter(
        {
          x: BRIDGE_SAFE_SURFACE.x,
          y: BRIDGE_SAFE_SURFACE.y - BRIDGE_SAFE_SURFACE.height / 2 + 300,
        },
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
    expect(
      parseBeastEncounterState(serializeBeastEncounterState(state)),
    ).toEqual(state);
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
