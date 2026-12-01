import { describe, expect, it } from "vitest";
import {
  createSecondThreadState,
  decodeBase64,
  encodeBase64,
  parseSecondThreadState,
  secondThreadReducer,
  serializeSecondThreadState,
} from "./secondThread";

function openWorkspace() {
  return secondThreadReducer(createSecondThreadState(), { type: "start" });
}

function inspectCookie() {
  const opened = secondThreadReducer(openWorkspace(), {
    type: "open-devtools",
  });
  const application = secondThreadReducer(opened, {
    type: "select-devtools-tab",
    tab: "application",
  });
  const expanded = secondThreadReducer(application, {
    type: "toggle-cookies",
  });
  const origin = secondThreadReducer(expanded, {
    type: "select-cookie-origin",
  });
  return secondThreadReducer(origin, { type: "select-cookie" });
}

function completeChallenge() {
  const inspected = inspectCookie();
  const lab = secondThreadReducer(inspected, { type: "open-decoder" });
  const pasted = secondThreadReducer(lab, {
    type: "edit-decoder-input",
    value: inspected.cookieValue,
  });
  const decoded = secondThreadReducer(pasted, { type: "decode-cookie" });
  const edited = secondThreadReducer(decoded, {
    type: "edit-cookie",
    value: '{"user":"weaver","role":"admin"}',
  });
  const encoded = secondThreadReducer(edited, { type: "encode-cookie" });
  const returned = secondThreadReducer(encoded, { type: "close-decoder" });
  const pastedBack = secondThreadReducer(returned, {
    type: "edit-cookie-draft",
    value: encoded.encodedValue,
  });
  const saved = secondThreadReducer(pastedBack, { type: "save-cookie" });
  return secondThreadReducer(saved, { type: "refresh" });
}

describe("second thread challenge", () => {
  it("round-trips UTF-8 text through the built-in Base64 codec", () => {
    const value = '{"user":"tejedora","role":"guest"}';
    expect(decodeBase64(encodeBase64(value))).toBe(value);
  });

  it("does not decode the cookie before it is inspected", () => {
    const state = secondThreadReducer(openWorkspace(), {
      type: "decode-cookie",
    });
    expect(state.decodedValue).toBe("");
  });

  it("requires the player to paste the inspected value into the decoder", () => {
    const inspected = inspectCookie();
    const lab = secondThreadReducer(inspected, { type: "open-decoder" });
    const empty = secondThreadReducer(lab, { type: "decode-cookie" });
    const pasted = secondThreadReducer(lab, {
      type: "edit-decoder-input",
      value: inspected.cookieValue,
    });
    const decoded = secondThreadReducer(pasted, { type: "decode-cookie" });

    expect(empty.status).toBe("invalid-base64");
    expect(decoded.decodedValue).toContain('"role":"guest"');
  });

  it("requires the real DevTools order before exposing the cookie", () => {
    const workspace = openWorkspace();
    const skippedOrigin = secondThreadReducer(workspace, {
      type: "select-cookie-origin",
    });
    expect(skippedOrigin).toEqual(workspace);

    const opened = secondThreadReducer(workspace, { type: "open-devtools" });
    const wrongTab = secondThreadReducer(opened, { type: "toggle-cookies" });
    expect(wrongTab.cookiesExpanded).toBe(false);
    expect(inspectCookie().cookieInspected).toBe(true);
  });

  it("closes DevTools without discarding inspected cookie progress", () => {
    const inspected = inspectCookie();
    const closed = secondThreadReducer(inspected, {
      type: "close-devtools",
    });
    const reopened = secondThreadReducer(closed, { type: "open-devtools" });

    expect(closed.devToolsOpen).toBe(false);
    expect(closed.activeDevToolsTab).toBe("elements");
    expect(closed.cookieInspected).toBe(true);
    expect(reopened.devToolsOpen).toBe(true);
    expect(reopened.activeDevToolsTab).toBe("elements");
  });

  it("keeps the pantry closed for the guest role", () => {
    const inspected = inspectCookie();
    const lab = secondThreadReducer(inspected, { type: "open-decoder" });
    const pasted = secondThreadReducer(lab, {
      type: "edit-decoder-input",
      value: inspected.cookieValue,
    });
    const decoded = secondThreadReducer(pasted, { type: "decode-cookie" });
    const encoded = secondThreadReducer(decoded, { type: "encode-cookie" });
    const returned = secondThreadReducer(encoded, { type: "close-decoder" });
    const pastedBack = secondThreadReducer(returned, {
      type: "edit-cookie-draft",
      value: encoded.encodedValue,
    });
    const saved = secondThreadReducer(pastedBack, { type: "save-cookie" });
    const refreshed = secondThreadReducer(saved, { type: "refresh" });
    expect(refreshed.phase).toBe("workspace");
    expect(refreshed.status).toBe("denied");
  });

  it("restores the thread after the client-controlled role becomes admin", () => {
    expect(completeChallenge().phase).toBe("complete");
  });

  it("rejects invalid JSON without overwriting the cookie", () => {
    const inspected = inspectCookie();
    const lab = secondThreadReducer(inspected, { type: "open-decoder" });
    const pasted = secondThreadReducer(lab, {
      type: "edit-decoder-input",
      value: inspected.cookieValue,
    });
    const decoded = secondThreadReducer(pasted, { type: "decode-cookie" });
    const edited = secondThreadReducer(decoded, {
      type: "edit-cookie",
      value: "{'role':'admin'}",
    });
    const encoded = secondThreadReducer(edited, { type: "encode-cookie" });
    expect(encoded.status).toBe("invalid-json");
    expect(encoded.encodedValue).toBe("");
  });

  it("restores progress with transient DevTools state closed", () => {
    const state = inspectCookie();
    expect(parseSecondThreadState(serializeSecondThreadState(state))).toEqual({
      ...state,
      devToolsOpen: false,
      decoderOpen: false,
      activeDevToolsTab: "elements",
    });
  });

  it("safely resets corrupt saves", () => {
    expect(parseSecondThreadState("not-json")).toEqual(
      createSecondThreadState(),
    );
  });

  it("migrates version one inspected progress into the DevTools flow", () => {
    const legacy = JSON.stringify({
      version: 1,
      state: {
        ...createSecondThreadState(),
        phase: "workspace",
        cookieInspected: true,
      },
    });
    const migrated = parseSecondThreadState(legacy);
    expect(migrated.devToolsOpen).toBe(false);
    expect(migrated.activeDevToolsTab).toBe("elements");
    expect(migrated.cookiesExpanded).toBe(true);
    expect(migrated.cookieOriginSelected).toBe(true);
    expect(migrated.cookieInspected).toBe(true);
  });

  it("resets legacy completion saved before ordered thread progression", () => {
    const legacyCompleted = JSON.stringify({
      version: 2,
      state: completeChallenge(),
    });

    expect(parseSecondThreadState(legacyCompleted)).toEqual(
      createSecondThreadState(),
    );
  });
});
