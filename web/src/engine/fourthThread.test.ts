import { describe, expect, it } from "vitest";
import {
  createFourthThreadState,
  fourthThreadReducer,
  parseFourthThreadState,
  serializeFourthThreadState,
  verifyFourthThreadRepair,
  type FourthThreadState,
} from "./fourthThread";

function reachRepair(): FourthThreadState {
  let state = fourthThreadReducer(createFourthThreadState(), { type: "start" });
  state = fourthThreadReducer(state, {
    type: "classify",
    incidentId: "exposed-records",
    pillar: "confidentiality",
  });
  state = fourthThreadReducer(state, {
    type: "classify",
    incidentId: "altered-records",
    pillar: "integrity",
  });
  state = fourthThreadReducer(state, {
    type: "classify",
    incidentId: "offline-catalog",
    pillar: "availability",
  });
  return fourthThreadReducer(state, { type: "submit-triage" });
}

describe("fourth thread mission", () => {
  it("requires every CIA incident to be classified correctly", () => {
    const started = fourthThreadReducer(createFourthThreadState(), {
      type: "start",
    });
    const incomplete = fourthThreadReducer(started, { type: "submit-triage" });
    expect(incomplete.status).toBe("classify-every-incident");

    const wrong = fourthThreadReducer(
      {
        ...started,
        classifications: {
          "exposed-records": "availability",
          "altered-records": "integrity",
          "offline-catalog": "confidentiality",
        },
      },
      { type: "submit-triage" },
    );
    expect(wrong.phase).toBe("triage");
    expect(wrong.status).toBe("incorrect-classification");
    expect(reachRepair().phase).toBe("repair");
  });

  it("passes all verification cases only for a parameterized bound query", () => {
    expect(
      verifyFourthThreadRepair("parameterized-query", "bind-values"),
    ).toEqual({
      validLogin: true,
      untrustedInputIsData: true,
      wrongPasswordRejected: true,
    });
    expect(
      verifyFourthThreadRepair("concatenated-query", "bind-values"),
    ).toEqual({
      validLogin: false,
      untrustedInputIsData: false,
      wrongPasswordRejected: true,
    });
  });

  it("awards the fourth thread and second puzzle piece after sealing", () => {
    let state = reachRepair();
    state = fourthThreadReducer(state, {
      type: "choose-query",
      option: "parameterized-query",
    });
    state = fourthThreadReducer(state, {
      type: "choose-values",
      option: "bind-values",
    });
    state = fourthThreadReducer(state, { type: "run-verification" });
    expect(state.phase).toBe("verify");
    state = fourthThreadReducer(state, { type: "seal-archive" });
    expect(state).toMatchObject({
      phase: "complete",
      restoredThreads: 1,
      puzzlePieces: 1,
    });
  });

  it("round-trips valid progress and rejects fabricated completion", () => {
    const repair = reachRepair();
    expect(parseFourthThreadState(serializeFourthThreadState(repair))).toEqual(
      repair,
    );
    const fabricated = JSON.stringify({
      version: 1,
      state: { ...createFourthThreadState(), phase: "complete", restoredThreads: 1 },
    });
    expect(parseFourthThreadState(fabricated)).toEqual(
      createFourthThreadState(),
    );
  });

  it("recovers safely from corrupt storage", () => {
    expect(parseFourthThreadState("not-json")).toEqual(createFourthThreadState());
  });
});
