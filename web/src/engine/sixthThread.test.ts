import { describe, expect, it } from "vitest";
import {
  createSixthThreadState,
  parseSixthThreadState,
  serializeSixthThreadState,
  sixthThreadReducer,
} from "./sixthThread";

describe("sixth thread transfer verification", () => {
  it("does not restore the thread when the player sends without verifying", () => {
    const request = sixthThreadReducer(createSixthThreadState(), {
      type: "start",
    });
    const sent = sixthThreadReducer(request, {
      type: "decide",
      decision: "send",
    });
    expect(sent).toMatchObject({
      phase: "request",
      feedback: "sent-without-verifying",
      restoredThreads: 0,
    });
  });

  it("restores the thread only after verification and account protection", () => {
    let state = sixthThreadReducer(createSixthThreadState(), { type: "start" });
    state = sixthThreadReducer(state, { type: "inspect-contact" });
    state = sixthThreadReducer(state, { type: "inspect-payment" });
    state = sixthThreadReducer(state, { type: "decide", decision: "verify" });
    expect(state.phase).toBe("verification");
    state = sixthThreadReducer(state, { type: "protect-account" });
    expect(state).toMatchObject({ phase: "complete", restoredThreads: 1 });
  });

  it("round-trips valid progress and rejects corrupt storage", () => {
    let state = sixthThreadReducer(createSixthThreadState(), { type: "start" });
    state = sixthThreadReducer(state, { type: "inspect-contact" });
    expect(parseSixthThreadState(serializeSixthThreadState(state))).toEqual(
      state,
    );
    expect(parseSixthThreadState("not-json")).toEqual(createSixthThreadState());
  });
});
