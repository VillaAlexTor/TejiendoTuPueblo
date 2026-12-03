import { describe, expect, it } from "vitest";
import {
  createFourthPieceState,
  fourthPieceReducer,
  parseFourthPieceState,
  serializeFourthPieceState,
  type FourthPieceState,
} from "./fourthPiece";

function reachMfa(): FourthPieceState {
  let state = fourthPieceReducer(createFourthPieceState(), { type: "start" });
  state = fourthPieceReducer(state, {
    type: "toggle-account",
    accountId: "school-cloud",
  });
  state = fourthPieceReducer(state, {
    type: "toggle-account",
    accountId: "telenodo",
  });
  state = fourthPieceReducer(state, { type: "submit-audit" });
  for (const wordId of ["comet", "lantern", "pebble", "velvet"] as const) {
    state = fourthPieceReducer(state, { type: "toggle-word", wordId });
  }
  return fourthPieceReducer(state, { type: "submit-passphrase" });
}

describe("fourth puzzle piece password vault", () => {
  it("requires the exact reused accounts in the audit", () => {
    let state = fourthPieceReducer(createFourthPieceState(), { type: "start" });
    state = fourthPieceReducer(state, {
      type: "toggle-account",
      accountId: "banco-marea",
    });
    expect(fourthPieceReducer(state, { type: "submit-audit" })).toMatchObject({
      phase: "audit",
      status: "audit-incorrect",
    });
  });

  it("rejects personal words even when four words were selected", () => {
    let state = fourthPieceReducer(createFourthPieceState(), { type: "start" });
    for (const accountId of ["school-cloud", "telenodo"] as const)
      state = fourthPieceReducer(state, { type: "toggle-account", accountId });
    state = fourthPieceReducer(state, { type: "submit-audit" });
    for (const wordId of ["comet", "lantern", "pebble", "mara"] as const)
      state = fourthPieceReducer(state, { type: "toggle-word", wordId });
    expect(
      fourthPieceReducer(state, { type: "submit-passphrase" }),
    ).toMatchObject({ phase: "passphrase", status: "passphrase-personal" });
  });

  it("requires both the training code and separate recovery storage", () => {
    let state = reachMfa();
    state = fourthPieceReducer(state, {
      type: "set-mfa-code",
      value: "482731",
    });
    state = fourthPieceReducer(state, {
      type: "choose-recovery",
      option: "gallery",
    });
    expect(fourthPieceReducer(state, { type: "submit-mfa" })).toMatchObject({
      phase: "mfa",
      status: "recovery-unsafe",
    });
    state = fourthPieceReducer(state, {
      type: "choose-recovery",
      option: "sealed-copy",
    });
    expect(fourthPieceReducer(state, { type: "submit-mfa" })).toMatchObject({
      phase: "complete",
      recoveredPieces: 1,
    });
  });

  it("round-trips progress without persisting the entered MFA code", () => {
    let state = reachMfa();
    state = fourthPieceReducer(state, {
      type: "set-mfa-code",
      value: "482731",
    });
    const restored = parseFourthPieceState(serializeFourthPieceState(state));
    expect(restored).toMatchObject({ phase: "mfa", mfaCode: "" });
    expect(parseFourthPieceState("not-json")).toEqual(createFourthPieceState());
  });
});
