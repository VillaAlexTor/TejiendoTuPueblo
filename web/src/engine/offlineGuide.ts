import answers from "../../../server/internal/tutor/guide/answers.json";
import intents from "../../../server/internal/tutor/guide/intents.json";
import type { Language } from "../i18n/translate";

export type GuideTurn = Readonly<{ question: string; answer: string }>;
type GuideEntry = (typeof answers)[number];

function normalized(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const entries = answers.map((entry) => ({
  ...entry,
  words: entry.words.map(normalized),
}));
const phrases = (items: readonly string[]) => items.map(normalized);
const direction = phrases(intents.direction);
const examples = phrases(intents.example);
const solutions = phrases(intents.solution);
const continuations = new Set(phrases(intents.follow));

function containsWords(text: string, words: string) {
  return (" " + text + " ").includes(" " + words + " ");
}

export function requestsGuideHint(question: string) {
  const text = normalized(question);
  if (
    /^(thanks for (your|the) help|thank you for (your|the) help|gracias por (tu|la) ayuda)$/.test(
      text,
    )
  )
    return false;
  return direction.some((phrase) => containsWords(text, phrase));
}

export function guideStage(situation: Readonly<Record<string, unknown>>) {
  const value = situation.stage ?? situation.nextFragment;
  if (value === "client" && situation.inspectorOpen === true)
    return "client-open";
  if (value === "message-review" && typeof situation.emailId === "string")
    return value + "/" + situation.emailId;
  return typeof value === "string" ? value : "";
}

export function guideScope(situation: Readonly<Record<string, unknown>>) {
  return guideStage(situation);
}

// The exchange is kept only while the mission is open. A different email or task starts a fresh context.
export type GuideMessage = Readonly<{
  role: "user" | "assistant";
  text: string;
  scope?: string;
  hintLevel?: number;
}>;

export function recentGuideTurns(
  messages: readonly GuideMessage[],
  scope: string,
): GuideTurn[] {
  const turns: GuideTurn[] = [];
  for (let i = messages.length - 1; i > 0 && turns.length < 2; i--) {
    const reply = messages[i];
    const question = messages[i - 1];
    if (reply.scope !== scope || question.scope !== scope) break;
    if (reply.role === "assistant" && question.role === "user") {
      turns.unshift({ question: question.text, answer: reply.text });
      i--;
    }
  }
  return turns;
}

export function guideHintLevel(
  question: string,
  messages: readonly GuideMessage[],
  scope: string,
) {
  const previous = messages.at(-1);
  const level = previous?.scope === scope ? (previous.hintLevel ?? 0) : 0;
  return Math.min(3, level + (requestsGuideHint(question) ? 1 : 0));
}

function matchEntry(mission: string, text: string): GuideEntry | undefined {
  let best: GuideEntry | undefined;
  let score = 0;
  for (const entry of entries) {
    if (entry.mission && entry.mission !== mission) continue;
    for (const word of entry.words) {
      const weight = word.length + (entry.mission ? 12 : 0);
      if (weight > score && containsWords(text, word)) {
        best = entry;
        score = weight;
      }
    }
  }
  return best;
}

export function offlineGuideAnswer(options: {
  question: string;
  history?: readonly GuideTurn[];
  mission: string;
  language: Language;
  stage?: string;
  level?: number;
  hints: readonly string[];
  generalHint: string;
}): string {
  const {
    mission,
    language,
    question,
    stage,
    history = [],
    level = 1,
  } = options;
  const text = normalized(question);
  const example = examples.some((word) => containsWords(text, word));
  const follow = continuations.has(text.replace(/ (please|por favor)$/, ""));
  const current = entries.find(
    (entry) => entry.mission === mission && entry.stages?.includes(stage ?? ""),
  );
  const wantsSolution = solutions.some((phrase) => containsWords(text, phrase));
  let topic = wantsSolution ? undefined : matchEntry(mission, text);
  if (!wantsSolution && (follow || example)) {
    if (!topic || follow || topic.id === "greet") {
      topic = undefined;
      for (const turn of [...history].reverse()) {
        const previous = matchEntry(mission, normalized(turn.question));
        if (
          previous &&
          (previous.mission ||
            !["repair", "greet", "thanks", "frustration"].includes(previous.id))
        ) {
          topic = previous;
          break;
        }
      }
    }
    topic ??= current;
    if (topic) {
      const explanation = topic[language];
      const illustration = topic.example?.[language];
      if (illustration && (example || history.at(-1)?.answer === explanation))
        return illustration;
      return explanation;
    }
  }
  if (topic && !(topic.id === "greet" && requestsGuideHint(question)))
    return topic[language];
  if (wantsSolution || requestsGuideHint(question) || follow || example) {
    if (current) {
      if (level >= 3 && current.example) return current.example[language];
      if (level >= 2 || !current.cue) return current[language];
      return current.cue[language];
    }
    return (
      options.hints[Math.min(level, options.hints.length) - 1] ??
      options.generalHint
    );
  }
  return entries.find((entry) => entry.id === "unknown")![language];
}
