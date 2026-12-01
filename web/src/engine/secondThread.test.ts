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

  it("keeps the pantry closed for the guest role", () => {
    const inspected = secondThreadReducer(openWorkspace(), {
      type: "inspect-cookie",
    });
    const decoded = secondThreadReducer(inspected, { type: "decode-cookie" });
    const saved = secondThreadReducer(decoded, { type: "save-cookie" });
    const refreshed = secondThreadReducer(saved, { type: "refresh" });
    expect(refreshed.phase).toBe("workspace");
    expect(refreshed.status).toBe("denied");
  });

  it("restores the thread after the client-controlled role becomes admin", () => {
    const inspected = secondThreadReducer(openWorkspace(), {
      type: "inspect-cookie",
    });
    const decoded = secondThreadReducer(inspected, { type: "decode-cookie" });
    const edited = secondThreadReducer(decoded, {
      type: "edit-cookie",
      value: '{"user":"weaver","role":"admin"}',
    });
    const saved = secondThreadReducer(edited, { type: "save-cookie" });
    const refreshed = secondThreadReducer(saved, { type: "refresh" });
    expect(refreshed.phase).toBe("complete");
  });

  it("rejects invalid JSON without overwriting the cookie", () => {
    const inspected = secondThreadReducer(openWorkspace(), {
      type: "inspect-cookie",
    });
    const decoded = secondThreadReducer(inspected, { type: "decode-cookie" });
    const edited = secondThreadReducer(decoded, {
      type: "edit-cookie",
      value: "{'role':'admin'}",
    });
    const saved = secondThreadReducer(edited, { type: "save-cookie" });
    expect(saved.status).toBe("invalid-json");
    expect(saved.cookieValue).toBe(decoded.cookieValue);
  });

  it("round-trips progress and safely resets corrupt saves", () => {
    const state = secondThreadReducer(openWorkspace(), {
      type: "inspect-cookie",
    });
    expect(parseSecondThreadState(serializeSecondThreadState(state))).toEqual(
      state,
    );
    expect(parseSecondThreadState("not-json")).toEqual(
      createSecondThreadState(),
    );
  });
});
