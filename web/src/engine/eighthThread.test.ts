import { describe, expect, it } from "vitest";
import {
  createEighthThreadState,
  eighthThreadReducer,
  parseEighthThreadState,
  serializeEighthThreadState,
  type EighthThreadState,
} from "./eighthThread";

function reachResponse(): EighthThreadState {
  let state = eighthThreadReducer(createEighthThreadState(), { type: "start" });
  for (const evidence of [
    "renamed-files",
    "ransom-note",
    "files-unreadable",
  ] as const) {
    state = eighthThreadReducer(state, { type: "toggle-evidence", evidence });
  }
  return eighthThreadReducer(state, { type: "submit-evidence" });
}

function reachRestore(): EighthThreadState {
  let state = reachResponse();
  for (const action of [
    "disconnect-network",
    "report-incident",
    "preserve-evidence",
    "check-other-devices",
  ] as const) {
    state = eighthThreadReducer(state, { type: "add-response-action", action });
  }
  return eighthThreadReducer(state, { type: "submit-response" });
}

describe("eighth thread ransomware recovery mission", () => {
  it("rejects ordinary computer symptoms as ransomware proof", () => {
    let state = eighthThreadReducer(createEighthThreadState(), { type: "start" });
    for (const evidence of [
      "renamed-files",
      "slow-startup",
      "new-wallpaper",
    ] as const) {
      state = eighthThreadReducer(state, { type: "toggle-evidence", evidence });
    }
    expect(eighthThreadReducer(state, { type: "submit-evidence" })).toMatchObject({
      phase: "evidence",
      status: "evidence-incorrect",
    });
  });

  it("requires containment before investigation and recovery", () => {
    let state = reachResponse();
    for (const action of [
      "report-incident",
      "disconnect-network",
      "preserve-evidence",
      "check-other-devices",
    ] as const) {
      state = eighthThreadReducer(state, { type: "add-response-action", action });
    }
    expect(eighthThreadReducer(state, { type: "submit-response" })).toMatchObject({
      phase: "response",
      status: "response-incorrect",
    });
  });

  it("rejects backups that were connected during the incident", () => {
    let state = reachRestore();
    state = eighthThreadReducer(state, {
      type: "choose-backup",
      backup: "connected-drive",
    });
    expect(eighthThreadReducer(state, { type: "submit-backup" })).toMatchObject({
      phase: "restore",
      status: "backup-unsafe",
    });
  });

  it("restores the eighth thread from the isolated verified backup", () => {
    let state = reachRestore();
    state = eighthThreadReducer(state, {
      type: "choose-backup",
      backup: "offsite-verified",
    });
    expect(eighthThreadReducer(state, { type: "submit-backup" })).toMatchObject({
      phase: "complete",
      restoredThreads: 1,
    });
  });

  it("round-trips valid progress and rejects forged completion", () => {
    const state = reachRestore();
    expect(parseEighthThreadState(serializeEighthThreadState(state))).toEqual(state);
    expect(
      parseEighthThreadState(
        JSON.stringify({ version: 1, state: { phase: "complete", restoredThreads: 1 } }),
      ),
    ).toEqual(createEighthThreadState());
  });
});
