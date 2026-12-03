import { describe, expect, it } from "vitest";
import {
  createSeventhPieceState,
  parseSeventhPieceState,
  serializeSeventhPieceState,
  seventhPieceReducer,
  type SeventhPieceState,
} from "./seventhPiece";

function reachContainment(): SeventhPieceState {
  let state = seventhPieceReducer(createSeventhPieceState(), { type: "start" });
  for (const evidence of ["unknown-device", "recovery-change"] as const) {
    state = seventhPieceReducer(state, {
      type: "toggle-session-evidence",
      evidence,
    });
  }
  return seventhPieceReducer(state, { type: "submit-session" });
}

function reachVerification(): SeventhPieceState {
  let state = reachContainment();
  for (const action of [
    "sign-out-unknown",
    "unique-password",
    "restore-recovery",
  ] as const) {
    state = seventhPieceReducer(state, {
      type: "toggle-containment-action",
      action,
    });
  }
  return seventhPieceReducer(state, { type: "submit-containment" });
}

describe("seventh piece account recovery mission", () => {
  it("does not treat a different location as proof by itself", () => {
    let state = seventhPieceReducer(createSeventhPieceState(), { type: "start" });
    for (const evidence of ["different-location", "recent-time"] as const) {
      state = seventhPieceReducer(state, {
        type: "toggle-session-evidence",
        evidence,
      });
    }
    expect(seventhPieceReducer(state, { type: "submit-session" })).toMatchObject({
      phase: "session",
      status: "session-incorrect",
    });
  });

  it("requires the unknown device and changed recovery setting together", () => {
    expect(reachContainment()).toMatchObject({ phase: "contain", status: "idle" });
  });

  it("rejects waiting or trusting the location as containment", () => {
    let state = reachContainment();
    for (const action of [
      "sign-out-unknown",
      "wait-and-watch",
      "trust-location",
    ] as const) {
      state = seventhPieceReducer(state, {
        type: "toggle-containment-action",
        action,
      });
    }
    expect(
      seventhPieceReducer(state, { type: "submit-containment" }),
    ).toMatchObject({ phase: "contain", status: "contain-unsafe" });
  });

  it("awards the piece only after verifying account control", () => {
    let state = reachVerification();
    for (const proof of ["unknown-session-gone", "recovery-restored"] as const) {
      state = seventhPieceReducer(state, {
        type: "toggle-recovery-proof",
        proof,
      });
    }
    expect(
      seventhPieceReducer(state, { type: "submit-verification" }),
    ).toMatchObject({ phase: "complete", recoveredPieces: 1 });
  });

  it("round-trips valid progress and rejects forged completion", () => {
    const state = reachVerification();
    expect(parseSeventhPieceState(serializeSeventhPieceState(state))).toEqual(
      state,
    );
    expect(
      parseSeventhPieceState(
        JSON.stringify({
          version: 1,
          state: { phase: "complete", recoveredPieces: 1 },
        }),
      ),
    ).toEqual(createSeventhPieceState());
  });
});
