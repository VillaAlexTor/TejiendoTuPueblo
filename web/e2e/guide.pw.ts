import { expect, test, type Page } from "@playwright/test";
import checkpoint from "./fixtures/bridge-checkpoint.json" with { type: "json" };
import en from "../src/data/sixthThread/en.json" with { type: "json" };
import es from "../src/data/sixthThread/es.json" with { type: "json" };
import villageEn from "../src/data/villageGuide/en.json" with { type: "json" };
import villageEs from "../src/data/villageGuide/es.json" with { type: "json" };

test("the first plaza has an optional bilingual computing chat and pauses walking during typing", async ({ page }) => {
  const requests: { attackId: string; question: string; lang: string; history?: { question: string }[] }[] = [];
  await page.route("**/api/hint", (route) => {
    requests.push(route.request().postDataJSON());
    if (requests.length > 1) return route.abort();
    return route.fulfill({ json: {
      source: "ai", level: 1, followUps: [],
      answer: "RAM holds the data your open apps are working with.",
    } });
  });
  await page.goto("./?play");
  await page.locator(".door-entry").press("Enter");
  await page.locator(".story-stop").last().click();
  await page.locator(".presentation-next").click();
  await expect(page.locator(".game-stat--threads dd")).toHaveText("0/8");
  await expect(page.locator(".game-canvas canvas")).toBeVisible();
  const launcher = page.locator(".village-guide-launcher");
  const chat = page.getByRole("dialog");
  await expect(chat).toHaveCount(0);
  await launcher.focus();
  await launcher.press("Enter");
  await expect(chat).toHaveAccessibleName(villageEn.tutor.title);
  const input = chat.getByRole("textbox");
  const last = chat.locator(".mission-tutor__message--assistant").last();
  const position = () => page.evaluate(() => localStorage.getItem("tejiendo-tu-pueblo:position:v1"));
  const before = await position();
  await input.focus();
  await input.pressSequentially("wasd", { delay: 70 });
  await input.press("ArrowLeft", { delay: 140 });
  await expect(input).toHaveValue("wasd");
  expect(await position()).toBe(before);
  await input.fill("Can you plan a ski holiday for me?");
  await input.press("Enter");
  await expect(last).toContainText("computers");
  await input.fill("Another example?");
  await input.press("Enter");
  await expect(last).toContainText("different question");
  await expect(chat.getByRole("button", { name: "What is RAM?" })).toBeVisible();
  expect(requests).toHaveLength(0);
  await input.fill("How much do I weigh?");
  await input.press("Enter");
  await expect(last).toContainText("I don't know");
  await input.fill("Just guess");
  await input.press("Enter");
  await expect(chat.locator(".mission-tutor__message--assistant").filter({ hasText: "I don't know" })).toHaveCount(2);
  expect(requests).toHaveLength(0);
  await chat.getByRole("button", { name: "What is RAM?" }).click();
  await expect(input).toBeFocused();
  await input.press("Enter");
  await expect(last).toContainText(villageEn.tutor.sources.ai);
  expect(requests[0]).toMatchObject({ attackId: "village_general", lang: "en" });
  expect(requests[0].history).toBeUndefined();
  await page.keyboard.press("Escape");
  await expect(chat).toHaveCount(0);
  await expect(launcher).toBeFocused();
  await page.keyboard.press("ArrowRight", { delay: 250 });
  await expect.poll(position).not.toBe(before);
  await launcher.click();
  await input.fill("An example?");
  await input.press("Enter");
  await expect(last).toContainText("desk");
  expect(requests[1].history?.[0].question).toBe("What is RAM?");
  await chat.getByRole("button", { name: "ES", exact: true }).click();
  await expect(chat).toHaveAccessibleName(villageEs.tutor.title);
  await input.fill("¿Cómo reconozco un correo falso?");
  await input.press("Enter");
  await expect(last).toContainText("otro canal");
  await expect(last).toContainText(villageEs.tutor.sources.offline);
  expect(requests[2].history).toBeUndefined();
  await chat.getByRole("button", { name: villageEs.close }).click();
  await expect(launcher).toBeFocused();
  await expect(page.locator(".game-stat--threads dd")).toHaveText("0/8");
});

async function openMara(page: Page) {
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
  await page.locator(".door-entry").press("Enter");
  const mission = page.getByRole("dialog");
  await mission.getByRole("button", { name: en.startAction }).click();
  return mission;
}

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
  const mission = await openMara(page);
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
  await ask("¿Cómo se llama mi perro?");
  await expect(reply).toContainText("No lo sé");
  await expect(reply).toContainText("vía de contacto tenías antes");
  expect(requests).toHaveLength(5);
});

test("private details stay on the device and a temporary limit never disables the conversation", async ({
  page,
}) => {
  const payloads: string[] = [];
  await page.route("**/api/hint", async (route) => {
    payloads.push(route.request().postData() ?? "");
    if (payloads.length === 1)
      return route.fulfill({
        status: 429,
        headers: {
          "Retry-After": "60",
          "Access-Control-Expose-Headers": "Retry-After",
        },
        body: "{}",
      });
    return route.fulfill({
      json: {
        source: "ai",
        level: 1,
        answer:
          payloads.length === 2
            ? "   "
            : "Use a contact saved before the request.",
        followUps: [],
      },
    });
  });
  const mission = await openMara(page);
  await mission.getByRole("button", { name: "ES", exact: true }).click();
  const composer = mission.locator(".mission-tutor textarea");
  const replies = mission.locator(".mission-tutor__message--assistant");
  const ask = async (question: string) => {
    const before = await replies.count();
    await composer.fill(question);
    await composer.press("Enter");
    await expect(replies).toHaveCount(before + 1);
    return replies.nth(before);
  };
  const privateMessage = await ask(
    "Mi contraseña de ejemplo sería DEMO-SOLO-PRUEBA",
  );
  await expect(privateMessage).toContainText("dato privado");
  await expect(mission.locator(".mission-tutor__log")).not.toContainText(
    "DEMO-SOLO",
  );
  expect(payloads).toHaveLength(0);
  await expect(await ask("¿Y si recuerda lo de ayer?")).toContainText(
    "historial",
  );
  await expect(await ask("¿Mi perro podría ser alcalde?")).toContainText(
    "galletas",
  );
  expect(payloads).toHaveLength(1);
  await page.clock.setFixedTime(new Date(Date.now() + 70_000));
  await expect(
    await ask("¿Cómo funciona la llamada por otro canal?"),
  ).toContainText(es.tutor.sources.offline);
  await expect(await ask("¿Por qué usar un contacto previo?")).toContainText(
    es.tutor.sources.ai,
  );
  expect(payloads).toHaveLength(3);
  expect(payloads.join(" ")).not.toContain("DEMO-SOLO");
});
