import type { DevToolsTab } from "./devTools";

export const SECOND_THREAD_SAVE_VERSION = 3;
const SECOND_THREAD_PROGRESSION_VERSION = 1;
export const SECOND_THREAD_INITIAL_SESSION = Object.freeze({
  user: "weaver",
  role: "guest",
});

const BASE64_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

export type SecondThreadPhase = "lesson" | "workspace" | "complete";
export type SecondThreadStatus =
  "idle" | "decoded" | "invalid-json" | "saved" | "denied";
export type SecondThreadState = Readonly<{
  phase: SecondThreadPhase;
  devToolsOpen: boolean;
  activeDevToolsTab: DevToolsTab;
  cookiesExpanded: boolean;
  cookieOriginSelected: boolean;
  cookieInspected: boolean;
  cookieValue: string;
  decodedValue: string;
  editorValue: string;
  status: SecondThreadStatus;
}>;

export type SecondThreadAction =
  | Readonly<{ type: "start" }>
  | Readonly<{ type: "open-devtools" }>
  | Readonly<{ type: "close-devtools" }>
  | Readonly<{ type: "select-devtools-tab"; tab: DevToolsTab }>
  | Readonly<{ type: "toggle-cookies" }>
  | Readonly<{ type: "select-cookie-origin" }>
  | Readonly<{ type: "select-cookie" }>
  | Readonly<{ type: "decode-cookie" }>
  | Readonly<{ type: "edit-cookie"; value: string }>
  | Readonly<{ type: "save-cookie" }>
  | Readonly<{ type: "refresh" }>
  | Readonly<{ type: "restart" }>;

export function encodeBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let result = "";
  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index];
    const second = bytes[index + 1];
    const third = bytes[index + 2];
    const block = (first << 16) | ((second ?? 0) << 8) | (third ?? 0);
    result += BASE64_ALPHABET[(block >> 18) & 63];
    result += BASE64_ALPHABET[(block >> 12) & 63];
    result += second === undefined ? "=" : BASE64_ALPHABET[(block >> 6) & 63];
    result += third === undefined ? "=" : BASE64_ALPHABET[block & 63];
  }
  return result;
}

export function decodeBase64(value: string): string | undefined {
  const normalized = value.replace(/\s/g, "");
  if (
    normalized.length === 0 ||
    normalized.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)
  ) {
    return undefined;
  }

  const bytes: number[] = [];
  for (let index = 0; index < normalized.length; index += 4) {
    const chunk = normalized.slice(index, index + 4);
    const values = [...chunk].map((character) =>
      character === "=" ? 0 : BASE64_ALPHABET.indexOf(character),
    );
    if (values.some((item) => item < 0)) return undefined;
    const block =
      (values[0] << 18) | (values[1] << 12) | (values[2] << 6) | values[3];
    bytes.push((block >> 16) & 255);
    if (chunk[2] !== "=") bytes.push((block >> 8) & 255);
    if (chunk[3] !== "=") bytes.push(block & 255);
  }

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(
      new Uint8Array(bytes),
    );
  } catch {
    return undefined;
  }
}

function parseSession(
  value: string,
): { user: string; role: string } | undefined {
  try {
    const parsed = JSON.parse(value) as { user?: unknown; role?: unknown };
    if (typeof parsed.user !== "string" || typeof parsed.role !== "string") {
      return undefined;
    }
    return { user: parsed.user, role: parsed.role };
  } catch {
    return undefined;
  }
}

export function createSecondThreadState(): SecondThreadState {
  const initialJSON = JSON.stringify(SECOND_THREAD_INITIAL_SESSION);
  return {
    phase: "lesson",
    devToolsOpen: false,
    activeDevToolsTab: "elements",
    cookiesExpanded: false,
    cookieOriginSelected: false,
    cookieInspected: false,
    cookieValue: encodeBase64(initialJSON),
    decodedValue: "",
    editorValue: "",
    status: "idle",
  };
}

