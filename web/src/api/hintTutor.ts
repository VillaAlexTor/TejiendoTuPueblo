import type { Language } from "../i18n/translate";
import {
  guideBoundaryAnswer,
  guideStage,
  type GuideTurn,
} from "../engine/offlineGuide";
import {
  shareableGuideTurn,
  guideSubject,
  guideContinuation,
  normalized,
  unsupportedGuideClaim,
} from "../engine/guideBoundaries";
import {
  containsGuidePrivateData,
  privateGuideObservation,
  privateGuideReply,
} from "../engine/guidePrivacy";

export type HintTutorSource = "ai" | "offline" | "cache";

export type HintTutorResponse = Readonly<{
  answer: string;
  level: number;
  followUps: readonly string[];
  source: HintTutorSource;
}>;

type HintTutorRequest = Readonly<{
  attackId: string;
  language: Language;
  level: number;
  question: string;
  history?: readonly GuideTurn[];
  situation: Readonly<Record<string, unknown>>;
  signal?: AbortSignal;
}>;

const SESSION_KEY = "weave-your-village:tutor-session";
const COOLDOWN_KEY = "weave-your-village:tutor-retry-at";
let retryAt = 0;
let ephemeralSession: string | undefined;

function cooldownDeadline() {
  try {
    const stored = Number(window.sessionStorage.getItem(COOLDOWN_KEY));
    if (Number.isFinite(stored)) return Math.max(retryAt, stored);
  } catch {
    // In-memory cooldowns still work when browser storage is unavailable.
  }
  return retryAt;
}

function rememberCooldown(header: string | null) {
  retryAt = Math.max(cooldownDeadline(), nextAttempt(header, Date.now()));
  try {
    window.sessionStorage.setItem(COOLDOWN_KEY, String(retryAt));
  } catch {
    // This tab can keep the deadline in memory.
  }
}

function nextAttempt(header: string | null, now: number) {
  if (header !== null && /^\d+$/.test(header)) {
    const seconds = Number(header);
    if (Number.isSafeInteger(seconds)) return now + seconds * 1000;
  }
  const date = header ? Date.parse(header) : NaN;
  return Number.isFinite(date) ? Math.max(now, date) : now + 60_000;
}

function getSessionId(): string {
  try {
    const current = window.sessionStorage.getItem(SESSION_KEY);
    if (current) return current;
    const created = crypto.randomUUID();
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    ephemeralSession ??= Array.from(
      crypto.getRandomValues(new Uint8Array(16)),
      (byte) => byte.toString(16).padStart(2, "0"),
    ).join("");
    return ephemeralSession;
  }
}

function isHintTutorResponse(value: unknown): value is HintTutorResponse {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<HintTutorResponse>;
  return (
    typeof candidate.answer === "string" &&
    /[^\s\p{Cf}]/u.test(candidate.answer) &&
    Array.from(candidate.answer).length <= 600 &&
    [1, 2, 3].includes(candidate.level ?? 0) &&
    Array.isArray(candidate.followUps) &&
    candidate.followUps.every(
      (item) => typeof item === "string" && item.trim().length > 0,
    ) &&
    ["ai", "offline", "cache"].includes(candidate.source ?? "")
  );
}

export async function askHintTutor({
  attackId,
  language,
  level,
  question,
  history,
  situation,
  signal,
}: HintTutorRequest): Promise<HintTutorResponse> {
  const local = privateGuideObservation(situation)
    ? privateGuideReply[language]
    : guideBoundaryAnswer(
        attackId,
        language,
        question,
        guideStage(situation),
        history?.at(-1),
      );
  if (local) {
    return {
      answer: local,
      source: "offline",
      level,
      followUps: [],
    };
  }
  if (Date.now() < cooldownDeadline()) throw new Error("Tutor cooldown active");
  const safeHistory = history?.filter((turn) =>
    shareableGuideTurn(turn, attackId),
  );
  const baseURL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
  const response = await fetch(`${baseURL}/api/hint`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Game-Session": getSessionId(),
    },
    body: JSON.stringify({
      lang: language,
      attackId,
      level,
      situation,
      question,
      ...(safeHistory?.length ? { history: safeHistory } : {}),
    }),
    signal,
  });

  if (!response.ok) {
    if (response.status === 429 || response.status === 503) {
      rememberCooldown(response.headers.get("Retry-After"));
    }
    throw new Error(`Tutor request failed with status ${response.status}`);
  }
  const result: unknown = await response.json();
  if (
    !isHintTutorResponse(result) ||
    unsupportedGuideClaim(result.answer) ||
    containsGuidePrivateData(result.answer) ||
    (result.source !== "offline" && !guideSubject(attackId, result.answer))
  ) {
    throw new Error("Tutor returned an invalid response");
  }
  if (result.source === "offline" && response.headers.has("Retry-After")) {
    rememberCooldown(response.headers.get("Retry-After"));
  }
  return {
    ...result,
    answer: result.answer.trim(),
    followUps: result.followUps.filter(
      (s) =>
        !unsupportedGuideClaim(s) &&
        !containsGuidePrivateData(s) &&
        (guideSubject(attackId, s) || guideContinuation(normalized(s))),
    ),
  };
}
