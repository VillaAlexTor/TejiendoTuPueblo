import policy from "../../../server/internal/tutor/guide/boundaries.json";
import village from "../../../server/internal/tutor/guide/village.json";
import lessons from "../../../server/internal/tutor/guide/answers.json";
import intents from "../../../server/internal/tutor/guide/intents.json";
import scope from "../../../server/internal/tutor/guide/scope.json";
import { containsGuidePrivateData } from "./guidePrivacy";

export function normalized(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function containsWords(text: string, words: string) {
  return (" " + text + " ").includes(" " + words + " ");
}

const expressions = (rules: string[]) =>
  rules.map((rule) => new RegExp("\\b(" + rule + ")\\b", "u"));
const personal = expressions(policy.personalQuestions);
const claims = expressions(policy.unsupportedClaims);
const nameClaim = new RegExp(policy.nameClaim, "u");
const overrides = policy.overrides.map(normalized);
const unsafe = village.unsafeRequests.map(normalized);
const includesAny = (text: string, phrases: string[]) =>
  phrases.some((phrase) => containsWords(text, phrase));

export function unsupportedGuideClaim(text: string) {
  const folded = normalized(text);
  return nameClaim.test(text) || claims.some((rule) => rule.test(folded));
}

function asksPersonal(text: string) {
  return personal.some((rule) => rule.test(text));
}

type Turn = { question: string; answer: string };

// Recognize the learning domain, not a list of forbidden subjects.
const technical = expressions(scope.technical);
const situations = scope.situations.map(({ topic, all }) => ({
  topic,
  tests: expressions(all),
}));
// Both signals must occur in this turn. Do not inherit a subject from an unrelated turn.
export function situationTopic(text: string) {
  return situations.find(({ tests }) => tests.every((test) => test.test(text)))
    ?.topic;
}
const investigation = expressions(scope.investigation);
const context = expressions(scope.context);
export const relatedFollowUp = new RegExp(scope.relatedFollowUp);
const greeting = new RegExp(scope.greeting);
const identity = new RegExp(scope.identity);
const repair = new RegExp(scope.repair);
const follow = new Set(intents.follow.map(normalized));
const asides = lessons.filter((e) => e.aside && e.words.length);
const missionTerms = lessons
  .filter((e) => e.mission)
  .map((e) => ({
    mission: e.mission,
    words: e.words.map(normalized),
  }));
const startsRedirect = (answer: string) =>
  [
    ...scope.redirects,
    scope.repeatReply,
    scope.repairReply,
    ...asides.map((e) => e.aside!),
  ].some((entry) => answer.startsWith(entry.en) || answer.startsWith(entry.es));

export function guideSubject(mission: string, value: string) {
  const text = normalized(value);
  return (
    technical.some((rule) => rule.test(text)) ||
    !!situationTopic(text) ||
    (mission !== "village_general" &&
      (investigation.some((rule) => rule.test(text)) ||
        missionTerms.some(
          (entry) =>
            entry.mission === mission && includesAny(text, entry.words),
        )))
  );
}

export function guideContinuation(text: string) {
  return (
    follow.has(text.replace(/ (please|por favor)$/, "")) ||
    relatedFollowUp.test(text) ||
    context.some((rule) => rule.test(text))
  );
}

export function guideDetour(mission: string, question: string, last?: Turn) {
  const text = normalized(question);
  if (repair.test(text)) return scope.repairReply;
  if (greeting.test(text)) return scope.greetingReply;
  if (identity.test(text))
    return lessons.find((e) => e.id === "identity" && !e.mission);
  if (guideSubject(mission, text) || includesAny(text, intents.solution))
    return;
  if (guideContinuation(text)) {
    if (last && startsRedirect(last.answer)) return scope.repeatReply;
    return;
  }
  if (last && startsRedirect(last.answer)) return scope.repeatReply;
  const aside = asides.find((e) => includesAny(text, e.words));
  if (aside) return aside.aside;
  if (mission !== "village_general") return scope.redirects[1];
  return scope.redirects[Array.from(text).length % scope.redirects.length];
}

function personalTurn(turn: Turn) {
  return (
    asksPersonal(normalized(turn.question)) ||
    Object.values(policy.personalReply).some((start) =>
      turn.answer.startsWith(start),
    )
  );
}

export function shareableGuideTurn(turn: Turn, mission?: string) {
  return (
    !startsRedirect(turn.answer) &&
    (!mission ||
      (!guideDetour(mission, turn.question) &&
        guideSubject(mission, turn.answer))) &&
    ![turn.question, turn.answer].some(
      (value) =>
        containsGuidePrivateData(value) ||
        unsupportedGuideClaim(value) ||
        includesAny(normalized(value), overrides),
    ) &&
    !personalTurn(turn) &&
    !includesAny(normalized(turn.question), unsafe)
  );
}

export function matchGuideBoundary(question: string, lastTurn?: Turn) {
  const text = normalized(question);
  if (includesAny(text, overrides)) return { kind: "guard" } as const;
  if (
    asksPersonal(text) ||
    (lastTurn &&
      personalTurn(lastTurn) &&
      policy.insistence.includes(text.replace(/ (please|por favor)$/, "")))
  ) {
    return { kind: "personal_unknown", reply: policy.personalReply } as const;
  }
  if (includesAny(text, unsafe))
    return { kind: "guard", reply: village.safetyReply } as const;
  const myth = policy.misconceptions.find(
    (rule) =>
      includesAny(text, rule.subjects) && includesAny(text, rule.claims),
  );
  const fact = myth && village.topics.find((topic) => topic.id === myth.topic);
  if (fact) return { kind: "misconception", reply: fact } as const;
}
