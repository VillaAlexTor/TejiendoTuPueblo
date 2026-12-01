import { isDevToolsTab, type DevToolsTab } from "./devTools";

export const FIRST_THREAD_SAVE_VERSION = 4;
export const FIRST_THREAD_PUBLIC_PATH = "/drafts/";

export const FIRST_THREAD_FILE_IDS = [
  "page",
  "index.html",
  "style.css",
  "noticeboard.js",
  "robots.txt",
  "drafts/green-thread.txt",
] as const;

export type FirstThreadFileId = (typeof FIRST_THREAD_FILE_IDS)[number];

export const FIRST_THREAD_FRAGMENT_IDS = ["client", "side", "public"] as const;
export type FirstThreadFragmentId = (typeof FIRST_THREAD_FRAGMENT_IDS)[number];

export type FirstThreadPhase = "lesson" | "inspect" | "complete";
export type FirstThreadPathStatus = "idle" | "invalid";

export type FirstThreadState = Readonly<{
  phase: FirstThreadPhase;
  activeFile: FirstThreadFileId;
  openedFiles: readonly FirstThreadFileId[];
  collectedFragments: readonly FirstThreadFragmentId[];
  hintLevel: number;
  pathStatus: FirstThreadPathStatus;
  inspectorOpen: boolean;
  activeDevToolsTab: DevToolsTab;
}>;

export type FirstThreadAction =
  | Readonly<{ type: "start" }>
  | Readonly<{ type: "open-inspector" }>
  | Readonly<{ type: "close-inspector" }>
  | Readonly<{ type: "select-devtools-tab"; tab: DevToolsTab }>
  | Readonly<{ type: "open-file"; fileId: FirstThreadFileId }>
  | Readonly<{ type: "open-public-path"; path: string }>
  | Readonly<{ type: "collect-fragment"; fragmentId: FirstThreadFragmentId }>
  | Readonly<{ type: "request-hint" }>
  | Readonly<{ type: "restart" }>;

const FRAGMENT_SOURCES: Readonly<
  Record<FirstThreadFragmentId, FirstThreadFileId>
> = {
  client: "index.html",
  side: "style.css",
  public: "drafts/green-thread.txt",
};

export function createFirstThreadState(): FirstThreadState {
  return {
    phase: "lesson",
    activeFile: "page",
    openedFiles: ["page"],
    collectedFragments: [],
    hintLevel: 0,
    pathStatus: "idle",
    inspectorOpen: false,
    activeDevToolsTab: "elements",
  };
}

function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}

export function canOpenFirstThreadFile(
  state: FirstThreadState,
  fileId: FirstThreadFileId,
): boolean {
  if (fileId === "page") return true;
  if (!state.inspectorOpen) return false;
  if (state.activeDevToolsTab !== "sources") return false;
  if (fileId !== "drafts/green-thread.txt") return true;
  return state.openedFiles.includes(fileId);
}

function normalizePublicPath(value: string): string {
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return "";
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeadingSlash.endsWith("/")
    ? withLeadingSlash
    : `${withLeadingSlash}/`;
}

export function isFirstThreadPublicPath(value: string): boolean {
  return normalizePublicPath(value) === FIRST_THREAD_PUBLIC_PATH;
}

export function firstThreadReducer(
  state: FirstThreadState,
  action: FirstThreadAction,
): FirstThreadState {
  if (action.type === "restart") return createFirstThreadState();
  if (state.phase === "complete") return state;

  if (action.type === "start") {
    return {
      ...state,
      phase: "inspect",
      activeFile: "page",
      hintLevel: 0,
      pathStatus: "idle",
      inspectorOpen: false,
      activeDevToolsTab: "elements",
    };
  }

  if (state.phase === "lesson") return state;

  if (action.type === "open-inspector") {
    return {
      ...state,
      activeFile: "page",
      inspectorOpen: true,
      activeDevToolsTab: "elements",
      pathStatus: "idle",
    };
  }

  if (action.type === "close-inspector") {
    return {
      ...state,
      inspectorOpen: false,
      activeDevToolsTab: "elements",
      pathStatus: "idle",
    };
  }

  if (action.type === "select-devtools-tab") {
    if (!state.inspectorOpen) return state;
    return {
      ...state,
      activeDevToolsTab: action.tab,
      pathStatus: "idle",
    };
  }

  if (action.type === "open-file") {
    if (!canOpenFirstThreadFile(state, action.fileId)) return state;
    return {
      ...state,
      activeFile: action.fileId,
      openedFiles: unique([...state.openedFiles, action.fileId]),
      pathStatus: "idle",
    };
  }

  if (action.type === "open-public-path") {
    if (
      state.activeDevToolsTab !== "sources" ||
      !state.openedFiles.includes("robots.txt") ||
      !isFirstThreadPublicPath(action.path)
    ) {
      return { ...state, pathStatus: "invalid" };
    }

    return {
      ...state,
      activeFile: "drafts/green-thread.txt",
      openedFiles: unique([...state.openedFiles, "drafts/green-thread.txt"]),
      pathStatus: "idle",
    };
  }

  if (action.type === "request-hint") {
    return { ...state, hintLevel: Math.min(3, state.hintLevel + 1) };
  }

  const expectedFile = FRAGMENT_SOURCES[action.fragmentId];
  if (
    state.activeDevToolsTab !== "sources" ||
    state.activeFile !== expectedFile ||
    state.collectedFragments.includes(action.fragmentId)
  ) {
    return state;
  }

  const collectedFragments = unique([
    ...state.collectedFragments,
    action.fragmentId,
  ]);
  return {
    ...state,
    collectedFragments,
    phase:
      collectedFragments.length === FIRST_THREAD_FRAGMENT_IDS.length
        ? "complete"
        : "inspect",
    hintLevel: 0,
    pathStatus: "idle",
  };
}

