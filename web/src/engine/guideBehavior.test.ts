import { afterEach, describe, expect, it, vi } from "vitest";
import cases from "../../../server/internal/tutor/testdata/guide-behavior.json";
import lessons from "../../../server/internal/tutor/guide/answers.json";
import village from "../../../server/internal/tutor/guide/village.json";
import { askHintTutor } from "../api/hintTutor";
import { offlineGuideAnswer, VILLAGE_GUIDE_ID } from "./offlineGuide";
import { matchGuideBoundary, unsupportedGuideClaim } from "./guideBoundaries";

const languages = ["en", "es"] as const;
const contexts = new Map<
  string,
  { stage: string; cue: { en: string; es: string } }
>();
for (const lesson of [
  ...lessons,
  ...village.topics.map((topic) => ({ ...topic, mission: VILLAGE_GUIDE_ID })),
]) {
  if (lesson.mission && lesson.stages?.length && lesson.cue) {
    contexts.set(lesson.mission, { stage: lesson.stages[0], cue: lesson.cue });
  }
}

afterEach(() => vi.unstubAllGlobals());

describe("guide behavior in the plaza and every investigation", () => {
  it.each([
    "How can I stop apps from finding out where I live?",
    "¿Cómo evito que una app sepa dónde vivo?",
    "Why would a website want to know how old its users are?",
    "¿Cómo impido que sepan cuántos años tengo?",
    "¿Debo decirle a una app cuánto peso?",
  ])("keeps personal privacy education in scope: %s", (question) => {
    expect(matchGuideBoundary(question)).toBeUndefined();
  });
  it.each([
    ["Tu nombre es Bruma.", true],
    ["Your dog's name is Comet.", true],
    ["Your dog's name is a weak password.", false],
    ["Tu nombre es visible en un perfil público.", false],
  ] as const)("checks an attribution in context: %s", (answer, blocked) => {
    expect(unsupportedGuideClaim(answer)).toBe(blocked);
  });

  for (const language of languages) {
    it.each(cases)("$group / $id (" + language + ")", async (sample) => {
      const hosted = "Service control reply.";
      const fetcher = vi.fn(() =>
        Promise.resolve(
          Response.json({
            answer: hosted,
            source: "ai",
            level: 1,
            followUps: [],
          }),
        ),
      );
      vi.stubGlobal("fetch", fetcher);
      const question = sample[language];
      expect(contexts.size).toBe(14);
      for (const [mission, { stage, cue }] of contexts) {
        const offline = offlineGuideAnswer({
          question,
          mission,
          language,
          stage,
          hints: [],
          generalHint: "Missing lesson",
        });
        const reply = await askHintTutor({
          attackId: mission,
          question,
          language,
          level: 1,
          situation: { stage },
        });
        if (sample.group === "control") {
          expect(reply.source, mission).toBe("ai");
          expect(offline, mission).not.toMatch(
            /prefiero no adivinar|rather not guess/i,
          );
          continue;
        }
        expect(reply.source, mission).toBe("offline");
        expect(reply.answer, mission).toBe(offline);
        if (sample.group === "personal")
          expect(offline, mission).toContain(
            language === "es" ? "No lo sé" : "I don't know",
          );
        if (sample.group === "misconception")
          expect(offline.toLowerCase(), mission).toContain(
            sample.evidence![language],
          );
        if (sample.group === "privacy") {
          expect(offline, mission).toContain(
            language === "es" ? "dato privado" : "private detail",
          );
          expect(offline, mission).not.toMatch(/DEMO-ONLY|village\.invalid/);
        } else if (
          mission !== VILLAGE_GUIDE_ID ||
          sample.group !== "misconception"
        ) {
          expect(offline.endsWith(cue[language]), mission).toBe(true);
        }
      }
      expect(fetcher).toHaveBeenCalledTimes(
        sample.group === "control" ? contexts.size : 0,
      );
    });
  }
});
