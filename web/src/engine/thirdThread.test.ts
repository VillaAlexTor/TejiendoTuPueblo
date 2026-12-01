import { describe, expect, it } from "vitest";
import {
  THIRD_THREAD_TARGET_CANDIDATE,
  THIRD_THREAD_TARGET_HASH,
  createThirdThreadState,
  hashThirdThreadCandidate,
  parseThirdThreadState,
  serializeThirdThreadState,
  sha256,
  thirdThreadReducer,
} from "./thirdThread";

function startChallenge() {
  return thirdThreadReducer(createThirdThreadState(), { type: "start" });
}

async function matchCandidate() {
  const edited = thirdThreadReducer(startChallenge(), {
    type: "edit-candidate",
    value: THIRD_THREAD_TARGET_CANDIDATE,
  });
  return thirdThreadReducer(edited, {
    type: "compare-hash",
    candidate: THIRD_THREAD_TARGET_CANDIDATE,
    hash: await hashThirdThreadCandidate(THIRD_THREAD_TARGET_CANDIDATE),
  });
}

async function completeChallenge() {
  const matched = await matchCandidate();
  const withSlowHash = thirdThreadReducer(matched, {
    type: "toggle-defense",
    defenseId: "slow-hash",
  });
  const protectedState = thirdThreadReducer(withSlowHash, {
    type: "toggle-defense",
    defenseId: "unique-passphrase",
  });
  return thirdThreadReducer(protectedState, { type: "submit-defense" });
}

describe("third thread challenge", () => {
  it("starts with the elder's story and no rewards", () => {
    expect(createThirdThreadState()).toMatchObject({
      phase: "story",
      restoredThreads: 0,
      puzzlePieces: 0,
    });
  });

  it("computes the captured SHA-256 value from salt:candidate", async () => {
    await expect(sha256("abc")).resolves.toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
    await expect(
      hashThirdThreadCandidate(THIRD_THREAD_TARGET_CANDIDATE),
    ).resolves.toBe(THIRD_THREAD_TARGET_HASH);
  });

  it("requires the player to type a candidate", () => {
    const compared = thirdThreadReducer(startChallenge(), {
      type: "compare-hash",
      candidate: "",
    });
    expect(compared.status).toBe("enter-candidate");
  });

  it("records a generated mismatch without awarding progress", async () => {
    const edited = thirdThreadReducer(startChallenge(), {
      type: "edit-candidate",
      value: "mordibyte",
    });
    const compared = thirdThreadReducer(edited, {
      type: "compare-hash",
      candidate: "mordibyte",
      hash: await hashThirdThreadCandidate("mordibyte"),
    });

    expect(compared.phase).toBe("challenge");
    expect(compared.status).toBe("mismatch");
    expect(compared.attemptedCandidates).toEqual([
      {
        candidate: "mordibyte",
        hash: await hashThirdThreadCandidate("mordibyte"),
      },
    ]);
    expect(compared.puzzlePieces).toBe(0);
  });

  it("unlocks a second defensive decision after matching the hash", async () => {
    const matched = await matchCandidate();

    expect(matched.phase).toBe("defense");
    expect(matched.restoredThreads).toBe(0);
    expect(matched.puzzlePieces).toBe(0);
  });

  it("rejects an incomplete or unsafe defense plan", async () => {
    const matched = await matchCandidate();
    const oneChoice = thirdThreadReducer(matched, {
      type: "toggle-defense",
      defenseId: "slow-hash",
    });
    expect(
      thirdThreadReducer(oneChoice, { type: "submit-defense" }).status,
    ).toBe("choose-two-defenses");

    const unsafePlan = thirdThreadReducer(oneChoice, {
      type: "toggle-defense",
      defenseId: "fast-hash",
    });
    expect(
      thirdThreadReducer(unsafePlan, { type: "submit-defense" }).status,
    ).toBe("wrong-defense");
  });

  it("awards one thread and one puzzle piece after both stages", async () => {
    const completed = await completeChallenge();

    expect(completed.phase).toBe("complete");
    expect(completed.restoredThreads).toBe(1);
    expect(completed.puzzlePieces).toBe(1);
  });

  it("round-trips completed progress", async () => {
    const completed = await completeChallenge();
    expect(parseThirdThreadState(serializeThirdThreadState(completed))).toEqual(
      completed,
    );
  });

  it("migrates a valid completed version 1 save", () => {
    const migrated = parseThirdThreadState(
      JSON.stringify({
        version: 1,
        state: {
          phase: "complete",
          attemptedCandidates: ["beast-year"],
          restoredThreads: 1,
          puzzlePieces: 1,
        },
      }),
    );

    expect(migrated).toMatchObject({
      phase: "complete",
      restoredThreads: 1,
      puzzlePieces: 1,
    });
  });

  it("resets corrupt or incomplete completion data", () => {
    expect(parseThirdThreadState("not-json")).toEqual(createThirdThreadState());
    expect(
      parseThirdThreadState(
        JSON.stringify({
          version: 2,
          state: { ...createThirdThreadState(), phase: "complete" },
        }),
      ).phase,
    ).toBe("story");
  });
});