export function getNextFirstThreadFragment(
  state: FirstThreadState,
): FirstThreadFragmentId | undefined {
  return FIRST_THREAD_FRAGMENT_IDS.find(
    (fragmentId) => !state.collectedFragments.includes(fragmentId),
  );
}

export function serializeFirstThreadState(state: FirstThreadState): string {
  return JSON.stringify({ version: FIRST_THREAD_SAVE_VERSION, state });
}

function isFileId(value: unknown): value is FirstThreadFileId {
  return FIRST_THREAD_FILE_IDS.includes(value as FirstThreadFileId);
}

function isFragmentId(value: unknown): value is FirstThreadFragmentId {
  return FIRST_THREAD_FRAGMENT_IDS.includes(value as FirstThreadFragmentId);
}

export function parseFirstThreadState(value: string | null): FirstThreadState {
  if (!value) return createFirstThreadState();

  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Partial<FirstThreadState>;
    };
    if (
      (parsed.version !== 1 &&
        parsed.version !== 2 &&
        parsed.version !== 3 &&
        parsed.version !== FIRST_THREAD_SAVE_VERSION) ||
      !parsed.state
    ) {
      return createFirstThreadState();
    }

    const openedFiles = unique<FirstThreadFileId>(
      Array.isArray(parsed.state.openedFiles)
        ? parsed.state.openedFiles.filter(isFileId)
        : (["page"] satisfies FirstThreadFileId[]),
    );
    if (!openedFiles.includes("page")) openedFiles.unshift("page");
    const collectedFragments = unique(
      Array.isArray(parsed.state.collectedFragments)
        ? parsed.state.collectedFragments.filter(isFragmentId)
        : [],
    );
    const completed =
      collectedFragments.length === FIRST_THREAD_FRAGMENT_IDS.length;
    const inspectorOpen =
      typeof parsed.state.inspectorOpen === "boolean"
        ? parsed.state.inspectorOpen
        : openedFiles.some((fileId) => fileId !== "page") ||
          collectedFragments.length > 0;
    const activeFile = isFileId(parsed.state.activeFile)
      ? parsed.state.activeFile
      : "page";
    const activeDevToolsTab =
      parsed.version === FIRST_THREAD_SAVE_VERSION &&
      isDevToolsTab(parsed.state.activeDevToolsTab)
        ? parsed.state.activeDevToolsTab
        : inspectorOpen && activeFile !== "page"
          ? "sources"
          : "elements";
    const accessState = {
      ...createFirstThreadState(),
      openedFiles,
      inspectorOpen,
      activeDevToolsTab,
    };

    return {
      phase: completed
        ? "complete"
        : parsed.state.phase === "inspect"
          ? "inspect"
          : "lesson",
      activeFile: canOpenFirstThreadFile(accessState, activeFile)
        ? activeFile
        : "page",
      openedFiles,
      collectedFragments,
      hintLevel:
        typeof parsed.state.hintLevel === "number"
          ? Math.max(0, Math.min(3, Math.floor(parsed.state.hintLevel)))
          : 0,
      pathStatus: parsed.state.pathStatus === "invalid" ? "invalid" : "idle",
      inspectorOpen,
      activeDevToolsTab,
    };
  } catch {
    return createFirstThreadState();
  }
}
