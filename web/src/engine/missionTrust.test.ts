import { describe, expect, it } from "vitest";
import {
  shouldPenalizeTrust,
  TRUST_MISSION_IDS,
  type TrustMissionId,
} from "./missionTrust";

const PENALIZED_EXAMPLES: Readonly<Record<TrustMissionId, string>> = {
  "first-thread": "invalid",
  "second-thread": "denied",
  "third-thread": "mismatch",
  "fourth-thread": "incorrect-classification",
  "fifth-thread": "classification-incorrect",
  "sixth-thread": "sent-without-verifying",
  "seventh-thread": "decision-unsafe",
  "eighth-thread": "backup-unsafe",
  "third-piece": "needs-review",
  "fourth-piece": "recovery-unsafe",
  "fifth-piece": "certificate-incorrect",
  "sixth-piece": "post-unsafe",
  "seventh-piece": "verify-incorrect",
  "hammer-puzzle": "wrong-slot",
};

describe("mission trust outcomes", () => {
  it.each(TRUST_MISSION_IDS)("penalizes a real mistake in %s", (missionId) => {
    expect(
      shouldPenalizeTrust(missionId, PENALIZED_EXAMPLES[missionId]),
    ).toBe(true);
  });

  it.each(TRUST_MISSION_IDS)(
    "does not penalize incomplete or idle input in %s",
    (missionId) => {
      expect(shouldPenalizeTrust(missionId, "idle")).toBe(false);
      expect(shouldPenalizeTrust(missionId, "incomplete")).toBe(false);
      expect(shouldPenalizeTrust(missionId, undefined)).toBe(false);
    },
  );
});
