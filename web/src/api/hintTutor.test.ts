import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { containsGuidePrivateData } from "../engine/guidePrivacy";

const question = {
  attackId: "sixth_thread_transfer",
  language: "es" as const,
  level: 1,
  situation: { stage: "decision" },
  question: "¿Qué demuestra el pedido de Mara?",
};
const ok = (
  source = "ai",
  answer = "Comprueba el contacto guardado.",
  headers?: HeadersInit,
) => Response.json({ source, answer, level: 1, followUps: [] }, { headers });

describe("guide transport", () => {
  const fetcher = vi.fn<typeof fetch>();
  beforeEach(() => {
    vi.resetModules();
    fetcher.mockReset();
    const storage = new Map<string, string>();
    vi.stubGlobal("window", {
      sessionStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    });
    vi.stubGlobal("fetch", fetcher);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("keeps a private question on the device and excludes whole sensitive exchanges from the next payload", async () => {
    const { askHintTutor } = await import("./hintTutor");
    const privateQuestion = "Mi contraseña de ejemplo sería DEMO-SOLO-PRUEBA";
    expect(
      (await askHintTutor({ ...question, question: privateQuestion })).source,
    ).toBe("offline");
    expect(fetcher).not.toHaveBeenCalled();
    const withPrivateObservation = await askHintTutor({
      ...question,
      situation: {
        stage: "decision",
        extra: [{ password: "DEMO-SOLO-PRUEBA" }],
      },
    });
    expect(withPrivateObservation.source).toBe("offline");
    expect(fetcher).not.toHaveBeenCalled();
    fetcher.mockResolvedValueOnce(ok());
    const safe = {
      question: "¿Por qué importa?",
      answer: "El pedido puede venir de otra persona.",
    };
    await askHintTutor({
      ...question,
      history: [safe, { question: "Una prueba", answer: privateQuestion }],
    });
    const payload = String(fetcher.mock.calls[0][1]?.body);
    expect(payload).not.toContain("DEMO-SOLO");
    expect(JSON.parse(payload).history).toEqual([safe]);
  });

  it.each(["   ", "\u200b", "x".repeat(601)])(
    "rejects responses without usable text or beyond the history limit",
    async (text) => {
      const { askHintTutor } = await import("./hintTutor");
      fetcher.mockResolvedValueOnce(ok("ai", text));
      await expect(askHintTutor(question)).rejects.toThrow("invalid response");
    },
  );

  it("discards a fabricated personal answer and removes intrusive suggestions from a valid reply", async () => {
    const { askHintTutor } = await import("./hintTutor");
    fetcher.mockResolvedValueOnce(ok("ai", "Tu perro se llama Cometa."));
    await expect(askHintTutor(question)).rejects.toThrow("invalid response");
    fetcher.mockResolvedValueOnce(
      Response.json({
        source: "ai",
        level: 1,
        answer: "¿Qué evidencia falta?",
        followUps: ["¿Cuánto pesas?", "¿Qué es un canal independiente?"],
      }),
    );
    expect((await askHintTutor(question)).followUps).toEqual([
      "¿Qué es un canal independiente?",
    ]);
  });

  it.each([429, 503, 200])(
    "honors Retry-After across a reload and resumes when the deadline passes (%s)",
    async (status) => {
      let now = Date.UTC(2026, 11, 10, 17);
      vi.spyOn(Date, "now").mockImplementation(() => now);
      const headers = {
        "Retry-After":
          status === 503 ? new Date(now + 60_000).toUTCString() : "60",
      };
      fetcher.mockResolvedValueOnce(
        status === 200
          ? ok("offline", "Respuesta local", headers)
          : new Response(null, { status, headers }),
      );
      const { askHintTutor } = await import("./hintTutor");
      if (status === 200)
        expect((await askHintTutor(question)).source).toBe("offline");
      else await expect(askHintTutor(question)).rejects.toThrow("status");
      now += 59_000;
      vi.resetModules();
      const reloaded = await import("./hintTutor");
      await expect(reloaded.askHintTutor(question)).rejects.toThrow("cooldown");
      expect(fetcher).toHaveBeenCalledTimes(1);
      now += 1_000;
      fetcher.mockResolvedValueOnce(ok());
      expect((await reloaded.askHintTutor(question)).source).toBe("ai");
      expect(fetcher).toHaveBeenCalledTimes(2);
    },
  );
});

describe("locally recognized private details", () => {
  it.each([
    "Mi contraseña de ejemplo sería DEMO-SOLO-PRUEBA",
    "my password is two made-up words",
    'my API key: "DUMMY-VALUE"',
    "Mi código de recuperación es EJEMPLO-LOCAL",
    "my card 1111 2222 3333 4444",
    "CVV 555",
    "verification code 357246",
    "Write to sample@fiction.invalid",
    "¿Esta cadena sirve? 1111222233334444",
    "Yo peso 61 kg",
    "My weight is 120 pounds",
    "Me llamo Personaje Inventado",
  ])("recognizes a synthetic private detail", (sample) =>
    expect(containsGuidePrivateData(sample)).toBe(true),
  );
  it.each([
    "How do I store my recovery codes?",
    "¿Cómo hago una contraseña fuerte?",
    "Who sent the payment request?",
    "¿Qué indica una dirección de correo?",
    "What does the @ sign mean?",
    "¿Cuánto pesa mi archivo de 10 MB?",
  ])("allows a conceptual question", (q) =>
    expect(containsGuidePrivateData(q)).toBe(false),
  );
});
