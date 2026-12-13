import answers from "../../../server/internal/tutor/guide/answers.json";
import intents from "../../../server/internal/tutor/guide/intents.json";
import village from "../../../server/internal/tutor/guide/village.json";
import type { Language } from "../i18n/translate";
import {
  containsWords,
  guideDetour,
  situationTopic,
  relatedFollowUp,
  matchGuideBoundary,
  normalized,
  shareableGuideTurn,
} from "./guideBoundaries";
import { containsGuidePrivateData, privateGuideReply } from "./guidePrivacy";

export type GuideTurn = Readonly<{ question: string; answer: string }>;
type GuideEntry = (typeof answers)[number];

export const VILLAGE_GUIDE_ID = "village_general";
export const villageGuideSuggestions = village.suggestions;
const allEntries: GuideEntry[] = [
  ...answers,
  ...village.topics.map((entry) => ({ ...entry, mission: VILLAGE_GUIDE_ID })),
];
const entries = allEntries.map((entry) => ({
  ...entry,
  words: entry.words.map(normalized),
}));
const phrases = (items: readonly string[]) => items.map(normalized);
const direction = phrases(intents.direction);
const examples = phrases(intents.example);
const solutions = phrases(intents.solution);
const continuations = new Set(phrases(intents.follow));
const exampleSubjects = phrases(intents.exampleSubject);
const references = new Set(phrases(intents.reference));
const unknown = entries.find((entry) => entry.id === "unknown")!;
const clarifyExample = entries.find((entry) => entry.id === "clarify-example")!;

export function guideBoundaryAnswer(
  mission: string,
  language: Language,
  question: string,
  stage?: string,
  lastTurn?: GuideTurn,
) {
  if (containsGuidePrivateData(question)) return privateGuideReply[language];
  const boundary = matchGuideBoundary(question, lastTurn);
  const detour = boundary
    ? undefined
    : guideDetour(mission, question, lastTurn);
  if (!boundary && !detour) return;
  const lead = (boundary?.reply ?? detour)?.[language] ?? "";
  if (
    mission === VILLAGE_GUIDE_ID &&
    lead &&
    boundary &&
    boundary.kind !== "personal_unknown"
  )
    return lead;
  const current =
    entries.find(
      (entry) =>
        entry.mission === mission && entry.stages?.includes(stage ?? ""),
    ) ??
    entries.find((entry) => entry.mission === mission && entry.stages?.length);
  return [lead, current?.cue?.[language]].filter(Boolean).join(" ");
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
  privateTurn?: boolean;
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
      if (!question.privateTurn)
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
  if (mission === VILLAGE_GUIDE_ID) {
    const id = situationTopic(text);
    if (id)
      return entries.find(
        (entry) => entry.mission === mission && entry.id === id,
      );
  }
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
  if (
    mission === "sixth_thread_transfer" &&
    best?.mission !== mission &&
    situationTopic(text) === "verification"
  ) {
    return entries.find(
      (entry) => entry.mission === mission && entry.id === "contact",
    );
  }
  return best;
}

function namesNewExampleSubject(text: string) {
  for (const prefix of exampleSubjects) {
    const [, subject] = (" " + text).split(" " + prefix + " ");
    if (subject)
      return !references.has(subject.replace(/ (please|por favor)$/, ""));
  }
  return false;
}

function priorTopic(mission: string, language: Language, turn: GuideTurn) {
  return (
    entries.find(
      (entry) =>
        (!entry.mission || entry.mission === mission) &&
        [
          entry[language],
          entry.example?.[language],
          entry.alternative?.[language],
        ].includes(turn.answer),
    ) ?? matchEntry(mission, normalized(turn.question))
  );
}

function workedExample(
  topic: GuideEntry,
  language: Language,
  history: readonly GuideTurn[],
) {
  const example = topic.example?.[language];
  if (!example) return topic[language];
  const previous = history.map((turn) => turn.answer);
  if (!previous.includes(example)) return example;
  const alternative = topic.alternative?.[language];
  return alternative && !previous.includes(alternative)
    ? alternative
    : clarifyExample[language];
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
  const inVillage = mission === VILLAGE_GUIDE_ID;
  const bounded = guideBoundaryAnswer(
    mission,
    language,
    question,
    stage,
    history.at(-1),
  );
  if (bounded) return bounded;
  const follow =
    continuations.has(text.replace(/ (please|por favor)$/, "")) ||
    relatedFollowUp.test(text);
  const current = entries.find(
    (entry) => entry.mission === mission && entry.stages?.includes(stage ?? ""),
  );
  const wantsSolution = solutions.some((phrase) => containsWords(text, phrase));
  let topic = wantsSolution ? undefined : matchEntry(mission, text);
  const unrelatedExample = example && !topic && namesNewExampleSubject(text);
  if (unrelatedExample)
    return inVillage ? options.generalHint : unknown[language];
  if (!wantsSolution && (follow || example)) {
    if (!topic || follow || topic.id === "greet") {
      topic = undefined;
      for (const turn of history
        .filter((turn) => shareableGuideTurn(turn))
        .reverse()) {
        const previous = priorTopic(mission, language, turn);
        if (
          previous &&
          (previous.mission ||
            ![
              "repair",
              "greet",
              "thanks",
              "frustration",
              "unknown",
              "clarify-example",
            ].includes(previous.id))
        ) {
          topic = previous;
          break;
        }
      }
    }
    topic ??= current;
    if (topic) {
      if (inVillage && topic.id === "plaza" && history.length > 0)
        return options.generalHint;
      const explanation = topic[language];
      if (example || history.at(-1)?.answer === explanation)
        return workedExample(topic, language, history);
      return explanation;
    }
  }
  if (inVillage && current?.cue) {
    if (topic?.aside)
      return topic.aside[language] + " " + current.cue[language];
    if (topic?.id === "greet" || topic?.id === "thanks")
      return current.cue[language];
    if (!topic && !wantsSolution && !requestsGuideHint(question))
      return village.unknownReply[language];
  }
  if (
    !wantsSolution &&
    mission === "sixth_thread_transfer" &&
    (topic?.aside || (!topic && !requestsGuideHint(question) && !follow))
  ) {
    return (
      (topic?.aside ?? unknown.aside)![language] +
      " " +
      (current?.cue?.[language] ?? options.generalHint)
    );
  }
  if (
    topic?.mission === "seventh_thread_qr_payment" &&
    topic.id === "payment" &&
    level === 1
  )
    return topic.cue![language];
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
  return current?.cue
    ? unknown.aside![language] + " " + current.cue[language]
    : unknown[language];
}
