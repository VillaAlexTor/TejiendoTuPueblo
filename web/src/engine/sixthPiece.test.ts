import { describe, expect, it } from "vitest";
import {
  createSixthPieceState,
  parseSixthPieceState,
  serializeSixthPieceState,
  sixthPieceReducer,
  type SixthPieceState,
} from "./sixthPiece";

function reachPost(): SixthPieceState {
  let state = sixthPieceReducer(createSixthPieceState(), { type: "start" });
  for (const clue of [
    "house-number",
    "school-badge",
    "trip-note",
    "live-location",
  ] as const) {
    state = sixthPieceReducer(state, { type: "toggle-clue", clue });
  }
  return sixthPieceReducer(state, { type: "submit-photo" });
}

function reachClone(): SixthPieceState {
  let state = reachPost();
  for (const protection of ["crop-background", "remove-location"] as const) {
    state = sixthPieceReducer(state, {
      type: "toggle-protection",
      protection,
    });
  }
  state = sixthPieceReducer(state, {
    type: "choose-audience",
    audience: "trusted-contacts",
  });
  state = sixthPieceReducer(state, {
    type: "choose-timing",
    timing: "after-return",
  });
  return sixthPieceReducer(state, { type: "submit-post" });
}

describe("sixth puzzle piece photo privacy mission", () => {
  it("does not treat harmless scenery as private evidence", () => {
    let state = sixthPieceReducer(createSixthPieceState(), { type: "start" });
    for (const clue of [
      "house-number",
      "school-badge",
      "trip-note",
      "pet",
    ] as const) {
      state = sixthPieceReducer(state, { type: "toggle-clue", clue });
    }
    expect(sixthPieceReducer(state, { type: "submit-photo" })).toMatchObject({
      phase: "photo",
      status: "photo-incorrect",
    });
  });

  it("requires crop, location removal, limited audience, and delayed posting", () => {
    let state = reachPost();
    state = sixthPieceReducer(state, {
      type: "toggle-protection",
      protection: "remove-location",
    });
    state = sixthPieceReducer(state, {
      type: "toggle-protection",
      protection: "keep-original",
    });
    state = sixthPieceReducer(state, {
      type: "choose-audience",
      audience: "trusted-contacts",
    });
    state = sixthPieceReducer(state, {
      type: "choose-timing",
      timing: "after-return",
    });
    expect(sixthPieceReducer(state, { type: "submit-post" })).toMatchObject({
      phase: "post",
      status: "post-unsafe",
    });
  });

  it("does not accept a copied profile photo as clone evidence by itself", () => {
    let state = reachClone();
    for (const evidence of [
      "similar-handle",
      "new-account",
      "same-photo",
    ] as const) {
      state = sixthPieceReducer(state, {
        type: "toggle-clone-evidence",
        evidence,
      });
    }
    state = sixthPieceReducer(state, {
      type: "choose-clone-action",
      action: "report-verify",
    });
    expect(sixthPieceReducer(state, { type: "submit-clone" })).toMatchObject({
      phase: "clone",
      status: "clone-incorrect",
    });
  });

  it("recovers the sixth piece after reporting and independent verification", () => {
    let state = reachClone();
    for (const evidence of [
      "similar-handle",
      "new-account",
      "no-history",
    ] as const) {
      state = sixthPieceReducer(state, {
        type: "toggle-clone-evidence",
        evidence,
      });
    }
    state = sixthPieceReducer(state, {
      type: "choose-clone-action",
      action: "report-verify",
    });
    expect(sixthPieceReducer(state, { type: "submit-clone" })).toMatchObject({
      phase: "complete",
      recoveredPieces: 1,
    });
  });

  it("round-trips valid progress and rejects forged completion", () => {
    const state = reachClone();
    expect(parseSixthPieceState(serializeSixthPieceState(state))).toEqual(state);
    expect(
      parseSixthPieceState(
        JSON.stringify({
          version: 1,
          state: { phase: "complete", recoveredPieces: 1 },
        }),
      ),
    ).toEqual(createSixthPieceState());
  });
});
