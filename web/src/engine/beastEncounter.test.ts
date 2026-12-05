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

  it("advances through blackout, cinematic, and confrontation", () => {
    const blackout = beastEncounterReducer(createBeastEncounterState(), {
      type: "trigger",
    });
    const cinematic = beastEncounterReducer(blackout, {
      type: "blackout-complete",
    });
    const ready = beastEncounterReducer(cinematic, {
      type: "cinematic-complete",
    });

    expect(blackout.phase).toBe("blackout");
    expect(cinematic.phase).toBe("cinematic");
    expect(ready.phase).toBe("ready");
    expect(
      parseBeastEncounterState(serializeBeastEncounterState(ready)),
    ).toEqual(ready);
  });

  it("replays only from the ready confrontation", () => {
    const ready = Object.freeze({ phase: "ready" as const });
    expect(
      beastEncounterReducer(ready, { type: "replay-cinematic" }).phase,
    ).toBe("cinematic");
    expect(
      beastEncounterReducer(createBeastEncounterState(), {
        type: "replay-cinematic",
      }),
    ).toEqual(createBeastEncounterState());
  });

  it("enters the arena by choice, resumes there, and can return to the entrance", () => {
    const waiting = createBeastEncounterState();
    expect(beastEncounterReducer(waiting, { type: "enter-arena" })).toBe(
      waiting,
    );
    const arena = beastEncounterReducer(
      { phase: "ready" },
      { type: "enter-arena" },
    );
    expect(arena.phase).toBe("arena");
    const resumed = parseBeastEncounterState(
      serializeBeastEncounterState(arena),
    );
    expect(resumed).toEqual(arena);
    expect(beastEncounterReducer(resumed, { type: "leave-arena" }).phase).toBe(
      "ready",
    );
  });

  it("migrates the old permanent blackout into the cinematic", () => {
    expect(
      parseBeastEncounterState(
        JSON.stringify({ version: 1, state: { phase: "blackout" } }),
      ),
    ).toEqual({ phase: "cinematic" });
  });

  it("only opens the village lock after the final film, persists it, and cannot open it twice", () => {
    const action = {
      type: "exchange",
      action: { type: "unlock-village" },
    } as const;
    const film = {
      phase: "arena",
      exchange: { beat: "restore", bossLives: 0, heroLives: 1 },
    } as const;
    expect(beastEncounterReducer(film, action)).toBe(film);
    const earned = beastEncounterReducer(film, {
      type: "exchange",
      action: { type: "clip-ended", clip: "restore" },
    });
    const opening = beastEncounterReducer(earned, action);
    expect(opening).toEqual({ phase: "unlocking" });
    expect(beastEncounterReducer(opening, action)).toBe(opening);
    expect(beastEncounterReducer(opening, { type: "return-to-village" })).toBe(
      opening,
    );
    const crowd = beastEncounterReducer(opening, { type: "lock-opened" });
    expect(crowd).toEqual({ phase: "celebrating" });
    expect(beastEncounterReducer(crowd, { type: "lock-opened" })).toBe(crowd);
    const freed = beastEncounterReducer(crowd, { type: "return-to-village" });
    expect(freed).toEqual({ phase: "freed" });
    expect(
      parseBeastEncounterState(serializeBeastEncounterState(freed)),
    ).toEqual(freed);
    expect(beastEncounterReducer(freed, action)).toBe(freed);
    expect(beastEncounterReducer(freed, { type: "trigger" })).toBe(freed);
    expect(beastEncounterReducer(freed, { type: "enter-arena" })).toBe(freed);
  });

  it("resumes each ending checkpoint and preserves wins saved before the fifth clip", () => {
    for (const phase of ["unlocking", "celebrating", "freed"] as const) {
      expect(
        parseBeastEncounterState(serializeBeastEncounterState({ phase })),
      ).toEqual({ phase });
    }
    expect(
      parseBeastEncounterState('{"version":2,"state":{"phase":"freed"}}'),
    ).toEqual({ phase: "freed" });
    const waiting = createBeastEncounterState();
    expect(beastEncounterReducer(waiting, { type: "return-to-village" })).toBe(
      waiting,
    );
    expect(beastEncounterReducer(waiting, { type: "lock-opened" })).toBe(
      waiting,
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
