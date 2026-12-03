import { describe, expect, it } from "vitest";
import {
  createFifthPieceState,
  fifthPieceReducer,
  parseFifthPieceState,
  serializeFifthPieceState,
  type FifthPieceState,
} from "./fifthPiece";

function reachCertificate(): FifthPieceState {
  let state = fifthPieceReducer(createFifthPieceState(), { type: "start" });
  state = fifthPieceReducer(state, {
    type: "choose-connection",
    option: "verified-https",
  });
  return fifthPieceReducer(state, { type: "submit-address" });
}

function reachRepair(): FifthPieceState {
  let state = reachCertificate();
  for (const evidence of ["hostname", "validity", "issuer"] as const) {
    state = fifthPieceReducer(state, { type: "toggle-evidence", evidence });
  }
  state = fifthPieceReducer(state, { type: "submit-certificate" });
  state = fifthPieceReducer(state, {
    type: "choose-downgrade",
    action: "cancel-report",
  });
  return fifthPieceReducer(state, { type: "submit-downgrade" });
}

describe("fifth puzzle piece secure connection relay", () => {
  it("rejects HTTP and an HTTPS lookalike domain", () => {
    let state = fifthPieceReducer(createFifthPieceState(), { type: "start" });
    state = fifthPieceReducer(state, {
      type: "choose-connection",
      option: "plain-http",
    });
    expect(fifthPieceReducer(state, { type: "submit-address" })).toMatchObject({
      phase: "address",
      status: "address-unsafe",
    });
    state = fifthPieceReducer(state, {
      type: "choose-connection",
      option: "lookalike-https",
    });
    expect(fifthPieceReducer(state, { type: "submit-address" })).toMatchObject({
      phase: "address",
      status: "address-unsafe",
    });
  });

  it("requires hostname, validity, and issuer evidence", () => {
    let state = reachCertificate();
    for (const evidence of ["hostname", "validity", "padlock-color"] as const) {
      state = fifthPieceReducer(state, { type: "toggle-evidence", evidence });
    }
    expect(
      fifthPieceReducer(state, { type: "submit-certificate" }),
    ).toMatchObject({ phase: "certificate", status: "certificate-incorrect" });
  });

  it("stops an HTTPS page from posting credentials over HTTP", () => {
    let state = reachCertificate();
    for (const evidence of ["hostname", "validity", "issuer"] as const) {
      state = fifthPieceReducer(state, { type: "toggle-evidence", evidence });
    }
    state = fifthPieceReducer(state, { type: "submit-certificate" });
    state = fifthPieceReducer(state, {
      type: "choose-downgrade",
      action: "remove-password",
    });
    expect(
      fifthPieceReducer(state, { type: "submit-downgrade" }),
    ).toMatchObject({ phase: "downgrade", status: "downgrade-unsafe" });
  });

  it("requires both redirect enforcement and HSTS to recover the piece", () => {
    let state = reachRepair();
    for (const fix of ["force-https", "hsts"] as const) {
      state = fifthPieceReducer(state, { type: "toggle-fix", fix });
    }
    expect(fifthPieceReducer(state, { type: "submit-repair" })).toMatchObject({
      phase: "complete",
      recoveredPieces: 1,
    });
  });

  it("round-trips valid progress and rejects forged completion", () => {
    const state = reachRepair();
    expect(parseFifthPieceState(serializeFifthPieceState(state))).toEqual(state);
    expect(
      parseFifthPieceState(
        JSON.stringify({
          version: 1,
          state: { phase: "complete", recoveredPieces: 1 },
        }),
      ),
    ).toEqual(createFifthPieceState());
  });
});
