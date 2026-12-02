import { describe, expect, it } from "vitest";
import {
  FIFTH_THREAD_EMAIL_IDS,
  createFifthThreadState,
  fifthThreadReducer,
  parseFifthThreadState,
  serializeFifthThreadState,
  type EmailClassification,
  type FifthThreadState,
} from "./fifthThread";

const correctAnswers: readonly EmailClassification[] = [
  "legitimate",
  "suspicious",
  "legitimate",
  "suspicious",
  "suspicious",
];

function startReview(): FifthThreadState {
  return fifthThreadReducer(createFifthThreadState(), { type: "start" });
}

describe("fifth thread phishing review", () => {
  it("keeps the current email active after a wrong classification", () => {
    const state = fifthThreadReducer(startReview(), {
      type: "classify",
      classification: "suspicious",
    });
    expect(state.currentIndex).toBe(0);
    expect(state.completedEmailIds).toEqual([]);
    expect(state.feedback).toMatchObject({ correct: false });
    expect(fifthThreadReducer(state, { type: "advance" })).toBe(state);
    expect(
      fifthThreadReducer(state, { type: "retry" }).feedback,
    ).toBeUndefined();
  });

  it("requires all five correct decisions before restoring the thread", () => {
    let state = startReview();
    correctAnswers.forEach((classification, index) => {
      state = fifthThreadReducer(state, { type: "classify", classification });
      expect(state.feedback).toMatchObject({ correct: true });
      state = fifthThreadReducer(state, { type: "advance" });
      expect(state.completedEmailIds).toEqual(
        FIFTH_THREAD_EMAIL_IDS.slice(0, index + 1),
      );
    });
    expect(state).toMatchObject({ phase: "complete", restoredThreads: 1 });
  });

  it("round-trips valid progress and rejects fabricated completion", () => {
    let state = startReview();
    state = fifthThreadReducer(state, {
      type: "classify",
      classification: "legitimate",
    });
    state = fifthThreadReducer(state, { type: "advance" });
    expect(
      parseFifthThreadState(serializeFifthThreadState(state)),
    ).toMatchObject({
      phase: "review",
      currentIndex: 1,
      completedEmailIds: ["telenodo-receipt"],
      restoredThreads: 0,
    });
    const fabricated = JSON.stringify({
      version: 1,
      state: { phase: "complete", restoredThreads: 1, completedEmailIds: [] },
    });
    expect(parseFifthThreadState(fabricated)).toEqual(createFifthThreadState());
  });

  it("recovers from corrupt storage", () => {
    expect(parseFifthThreadState("not-json")).toEqual(createFifthThreadState());
  });
});
