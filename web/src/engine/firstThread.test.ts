import { describe, expect, it } from "vitest";
import {
  createFirstThreadState,
  firstThreadReducer,
  parseFirstThreadState,
  serializeFirstThreadState,
} from "./firstThread";

function startMission() {
  return firstThreadReducer(createFirstThreadState(), { type: "start" });
}

describe("first thread mission", () => {
  it("starts in a guided lesson", () => {
    const state = createFirstThreadState();
    expect(state.phase).toBe("lesson");
    expect(state.collectedFragments).toEqual([]);
  });

  it("collects a fragment only from its source file", () => {
    const state = startMission();
    const blocked = firstThreadReducer(state, {
      type: "collect-fragment",
      fragmentId: "client",
    });
    const opened = firstThreadReducer(state, {
      type: "open-file",
      fileId: "index.html",
    });
    const collected = firstThreadReducer(opened, {
      type: "collect-fragment",
      fragmentId: "client",
    });

    expect(blocked.collectedFragments).toEqual([]);
    expect(collected.collectedFragments).toEqual(["client"]);
  });

  it("keeps the draft hidden until robots.txt has been inspected", () => {
    const state = startMission();
    const blocked = firstThreadReducer(state, {
      type: "open-file",
      fileId: "drafts/green-thread.txt",
    });
    const robots = firstThreadReducer(state, {
      type: "open-file",
      fileId: "robots.txt",
    });
    const unlocked = firstThreadReducer(robots, {
      type: "open-file",
      fileId: "drafts/green-thread.txt",
    });

    expect(blocked.activeFile).toBe("page");
    expect(unlocked.activeFile).toBe("drafts/green-thread.txt");
  });

  it("restores the thread after all three fragments", () => {
    let state = startMission();
    const steps = [
      ["index.html", "client"],
      ["style.css", "side"],
      ["robots.txt", undefined],
      ["drafts/green-thread.txt", "public"],
    ] as const;

    for (const [fileId, fragmentId] of steps) {
      state = firstThreadReducer(state, { type: "open-file", fileId });
      if (fragmentId) {
        state = firstThreadReducer(state, {
          type: "collect-fragment",
          fragmentId,
        });
      }
    }

    expect(state.phase).toBe("complete");
    expect(state.collectedFragments).toEqual(["client", "side", "public"]);
  });

  it("round-trips a valid local save", () => {
    const state = firstThreadReducer(startMission(), {
      type: "open-file",
      fileId: "index.html",
    });
    expect(parseFirstThreadState(serializeFirstThreadState(state))).toEqual(
      state,
    );
  });

  it("recovers safely from corrupt or unsupported saves", () => {
    expect(parseFirstThreadState("not-json")).toEqual(createFirstThreadState());
    expect(
      parseFirstThreadState(JSON.stringify({ version: 999, state: {} })),
    ).toEqual(createFirstThreadState());
  });
});
