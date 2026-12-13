import { describe, expect, it } from "vitest";
import lessons from "../../../server/internal/tutor/guide/answers.json";
import {
  guideHintLevel,
  guideScope,
  guideStage,
  offlineGuideAnswer,
  recentGuideTurns,
  type GuideMessage,
} from "./offlineGuide";

const answer = (question: string, previousQuestion?: string) =>
  offlineGuideAnswer({
    language: "es",
    mission: "fifth_thread_phishing",
    question,
    history: previousQuestion
      ? [{ question: previousQuestion, answer: "¿En qué te fijarías?" }]
      : [],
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
    expect(answer("how do I buy a dog?")).toContain("galletas");
    expect(answer("¿Un ejemplo?", "¿Qué es JSON?")).toContain(
      '{"color":"verde"}',
    );
    expect(answer("¿Quién ganó el partido?")).toContain("especialidad");
    expect(answer("¿Qué debería revisar primero?")).toBe("Examina el tablón.");
  });
});

const missions = [
  ...new Set(lessons.map((entry) => entry.mission).filter(Boolean)),
];

describe("stage-specific teaching", () => {
  it.each(missions)(
    "has three different teaching steps in both languages for every stage in %s",
    (mission) => {
      for (const entry of lessons.filter((item) => item.mission === mission)) {
        for (const stage of entry.stages ?? []) {
          for (const language of ["en", "es"] as const) {
            const hints = [1, 2, 3].map((level) =>
              offlineGuideAnswer({
                mission,
                stage,
                language,
                level,
                question: language === "en" ? "What next?" : "¿Qué sigue?",
                hints: [],
                generalHint: "",
              }),
            );
            expect(hints).toEqual([
              entry.cue?.[language],
              entry[language],
              entry.example?.[language],
            ]);
            expect(new Set(hints).size).toBe(3);
            expect(hints.every((hint) => Boolean(hint?.trim()))).toBe(true);
          }
        }
      }
    },
  );

  it("connects a follow-up to the prior topic and respects an explicit change of subject", () => {
    const base = {
      mission: "fifth_thread_phishing",
      stage: "message-review",
      language: "es" as const,
      hints: [],
      generalHint: "",
    };
    const question = "¿Por qué importa la urgencia?";
    const answer = offlineGuideAnswer({ ...base, question });
    const history = [{ question, answer }];
    expect(
      offlineGuideAnswer({ ...base, history, question: "¿Un ejemplo?" }),
    ).toContain("solo por hoy");
    expect(
      offlineGuideAnswer({
        ...base,
        history,
        question: "¿Un ejemplo de JSON?",
      }),
    ).toContain('"verde"');
    expect(
      offlineGuideAnswer({
        ...base,
        history,
        question: "no respondiste a mi pregunta",
      }),
    ).not.toBe(answer);
  });

  it("offers independent contact for Mara and a different example about the known number", () => {
    const base = {
      mission: "sixth_thread_transfer",
      stage: "decision",
      language: "es" as const,
      hints: [],
      generalHint: "",
    };
    expect(
      offlineGuideAnswer({ ...base, question: "Hola, estoy atascado" }),
    ).toContain("fuera de este chat");
    expect(
      offlineGuideAnswer({ ...base, question: "Dame la respuesta" }),
    ).toContain("contacto que ya tenías");
    const question = "¿Basta con que conozca los detalles de la compra?";
    const answer = offlineGuideAnswer({ ...base, question });
    expect(answer).toContain("contacto que ya tenías");
    expect(
      offlineGuideAnswer({
        ...base,
        history: [{ question, answer }],
        question: "un ejemplo",
      }),
    ).toContain("número de la farmacia");
  });
});

describe("short-lived guide context", () => {
  const scope = guideScope({ stage: "message-review", emailId: "marea-alert" });
  const other = guideScope({
    stage: "message-review",
    emailId: "archive-share",
  });
  const pair = (q: string, level: number): GuideMessage[] => [
    { role: "user", text: q, scope, hintLevel: level },
    { role: "assistant", text: "Reply " + q, scope, hintLevel: level },
  ];
  it("sends only the last two completed exchanges for this email", () => {
    expect(guideStage({ nextFragment: "client", inspectorOpen: true })).toBe(
      "client-open",
    );
    const messages = [
      ...pair("first", 0),
      ...pair("second", 1),
      ...pair("third", 1),
    ];
    expect(
      recentGuideTurns(messages, scope).map((turn) => turn.question),
    ).toEqual(["second", "third"]);
    expect(recentGuideTurns(messages, other)).toEqual([]);
    expect(
      guideStage({ stage: "message-review", emailId: "archive-share" }),
    ).toBe("message-review/archive-share");
  });
  it("advances only explicit requests for direction, up to three, and resets on a new email", () => {
    const messages = pair("first", 1);
    for (const q of [
      "hola",
      "Thanks for your help!",
      "Gracias por la ayuda",
      "¿Por qué?",
      "¿Un ejemplo?",
    ])
      expect(guideHintLevel(q, messages, scope)).toBe(1);
    expect(guideHintLevel("Otra pista", messages, scope)).toBe(2);
    expect(guideHintLevel("Another clue", pair("last", 3), scope)).toBe(3);
    expect(guideHintLevel("hello", messages, other)).toBe(0);
  });
});

