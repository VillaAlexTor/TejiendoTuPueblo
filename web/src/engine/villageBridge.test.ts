import { describe, expect, it } from "vitest";
import {
  BRIDGE_ANCHOR_COUNT,
  BEAST_ENCOUNTER_TRIGGER,
  BRIDGE_CENTER_X,
  BRIDGE_LENGTH,
  BRIDGE_PLANK_COUNT,
  BRIDGE_SAFE_SURFACE,
  BRIDGE_THREAD_COUNT,
  BRIDGE_WORKSITE,
  MORDIBYTE_POSITION,
  canOpenVillageBridge,
  createVillageBridgeState,
  parseVillageBridgeState,
  serializeVillageBridgeState,
  villageBridgeReducer,
} from "./villageBridge";

function completeBridge() {
  let state = createVillageBridgeState();
  for (let index = 0; index < BRIDGE_ANCHOR_COUNT; index += 1) {
    state = villageBridgeReducer(state, { type: "install-anchor", index });
  }
  for (let index = 0; index < BRIDGE_THREAD_COUNT; index += 1) {
    state = villageBridgeReducer(state, { type: "weave-thread", index });
  }
  for (let index = 0; index < BRIDGE_PLANK_COUNT; index += 1) {
    state = villageBridgeReducer(state, { type: "secure-plank", index });
  }
  return state;
}

describe("village bridge construction", () => {
  it("aligns the worksite, crossing, and encounter away from the old dock", () => {
    expect(BRIDGE_WORKSITE.x).toBe(BRIDGE_CENTER_X);
    expect(BRIDGE_SAFE_SURFACE.x).toBe(BRIDGE_CENTER_X);
    expect(BEAST_ENCOUNTER_TRIGGER.x).toBe(BRIDGE_CENTER_X);
    expect(MORDIBYTE_POSITION.x).toBe(BRIDGE_CENTER_X);
    expect(
      BRIDGE_SAFE_SURFACE.x - BRIDGE_SAFE_SURFACE.width / 2,
    ).toBeGreaterThan(500);
  });

  it("creates a long crossing with the collapse trigger at its midpoint", () => {
    expect(BRIDGE_LENGTH).toBeGreaterThanOrEqual(1800);
    expect(BRIDGE_SAFE_SURFACE.height).toBe(BRIDGE_LENGTH);
    expect(BEAST_ENCOUNTER_TRIGGER.y).toBe(BRIDGE_SAFE_SURFACE.y);
    expect(MORDIBYTE_POSITION.y).toBeGreaterThan(
      BRIDGE_SAFE_SURFACE.y + BRIDGE_SAFE_SURFACE.height / 2,
    );
  });

  it("opens only at the waterfront worksite after the hammer is ready", () => {
    expect(canOpenVillageBridge(BRIDGE_WORKSITE, 22, true)).toBe(true);
    expect(canOpenVillageBridge(BRIDGE_WORKSITE, 22, false)).toBe(false);
    expect(
      canOpenVillageBridge(
        { x: BRIDGE_WORKSITE.x + 200, y: BRIDGE_WORKSITE.y },
        22,
        true,
      ),
    ).toBe(false);
  });

  it("requires anchors, then threads, then the deck", () => {
    let state = createVillageBridgeState();
    state = villageBridgeReducer(state, { type: "weave-thread", index: 0 });
    expect(state.phase).toBe("anchors");
    expect(state.threads[0]).toBe(false);

    for (let index = 0; index < BRIDGE_ANCHOR_COUNT; index += 1) {
      state = villageBridgeReducer(state, { type: "install-anchor", index });
    }
    expect(state.phase).toBe("threads");
  });

  it("completes only when every construction target is secured", () => {
    const state = completeBridge();
    expect(state.phase).toBe("complete");
    expect(state.anchors.every(Boolean)).toBe(true);
    expect(state.threads.every(Boolean)).toBe(true);
    expect(state.planks.every(Boolean)).toBe(true);
  });

  it("round-trips progress and derives phase instead of trusting storage", () => {
    let state = createVillageBridgeState();
    state = villageBridgeReducer(state, { type: "install-anchor", index: 0 });
    expect(parseVillageBridgeState(serializeVillageBridgeState(state))).toEqual(
      state,
    );
    expect(
      parseVillageBridgeState(
        JSON.stringify({
          version: 1,
          state: {
            phase: "complete",
            anchors: [true, false, false, false],
            threads: Array(8).fill(true),
            planks: Array(6).fill(true),
          },
        }),
      ).phase,
    ).toBe("anchors");
  });
});
