import { describe, expect, it } from "vitest";
import {
  createSeventhThreadState,
  parseSeventhThreadState,
  serializeSeventhThreadState,
  seventhThreadReducer,
  type SeventhThreadState,
} from "./seventhThread";

function reachPayment(): SeventhThreadState {
  let state = seventhThreadReducer(createSeventhThreadState(), { type: "start" });
  for (const clue of [
    "raised-corner",
    "second-adhesive",
    "covered-original",
  ] as const) {
    state = seventhThreadReducer(state, { type: "toggle-stall-clue", clue });
  }
  return seventhThreadReducer(state, { type: "submit-stall" });
}

function reachDecision(): SeventhThreadState {
  let state = reachPayment();
  for (const evidence of [
    "recipient-mismatch",
    "merchant-code-mismatch",
  ] as const) {
    state = seventhThreadReducer(state, {
      type: "toggle-payment-evidence",
      evidence,
    });
  }
  return seventhThreadReducer(state, { type: "submit-payment" });
}

describe("seventh thread QR payment mission", () => {
  it("rejects harmless market details as tampering evidence", () => {
    let state = seventhThreadReducer(createSeventhThreadState(), { type: "start" });
    for (const clue of [
      "raised-corner",
      "second-adhesive",
      "clean-counter",
    ] as const) {
      state = seventhThreadReducer(state, { type: "toggle-stall-clue", clue });
    }
    expect(seventhThreadReducer(state, { type: "submit-stall" })).toMatchObject({
      phase: "stall",
      status: "stall-incorrect",
    });
  });

  it("does not accept a matching amount or familiar logo as recipient proof", () => {
    let state = reachPayment();
    for (const evidence of ["amount-match", "logo-present"] as const) {
      state = seventhThreadReducer(state, {
        type: "toggle-payment-evidence",
        evidence,
      });
    }
    expect(seventhThreadReducer(state, { type: "submit-payment" })).toMatchObject({
      phase: "payment",
      status: "payment-incorrect",
    });
  });

  it("restores the thread only after stopping and verifying the QR", () => {
    let state = reachDecision();
    state = seventhThreadReducer(state, {
      type: "choose-decision",
      decision: "stop-verify",
    });
    expect(seventhThreadReducer(state, { type: "submit-decision" })).toMatchObject({
      phase: "complete",
      restoredThreads: 1,
    });
  });

  it("round-trips progress and rejects forged completion", () => {
    const state = reachDecision();
    expect(parseSeventhThreadState(serializeSeventhThreadState(state))).toEqual(state);
    expect(
      parseSeventhThreadState(
        JSON.stringify({
          version: 1,
          state: { phase: "complete", restoredThreads: 1 },
        }),
      ),
    ).toEqual(createSeventhThreadState());
  });
});
