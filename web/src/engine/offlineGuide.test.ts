import { describe, expect, it } from "vitest";
import { offlineGuideAnswer } from "./offlineGuide";

const answer = (question: string, previousQuestion?: string) =>
  offlineGuideAnswer({
    language: "es",
    mission: "fifth_thread_phishing",
    question,
    previousQuestion,
    hints: ["Examina el tablón."],
    generalHint: "Observa la evidencia.",
  });

describe("offline conversations", () => {
  it("distinguishes two questions at the same stage and a follow-up in another language", () => {
    expect(answer("¿Por qué hay tanta urgencia?")).toContain(
      "cuenta regresiva",
    );
    expect(answer("sender address?")).toContain("arroba");
    expect(answer("¿Por qué?", "sender address?")).toContain("arroba");
  });
  it("answers conversation and examples without inventing clues", () => {
    expect(answer("heee hi")).toContain("Buenas");
    expect(answer("sos una IA?")).toContain("soy la IA");
    expect(answer("how do I buy a dog?")).toContain("refugio");
    expect(answer("¿Un ejemplo?", "¿Qué es JSON?")).toContain(
      '{"color":"verde"}',
    );
    expect(answer("¿Quién ganó el partido?")).toContain("especialidad");
    expect(answer("¿Qué debería revisar primero?")).toBe("Examina el tablón.");
  });
});
