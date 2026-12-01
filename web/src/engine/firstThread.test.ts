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

  it("collects a fragment only from its source file", () => {
    const state = startMission();
    const blocked = firstThreadReducer(state, {
      type: "collect-fragment",
      fragmentId: "client",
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
      type: "collect-fragment",
      fragmentId: "client",
    });

    expect(blocked.collectedFragments).toEqual([]);
    expect(hiddenSource.activeFile).toBe("page");
    expect(inspected.inspectorOpen).toBe(true);
    expect(collected.collectedFragments).toEqual(["client"]);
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
      type: "collect-fragment",
      fragmentId: "client",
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
    let state = openSources();
    const steps = [
      ["index.html", "client"],
      ["style.css", "side"],
      ["robots.txt", undefined],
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

    state = firstThreadReducer(state, {
      type: "open-public-path",
      path: "/drafts/",
    });
    state = firstThreadReducer(state, {
      type: "collect-fragment",
      fragmentId: "public",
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
});
