import { describe, expect, it } from "vitest";
import {
  createThirdPieceState,
  parseThirdPieceState,
  serializeThirdPieceState,
  thirdPieceReducer,
  type ThirdPieceState,
} from "./thirdPiece";

function secureDevice(): ThirdPieceState {
  let state = thirdPieceReducer(createThirdPieceState(), { type: "start" });
  state = thirdPieceReducer(state, { type: "install-update" });
  state = thirdPieceReducer(state, {
    type: "choose-lock",
    lockChoice: "long-pin",
  });
  state = thirdPieceReducer(state, {
    type: "toggle-permission",
    permission: "contacts",
  });
  state = thirdPieceReducer(state, {
    type: "toggle-permission",
    permission: "microphone",
  });
  state = thirdPieceReducer(state, {
    type: "toggle-permission",
    permission: "location",
  });
  return thirdPieceReducer(state, { type: "toggle-backup" });
}

describe("third puzzle piece device basics", () => {
  it("requires all four safety areas before awarding the piece", () => {
    const incomplete = thirdPieceReducer(
      thirdPieceReducer(createThirdPieceState(), { type: "start" }),
      { type: "submit" },
    );
    expect(incomplete).toMatchObject({
      phase: "settings",
      status: "needs-review",
      recoveredPieces: 0,
    });
    const complete = thirdPieceReducer(secureDevice(), { type: "submit" });
    expect(complete).toMatchObject({ phase: "complete", recoveredPieces: 1 });
  });

  it("does not accept weak lock choices", () => {
    let state = secureDevice();
    state = thirdPieceReducer(state, {
      type: "choose-lock",
      lockChoice: "short-pin",
    });
    expect(thirdPieceReducer(state, { type: "submit" }).phase).toBe("settings");
  });

  it("round-trips valid progress and rejects fabricated completion", () => {
    const state = thirdPieceReducer(createThirdPieceState(), { type: "start" });
    expect(parseThirdPieceState(serializeThirdPieceState(state))).toEqual(
      state,
    );
    const fabricated = JSON.stringify({
      version: 1,
      state: { phase: "complete", recoveredPieces: 1 },
    });
    expect(parseThirdPieceState(fabricated)).toEqual(createThirdPieceState());
  });
});
