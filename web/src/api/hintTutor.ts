import type { Language } from "../i18n/translate";
import type { GuideTurn } from "../engine/offlineGuide";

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

function getSessionId(): string {
  try {
    const current = window.sessionStorage.getItem(SESSION_KEY);
    if (current) return current;
    const created = crypto.randomUUID();
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return "ephemeral-session";
  }
}

function isHintTutorResponse(value: unknown): value is HintTutorResponse {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<HintTutorResponse>;
  return (
    typeof candidate.answer === "string" &&
    typeof candidate.level === "number" &&
    Array.isArray(candidate.followUps) &&
    candidate.followUps.every((item) => typeof item === "string") &&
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
      ...(history?.length ? { history } : {}),
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Tutor request failed with status ${response.status}`);
  }
  const result: unknown = await response.json();
  if (!isHintTutorResponse(result)) {
    throw new Error("Tutor returned an invalid response");
  }
  return result;
}
