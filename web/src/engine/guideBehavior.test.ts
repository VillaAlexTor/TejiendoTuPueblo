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
  it("filters off-topic replies, suggestions and history even from an older API", async () => {
    const request = {
      attackId: VILLAGE_GUIDE_ID,
      language: "es" as const,
      level: 1,
      question: "¿Qué es el DNS?",
      situation: { stage: "plaza" },
    };
    const unrelated = "¿Qué flores puedo plantar?";
    const answer = "El DNS permite consultar registros de un dominio.";
    const follow = "¿Qué es una dirección IP?";
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        Response.json({
          source: "cache",
          level: 1,
          answer: "Mezcla harina y agua.",
          followUps: [],
        }),
      )
      .mockResolvedValueOnce(
        Response.json({
          source: "ai",
          level: 1,
          answer,
          followUps: [unrelated, follow],
        }),
      );
    vi.stubGlobal("fetch", fetcher);
    await expect(askHintTutor(request)).rejects.toThrow("invalid response");
    const history = [
      { question: unrelated, answer },
      { question: request.question, answer },
    ];
    const result = await askHintTutor({
      ...request,
      question: "¿Por qué?",
      history,
    });
    expect(result.followUps).toEqual([follow]);
    expect(JSON.parse(String(fetcher.mock.calls[1][1]?.body)).history).toEqual(
      history.slice(1),
    );
  });

  it("keeps a real fraud concern separate from the subject of the purchase", () => {
    const answer = (question: string) =>
      offlineGuideAnswer({
        mission: VILLAGE_GUIDE_ID,
        language: "es",
        stage: "plaza",
        hints: [],
        generalHint: "",
        question,
      });
    expect(
      answer("¿Me están estafando al comprar un perro por internet?"),
    ).toContain("otro canal");
    expect(
      answer("¿Y qué tiene que ver un perro con la seguridad informática?"),
    ).toContain("Se nos fue el tema");
    expect(answer("ola")).toContain("Buenas");
    expect(answer("¿Qué es la ingeniería social?")).toContain("manipular");
    expect(answer("¿Para qué sirve la tríada CIA?")).toContain("integridad");
  });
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

  it.each([
    "Me escribieron de otro número",
    "Me contactaron desde un número distinto",
    "They messaged me from an unfamiliar phone number",
    "A friend asked for cash",
    "Me pidieron plata",
  ])(
    "explains contact verification in both relevant places: %s",
    (question) => {
      for (const mission of [VILLAGE_GUIDE_ID, "sixth_thread_transfer"]) {
        const reply = offlineGuideAnswer({
          mission,
          question,
          language: "es",
          stage: mission === VILLAGE_GUIDE_ID ? "plaza" : "request",
          hints: [],
          generalHint: "",
        });
        expect(reply, mission).toContain("guardado");
      }
    },
  );

  it("uses the situation and preserves its meaning during an outage", () => {
    const answer = (
      question: string,
      history: { question: string; answer: string }[] = [],
    ) =>
      offlineGuideAnswer({
        mission: VILLAGE_GUIDE_ID,
        language: "es",
        stage: "plaza",
        hints: [],
        generalHint: "",
        question,
        history,
      });
    const question =
      "¿Cómo compruebo si una amiga me mandó esa solicitud de dinero?";
    const reply = answer(question);
    expect(reply).toContain("guardado");
    expect(
      answer("¿Cómo lo verifico?", [{ question, answer: reply }]),
    ).toContain("agenda");
    expect(answer("¿Pueden ver mis fotos?")).toMatch(/permiso|privacidad/i);
    expect(answer("Mi compu se congela")).toContain("equipo");
    expect(answer("Mi prima quiere un regalo de cumpleaños")).not.toContain(
      "guardado",
    );
  });

  for (const language of languages) {
    it.each(cases)("$group / $id (" + language + ")", async (sample) => {
      const hosted = "This is a computing question.";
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
