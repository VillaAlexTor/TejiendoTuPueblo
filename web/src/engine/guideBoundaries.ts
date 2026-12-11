import policy from "../../../server/internal/tutor/guide/boundaries.json";
import village from "../../../server/internal/tutor/guide/village.json";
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

function personalTurn(turn: Turn) {
  return (
    asksPersonal(normalized(turn.question)) ||
    Object.values(policy.personalReply).some((start) =>
      turn.answer.startsWith(start),
    )
  );
}

export function shareableGuideTurn(turn: Turn) {
  return (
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