export function secondThreadReducer(
  state: SecondThreadState,
  action: SecondThreadAction,
): SecondThreadState {
  if (action.type === "restart") return createSecondThreadState();
  if (state.phase === "complete") return state;

  if (action.type === "start") {
    return { ...state, phase: "workspace", status: "idle" };
  }
  if (state.phase === "lesson") return state;

  if (action.type === "open-devtools") {
    return {
      ...state,
      devToolsOpen: true,
      activeDevToolsTab: "elements",
      status: "idle",
    };
  }

  if (action.type === "close-devtools") {
    return {
      ...state,
      devToolsOpen: false,
      activeDevToolsTab: "elements",
    };
  }

  if (action.type === "select-devtools-tab") {
    if (!state.devToolsOpen) return state;
    return { ...state, activeDevToolsTab: action.tab, status: "idle" };
  }

  if (action.type === "toggle-cookies") {
    if (!state.devToolsOpen || state.activeDevToolsTab !== "application") {
      return state;
    }
    return {
      ...state,
      cookiesExpanded: !state.cookiesExpanded,
      cookieOriginSelected: state.cookiesExpanded
        ? false
        : state.cookieOriginSelected,
      cookieInspected: state.cookiesExpanded ? false : state.cookieInspected,
    };
  }

  if (action.type === "select-cookie-origin") {
    if (!state.cookiesExpanded) return state;
    return { ...state, cookieOriginSelected: true, cookieInspected: false };
  }

  if (action.type === "select-cookie") {
    if (!state.cookieOriginSelected) return state;
    return { ...state, cookieInspected: true, status: "idle" };
  }

  if (action.type === "decode-cookie") {
    if (!state.cookieInspected) return state;
    const decodedValue = decodeBase64(state.cookieValue);
    if (!decodedValue || !parseSession(decodedValue)) {
      return { ...state, status: "invalid-json" };
    }
    return {
      ...state,
      decodedValue,
      editorValue: decodedValue,
      status: "decoded",
    };
  }

  if (action.type === "edit-cookie") {
    if (!state.decodedValue) return state;
    return { ...state, editorValue: action.value, status: "decoded" };
  }

  if (action.type === "save-cookie") {
    if (!parseSession(state.editorValue)) {
      return { ...state, status: "invalid-json" };
    }
    return {
      ...state,
      cookieValue: encodeBase64(state.editorValue),
      status: "saved",
    };
  }

  if (action.type !== "refresh") return state;
  const decodedValue = decodeBase64(state.cookieValue);
  const session = decodedValue ? parseSession(decodedValue) : undefined;
  if (session?.role !== "admin") {
    return { ...state, status: "denied" };
  }
  return { ...state, phase: "complete", status: "saved" };
}

export function serializeSecondThreadState(state: SecondThreadState): string {
  return JSON.stringify({
    version: SECOND_THREAD_SAVE_VERSION,
    progressionVersion: SECOND_THREAD_PROGRESSION_VERSION,
    state: {
      ...state,
      devToolsOpen: false,
      activeDevToolsTab: "elements",
    },
  });
}

export function parseSecondThreadState(
  value: string | null,
): SecondThreadState {
  if (!value) return createSecondThreadState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      progressionVersion?: unknown;
      state?: Partial<SecondThreadState>;
    };
    if (
      ![1, 2, SECOND_THREAD_SAVE_VERSION].includes(Number(parsed.version)) ||
      !parsed.state
    ) {
      return createSecondThreadState();
    }
    if (
      parsed.state.phase === "complete" &&
      parsed.progressionVersion !== SECOND_THREAD_PROGRESSION_VERSION
    ) {
      return createSecondThreadState();
    }
    const legacyInspected = parsed.state.cookieInspected === true;
    const devToolsOpen = false;
    const activeDevToolsTab: DevToolsTab = "elements";
    const cookiesExpanded =
      parsed.version === 1
        ? legacyInspected
        : parsed.state.cookiesExpanded === true;
    const cookieOriginSelected =
      parsed.version === 1
        ? legacyInspected
        : cookiesExpanded && parsed.state.cookieOriginSelected === true;
    const cookieInspected =
      cookieOriginSelected && parsed.state.cookieInspected === true;
    const cookieValue =
      typeof parsed.state.cookieValue === "string" &&
      decodeBase64(parsed.state.cookieValue)
        ? parsed.state.cookieValue
        : createSecondThreadState().cookieValue;
    const decodedValue =
      typeof parsed.state.decodedValue === "string"
        ? parsed.state.decodedValue
        : "";
    const editorValue =
      typeof parsed.state.editorValue === "string"
        ? parsed.state.editorValue
        : decodedValue;
    const completed =
      parsed.state.phase === "complete" &&
      parseSession(decodeBase64(cookieValue) ?? "")?.role === "admin";

    return {
      phase: completed
        ? "complete"
        : parsed.state.phase === "workspace"
          ? "workspace"
          : "lesson",
      devToolsOpen,
      activeDevToolsTab,
      cookiesExpanded,
      cookieOriginSelected,
      cookieInspected,
      cookieValue,
      decodedValue,
      editorValue,
      status: ["decoded", "invalid-json", "saved", "denied"].includes(
        parsed.state.status ?? "",
      )
        ? (parsed.state.status as SecondThreadStatus)
        : "idle",
    };
  } catch {
    return createSecondThreadState();
  }
}
