import { describe, expect, it } from "vitest";
import {
  createThirdThreadState,
  parseThirdThreadState,
  serializeThirdThreadState,
  thirdThreadReducer,
} from "./thirdThread";

function startChallenge() {
  return thirdThreadReducer(createThirdThreadState(), { type: "start" });
}

describe("third thread challenge", () => {
  it("starts with the elder's story and no rewards", () => {
    expect(createThirdThreadState()).toMatchObject({
      phase: "story",
      restoredThreads: 0,
      puzzlePieces: 0,
    });
  });

  it("requires a candidate before comparing hashes", () => {
    const compared = thirdThreadReducer(startChallenge(), {
      type: "compare-hash",
    });
    expect(compared.status).toBe("choose-candidate");
  });

  it("records a mismatch without awarding progress", () => {
    const selected = thirdThreadReducer(startChallenge(), {
      type: "select-candidate",
      candidateId: "long-passphrase",
    });
    const compared = thirdThreadReducer(selected, { type: "compare-hash" });

    expect(compared.phase).toBe("challenge");
    expect(compared.status).toBe("mismatch");
    expect(compared.attemptedCandidates).toEqual(["long-passphrase"]);
    expect(compared.puzzlePieces).toBe(0);
  });

  it("awards exactly one thread and one puzzle piece for the matching hash", () => {
    const selected = thirdThreadReducer(startChallenge(), {
      type: "select-candidate",
      candidateId: "beast-year",
    });
    const completed = thirdThreadReducer(selected, { type: "compare-hash" });

    expect(completed.phase).toBe("complete");
    expect(completed.restoredThreads).toBe(1);
    expect(completed.puzzlePieces).toBe(1);
  });

  it("round-trips completed progress", () => {
    const selected = thirdThreadReducer(startChallenge(), {
      type: "select-candidate",
      candidateId: "beast-year",
    });
    const completed = thirdThreadReducer(selected, { type: "compare-hash" });
    expect(parseThirdThreadState(serializeThirdThreadState(completed))).toEqual(
      completed,
    );
  });

  it("resets corrupt or incomplete completion data", () => {
    expect(parseThirdThreadState("not-json")).toEqual(createThirdThreadState());
    expect(
      parseThirdThreadState(
        JSON.stringify({
          version: 1,
          state: { ...createThirdThreadState(), phase: "complete" },
        }),
      ).phase,
    ).toBe("story");
  });
});
