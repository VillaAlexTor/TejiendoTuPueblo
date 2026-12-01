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

function openInspector() {
  return firstThreadReducer(startMission(), { type: "open-inspector" });
}

function openSources() {
  return firstThreadReducer(openInspector(), {
    type: "select-devtools-tab",
    tab: "sources",
  });
}

describe("first thread mission", () => {
  it("starts in a guided lesson", () => {
    const state = createFirstThreadState();
    expect(state.phase).toBe("lesson");
    expect(state.collectedFragments).toEqual([]);
  });

  it("accepts a fragment only after its source file was opened", () => {
    const state = startMission();
    const blocked = firstThreadReducer(state, {
      type: "submit-fragment",
      fragmentId: "client",
      value: "CLIENT_",
    });
    const hiddenSource = firstThreadReducer(state, {
      type: "open-file",
      fileId: "index.html",
    });
    const inspected = firstThreadReducer(state, { type: "open-inspector" });
    const sources = firstThreadReducer(inspected, {
      type: "select-devtools-tab",
      tab: "sources",
    });
    const opened = firstThreadReducer(sources, {
      type: "open-file",
      fileId: "index.html",
    });
    const collected = firstThreadReducer(opened, {
      type: "submit-fragment",
      fragmentId: "client",
      value: "CLIENT_",
    });

    expect(blocked.collectedFragments).toEqual([]);
    expect(blocked.fragmentEntryStatus.client).toBe("invalid");
    expect(hiddenSource.activeFile).toBe("page");
    expect(inspected.inspectorOpen).toBe(true);
    expect(collected.collectedFragments).toEqual(["client"]);
  });

  it("rejects an incorrect fragment and clears the error while editing", () => {
    const sources = openSources();
    const opened = firstThreadReducer(sources, {
      type: "open-file",
      fileId: "style.css",
    });
    const invalid = firstThreadReducer(opened, {
      type: "submit-fragment",
      fragmentId: "side",
      value: "SIDE_IS",
    });
    const editing = firstThreadReducer(invalid, {
      type: "clear-fragment-error",
      fragmentId: "side",
    });
    const collected = firstThreadReducer(editing, {
      type: "submit-fragment",
      fragmentId: "side",
      value: "  SIDE_IS_  ",
    });

    expect(invalid.collectedFragments).toEqual([]);
    expect(invalid.fragmentEntryStatus.side).toBe("invalid");
    expect(editing.fragmentEntryStatus.side).toBe("idle");
    expect(collected.collectedFragments).toEqual(["side"]);
  });

  it("requires Sources before files can be opened", () => {
    const inspected = openInspector();
    const blocked = firstThreadReducer(inspected, {
      type: "open-file",
      fileId: "index.html",
    });
    const sources = firstThreadReducer(inspected, {
      type: "select-devtools-tab",
      tab: "sources",
    });
    const opened = firstThreadReducer(sources, {
      type: "open-file",
      fileId: "index.html",
    });

    expect(inspected.activeDevToolsTab).toBe("elements");
    expect(blocked.activeFile).toBe("page");
    expect(opened.activeFile).toBe("index.html");
  });

  it("closes and reopens DevTools without losing discovered evidence", () => {
    const sources = openSources();
    const opened = firstThreadReducer(sources, {
      type: "open-file",
      fileId: "index.html",
    });
    const collected = firstThreadReducer(opened, {
      type: "submit-fragment",
      fragmentId: "client",
      value: "CLIENT_",
    });
    const closed = firstThreadReducer(collected, {
      type: "close-inspector",
    });
    const blocked = firstThreadReducer(closed, {
      type: "open-file",
      fileId: "style.css",
    });
    const reopened = firstThreadReducer(closed, { type: "open-inspector" });

    expect(closed.inspectorOpen).toBe(false);
    expect(closed.activeDevToolsTab).toBe("elements");
    expect(closed.collectedFragments).toEqual(["client"]);
    expect(blocked.activeFile).toBe("index.html");
    expect(reopened.inspectorOpen).toBe(true);
    expect(reopened.activeDevToolsTab).toBe("elements");
  });

  it("keeps the draft hidden until the robots.txt path is entered", () => {
    const state = openSources();
    const blocked = firstThreadReducer(state, {
      type: "open-file",
      fileId: "drafts/green-thread.txt",
    });
    const robots = firstThreadReducer(state, {
      type: "open-file",
      fileId: "robots.txt",
    });
    const stillBlocked = firstThreadReducer(robots, {
      type: "open-file",
      fileId: "drafts/green-thread.txt",
    });
    const invalid = firstThreadReducer(robots, {
      type: "open-public-path",
      path: "/private/",
    });
    const unlocked = firstThreadReducer(invalid, {
      type: "open-public-path",
      path: " drafts ",
    });

    expect(blocked.activeFile).toBe("page");
    expect(stillBlocked.activeFile).toBe("robots.txt");
    expect(invalid.pathStatus).toBe("invalid");
    expect(unlocked.activeFile).toBe("drafts/green-thread.txt");
    expect(unlocked.pathStatus).toBe("idle");
  });

  it("restores the thread after all three fragments", () => {
    let state = startMission();
    const steps = [
      ["index.html", "client"],
      ["style.css", "side"],
      ["robots.txt", undefined],
    ] as const;

    for (const [fileId, fragmentId] of steps) {
      state = firstThreadReducer(state, { type: "open-inspector" });
      state = firstThreadReducer(state, {
        type: "select-devtools-tab",
        tab: "sources",
      });
      state = firstThreadReducer(state, { type: "open-file", fileId });
      if (fragmentId) {
        state = firstThreadReducer(state, {
          type: "submit-fragment",
          fragmentId,
          value: fragmentId === "client" ? "CLIENT_" : "SIDE_IS_",
        });
      }
    }

    state = firstThreadReducer(state, {
      type: "open-public-path",
      path: "/drafts/",
    });
    state = firstThreadReducer(state, {
      type: "submit-fragment",
      fragmentId: "public",
      value: "PUBLIC",
    });

    expect(state.phase).toBe("complete");
    expect(state.collectedFragments).toEqual(["client", "side", "public"]);
  });

  it("restores progress with transient DevTools state closed", () => {
    const state = firstThreadReducer(openSources(), {
      type: "open-file",
      fileId: "index.html",
    });
    expect(parseFirstThreadState(serializeFirstThreadState(state))).toEqual({
      ...state,
      activeFile: "page",
      inspectorOpen: false,
      activeDevToolsTab: "elements",
      fragmentEntryStatus: {
        client: "idle",
        side: "idle",
        public: "idle",
      },
    });
  });

  it("recovers safely from corrupt or unsupported saves", () => {
    expect(parseFirstThreadState("not-json")).toEqual(createFirstThreadState());
    expect(
      parseFirstThreadState(JSON.stringify({ version: 999, state: {} })),
    ).toEqual(createFirstThreadState());
  });

  it("migrates a version 1 save with the new path state", () => {
    const legacyState = {
      ...startMission(),
      pathStatus: undefined,
    };
    const migrated = parseFirstThreadState(
      JSON.stringify({ version: 1, state: legacyState }),
    );

    expect(migrated.pathStatus).toBe("idle");
    expect(migrated.inspectorOpen).toBe(false);
    expect(migrated.phase).toBe("inspect");
  });

  it("migrates version 2 progress with DevTools closed", () => {
    const legacyState = {
      ...openInspector(),
      activeFile: "style.css",
      openedFiles: ["page", "style.css"],
      inspectorOpen: undefined,
    };
    const migrated = parseFirstThreadState(
      JSON.stringify({ version: 2, state: legacyState }),
    );

    expect(migrated.inspectorOpen).toBe(false);
    expect(migrated.activeDevToolsTab).toBe("elements");
    expect(migrated.activeFile).toBe("page");
    expect(migrated.openedFiles).toContain("style.css");
  });

  it("migrates version 3 evidence without reopening DevTools", () => {
    const legacyState = {
      ...openInspector(),
      activeFile: "robots.txt",
      openedFiles: ["page", "robots.txt"],
      activeDevToolsTab: undefined,
    };
    const migrated = parseFirstThreadState(
      JSON.stringify({ version: 3, state: legacyState }),
    );

    expect(migrated.inspectorOpen).toBe(false);
    expect(migrated.activeDevToolsTab).toBe("elements");
    expect(migrated.activeFile).toBe("page");
    expect(migrated.openedFiles).toContain("robots.txt");
  });

  it("migrates version 4 progress with idle fragment entries", () => {
    const legacyState = {
      ...startMission(),
      fragmentEntryStatus: undefined,
      collectedFragments: ["client"],
      openedFiles: ["page", "index.html"],
    };
    const migrated = parseFirstThreadState(
      JSON.stringify({ version: 4, state: legacyState }),
    );

    expect(migrated.collectedFragments).toEqual(["client"]);
    expect(migrated.fragmentEntryStatus).toEqual({
      client: "idle",
      side: "idle",
      public: "idle",
    });
  });
});