describe("campaign prompts and conversational detours", () => {
  it.each([
    ["en", "Why do the library helpers have different access rights?", "open it and read", "An example?", "timetable"],
    ["es", "¿Qué permite el acceso de solo lectura?", "abrirlo y leer", "¿Un ejemplo?", "horario"],
  ] as const)(
    "explains read-only access and a follow-up example in %s",
    (language, question, fact, followUp, example) => {
      const context = {
        mission: "fourth_thread_cia",
        stage: "triage",
        language,
        hints: [],
        generalHint: "",
      };
      const answer = offlineGuideAnswer({ ...context, question });
      expect(answer).toContain(fact);
      const next = offlineGuideAnswer({
        ...context,
        question: followUp,
        history: [{ question, answer }],
      });
      expect(next).toContain(example);
    },
  );

  it("explains how an inaccurate original can stay intact and available", () => {
    const ask = (question: string, language: "es" | "en") =>
      offlineGuideAnswer({
        mission: "fourth_thread_cia",
        stage: "triage",
        language,
        question,
        hints: [],
        generalHint: "",
      });
    expect(
      ask("Is an accurate record the same as a readable one?", "en"),
    ).toContain("mistake in the original");
    expect(
      ask("¿Un registro legible prueba que el dato es correcto?", "es"),
    ).toContain("error al anotar");
  });
  const content = import.meta.glob<{ tutor?: { suggestions: string[] } }>(
    "../data/*/{en,es}.json",
    { eager: true, import: "default" },
  );
  const directories = [
    "firstThread",
    "secondThread",
    "thirdThread",
    "fourthThread",
    "fifthThread",
    "sixthThread",
    "seventhThread",
    "eighthThread",
    "thirdPiece",
    "fourthPiece",
    "fifthPiece",
    "sixthPiece",
    "seventhPiece",
  ];
  const fallback = lessons.find((entry) => entry.id === "unknown")!;
  it("understands all 52 questions offered by the mission buttons", () => {
    let buttons = 0;
    for (const dir of directories) {
      const prefix = dir.replace(/(Thread|Piece)/, "_$1_").toLowerCase();
      const topic = lessons.find(
        (entry) => entry.mission.startsWith(prefix) && entry.stages?.length,
      )!;
      for (const language of ["es", "en"] as const) {
        const suggestions =
          content[`../data/${dir}/${language}.json`].tutor!.suggestions;
        for (const question of suggestions) {
          const reply = offlineGuideAnswer({
            question,
            mission: topic.mission,
            stage: topic.stages![0],
            language,
            generalHint: "",
            hints: [],
          });
          expect(reply, question).toBeTruthy();
          expect(reply, question).not.toContain(fallback[language]);
          expect(reply, question).not.toContain(fallback.aside![language]);
          buttons++;
        }
      }
    }
    expect(buttons).toBe(52);
  });
  it("keeps a joke safe, understands yesterday’s order and gives a genuinely different example", () => {
    const base = {
      language: "es" as const,
      mission: "sixth_thread_transfer",
      stage: "decision",
      hints: [],
      generalHint: "",
    };
    const joke = offlineGuideAnswer({
      ...base,
      question: "¿Mi perro podría ser alcalde?",
    });
    expect(joke).toContain("galletas");
    expect(joke).toContain("contacto que ya tenías");
    const question = "¿Y qué pasa si recuerda lo de ayer?";
    const answer = offlineGuideAnswer({ ...base, question });
    expect(answer).toContain("historial");
    const first = {
      question: "¿Un ejemplo?",
      answer: offlineGuideAnswer({
        ...base,
        question: "¿Un ejemplo?",
        history: [{ question, answer }],
      }),
    };
    const second = offlineGuideAnswer({
      ...base,
      question: "Otro ejemplo, por favor",
      history: [first],
    });
    expect(first.answer).toContain("farmacia");
    expect(second).toContain("compañera");
    expect(
      offlineGuideAnswer({
        ...base,
        question: "¿Me das un ejemplo de una receta de pan?",
        history: [first],
      }),
    ).toContain("contacto que ya tenías");
    expect(
      offlineGuideAnswer({
        ...base,
        question: "¿Un ejemplo de cerámica?",
        history: [first],
      }),
    ).not.toContain("farmacia");
  });
});
