export const TRUST_MISSION_IDS = [
  "first-thread",
  "second-thread",
  "third-thread",
  "fourth-thread",
  "fifth-thread",
  "sixth-thread",
  "seventh-thread",
  "eighth-thread",
  "third-piece",
  "fourth-piece",
  "fifth-piece",
  "sixth-piece",
  "seventh-piece",
  "hammer-puzzle",
] as const;

export type TrustMissionId = (typeof TRUST_MISSION_IDS)[number];

const PENALIZED_OUTCOMES: Readonly<Record<TrustMissionId, ReadonlySet<string>>> =
  Object.freeze({
    "first-thread": new Set(["invalid"]),
    "second-thread": new Set(["invalid-base64", "invalid-json", "denied"]),
    "third-thread": new Set(["mismatch", "wrong-defense"]),
    "fourth-thread": new Set([
      "incorrect-classification",
      "repair-incomplete",
    ]),
    "fifth-thread": new Set(["classification-incorrect"]),
    "sixth-thread": new Set(["sent-without-verifying"]),
    "seventh-thread": new Set([
      "stall-incorrect",
      "payment-incorrect",
      "decision-unsafe",
    ]),
    "eighth-thread": new Set([
      "evidence-incorrect",
      "response-incorrect",
      "backup-unsafe",
    ]),
    "third-piece": new Set(["needs-review"]),
    "fourth-piece": new Set([
      "audit-incorrect",
      "passphrase-personal",
      "mfa-code-incorrect",
      "recovery-unsafe",
    ]),
    "fifth-piece": new Set([
      "address-unsafe",
      "certificate-incorrect",
      "downgrade-unsafe",
      "repair-incorrect",
    ]),
    "sixth-piece": new Set([
      "photo-incorrect",
      "post-unsafe",
      "clone-incorrect",
    ]),
    "seventh-piece": new Set([
      "session-incorrect",
      "contain-unsafe",
      "verify-incorrect",
    ]),
    "hammer-puzzle": new Set(["wrong-slot"]),
  });

export function shouldPenalizeTrust(
  missionId: TrustMissionId,
  outcome: string | undefined,
): boolean {
  return outcome !== undefined && PENALIZED_OUTCOMES[missionId].has(outcome);
}
