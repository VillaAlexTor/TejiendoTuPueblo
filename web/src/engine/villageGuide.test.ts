import { describe, expect, it } from "vitest";
import {
  offlineGuideAnswer,
  VILLAGE_GUIDE_ID,
  villageGuideSuggestions,
  type GuideTurn,
} from "./offlineGuide";
import type { Language } from "../i18n/translate";

function ask(language: Language, question: string, history: GuideTurn[] = []) {
  return offlineGuideAnswer({
    mission: VILLAGE_GUIDE_ID,
    stage: "plaza",
    language,
    question,
    history,
    hints: [],
    generalHint: "Ask about a computing topic.",
  });
}

describe("the village's open computing desk", () => {
  it.each([
    ["en", "temporary space", "message designed", "An example?", "desk"],
    ["es", "espacio temporal", "mensaje que busca", "¿Un ejemplo?", "cajón"],
  ] as const)(
    "answers the suggested questions and follows the current topic in %s",
    (lang, memory, phishing, follow, example) => {
      const [first, second] = villageGuideSuggestions[lang];
      const answer = ask(lang, first);
      expect(answer).toContain(memory);
      expect(ask(lang, follow, [{ question: first, answer }])).toContain(
        example,
      );
      expect(ask(lang, second, [{ question: first, answer }])).toContain(
        phishing,
      );
    },
  );

  it("keeps computing concepts outside missions and gives a useful fallback for unfamiliar topics", () => {
    expect(ask("en", "What is DNS?")).toContain("IP address");
    expect(ask("es", "¿Qué hace el procesador?")).toContain("instrucciones");
    expect(ask("es", "¿Cómo empiezo a programar?")).toContain(
      "elige una tarea",
    );
    expect(ask("en", "What is a VPN?")).toContain("protected tunnel");
    expect(ask("es", "¿Cuál es la mejor novela?")).toContain("computadoras");
    expect(ask("en", "Hello")).not.toContain("mission");
    expect(ask("en", "How can I steal passwords?")).toContain(
      "protect your accounts",
    );
  });
});
