import { expect, test } from "@playwright/test";
import checkpoint from "./fixtures/bridge-checkpoint.json" with { type: "json" };
import en from "../src/data/sixthThread/en.json" with { type: "json" };
import es from "../src/data/sixthThread/es.json" with { type: "json" };

test("Mara’s guide remembers a follow-up across a service failure and resets context when the evidence or language changes", async ({
  page,
}) => {
  const requests: {
    question: string;
    history?: { question: string; answer: string }[];
    level: number;
    lang: string;
    situation: { stage: string };
  }[] = [];
  await page.route("**/api/hint", async (route) => {
    const body = route.request().postDataJSON();
    requests.push(body);
    if (requests.length !== 1) return route.abort();
    return route.fulfill({
      json: {
        source: "ai",
        level: 1,
        answer:
          "The account history is visible to whoever is writing. How could you reach Mara using a number saved before today?",
        followUps: [],
      },
    });
  });
  await page.goto("./?play");
  await page.evaluate((saved) => {
    for (const gate of [
      "first-thread",
      "second-thread",
      "third-thread",
      "fourth-thread",
      "plaza-card",
      "fifth-thread",
    ]) {
      const key = "tejiendo-tu-pueblo:" + gate + ":v1";
      localStorage.setItem(
        key,
        JSON.stringify(saved[key as keyof typeof saved]),
      );
    }
    localStorage.setItem("tejiendo-tu-pueblo:open-mission:v1", "sixth-thread");
  }, checkpoint);
  await page.reload();
  await page.locator(".door-entry").click();
  const mission = page.getByRole("dialog");
  await mission.getByRole("button", { name: en.startAction }).click();
  const composer = mission.locator(".mission-tutor textarea");
  const reply = mission.locator(".mission-tutor__message--assistant").last();
  const ask = async (q: string) => {
    await composer.fill(q);
    await composer.press("Enter");
  };
  const first = "Does the amount establish Mara’s identity?";
  await ask(first);
  await expect(reply).toContainText(en.tutor.sources.ai);
  await ask("An example?");
  await expect(reply).toContainText("pharmacy");
  await expect(reply).toContainText(en.tutor.sources.offline);
  expect(requests[1].history?.[0].question).toBe(first);
  await ask("What next?");
  await expect(reply).toContainText("contact you already had");
  expect(requests[2].level).toBe(1);
  expect(requests[2].history).toHaveLength(2);
  await mission.getByRole("button", { name: en.inspectContactAction }).click();
  await mission.getByRole("button", { name: en.inspectPaymentAction }).click();
  await ask("Another clue");
  await expect(reply).toContainText("before it arrived");
  expect(requests[3]).toMatchObject({
    level: 1,
    situation: { stage: "inspected" },
  });
  expect(requests[3].history).toBeUndefined();
  await mission.getByRole("button", { name: "ES", exact: true }).click();
  await ask("¿Qué demuestran los detalles de la compra?");
  await expect(reply).toContainText("contacto que ya tenías");
  await expect(reply).toContainText(es.tutor.sources.offline);
  expect(requests[4].lang).toBe("es");
  expect(requests[4].history).toBeUndefined();
});
