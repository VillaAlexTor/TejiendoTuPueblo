import { describe, expect, it } from "vitest";
import {
  applyCommunityTrustMistake,
  CRITICAL_TRUST_THRESHOLD,
  createCommunityTrustState,
  isCommunityTrustCritical,
  parseCommunityTrustState,
  serializeCommunityTrustState,
  TRUST_MISTAKE_PENALTY,
} from "./communityTrust";

describe("community trust", () => {
  it("marks trust as critical at thirty or below", () => {
    expect(isCommunityTrustCritical(CRITICAL_TRUST_THRESHOLD + 1)).toBe(false);
    expect(isCommunityTrustCritical(CRITICAL_TRUST_THRESHOLD)).toBe(true);
    expect(isCommunityTrustCritical(0)).toBe(true);
  });

  it("subtracts a fixed penalty for each mistake", () => {
    const initial = createCommunityTrustState();
    const next = applyCommunityTrustMistake(initial);

    expect(next).toEqual({
      value: 100 - TRUST_MISTAKE_PENALTY,
      mistakes: 1,
    });
    expect(initial).toEqual({ value: 100, mistakes: 0 });
  });

  it("never drops below zero", () => {
    let state = createCommunityTrustState();
    for (let index = 0; index < 25; index += 1) {
      state = applyCommunityTrustMistake(state);
    }

    expect(state.value).toBe(0);
    expect(state.mistakes).toBe(25);
  });

  it("round-trips valid saved trust", () => {
    const state = { value: 75, mistakes: 5 };

    expect(
      parseCommunityTrustState(serializeCommunityTrustState(state)),
    ).toEqual(state);
  });

  it("recovers from corrupt or unsupported saves", () => {
    expect(parseCommunityTrustState("not-json")).toEqual(
      createCommunityTrustState(),
    );
    expect(
      parseCommunityTrustState(
        JSON.stringify({ version: 2, state: { value: 50, mistakes: 10 } }),
      ),
    ).toEqual(createCommunityTrustState());
    expect(
      parseCommunityTrustState(
        JSON.stringify({ version: 1, state: { value: -5, mistakes: 1 } }),
      ),
    ).toEqual(createCommunityTrustState());
  });
});
