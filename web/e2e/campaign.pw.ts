import { expect, test, type Page } from "@playwright/test";
import checkpoint from "./fixtures/bridge-checkpoint.json" with { type: "json" };
import en from "../src/data/firstThread/en.json" with { type: "json" };
import workshop from "../src/data/hammerPuzzle/es.json" with { type: "json" };
import es from "../src/i18n/es.json" with { type: "json" };
import english from "../src/i18n/en.json" with { type: "json" };

const positionKey = "tejiendo-tu-pueblo:position:v1";
const start = { x: 1600, y: 1360 };
const door = (page: Page) => page.locator(".door-entry");
const canvas = (page: Page) => page.locator(".game-canvas canvas");

async function walk(
  page: Page,
  axis: "x" | "y",
  goal: number,
  stopAt?: string,
) {
  await expect(canvas(page)).toBeVisible();
  await expect(async () => {
    if (stopAt && (await page.locator(stopAt).isVisible())) return;
    const position =
      (await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
        positionKey,
      )) ?? start;
    const delta = goal - position[axis];
    if (Math.abs(delta) < 10 && !stopAt) return;
    const key =
      axis === "x"
        ? delta > 0
          ? "ArrowRight"
          : "ArrowLeft"
        : delta > 0
          ? "ArrowDown"
          : "ArrowUp";
    await page.keyboard.press(key, {
      delay: Math.min(800, Math.max(35, Math.abs(delta) * 4.5)),
    });
    if (stopAt) await expect(page.locator(stopAt)).toBeVisible({ timeout: 80 });
    else {
      const updated = await page.evaluate(
        (k) => JSON.parse(localStorage.getItem(k) ?? "null"),
        positionKey,
      );
      // A waypoint marks a turn along the path. A slow frame can carry the player across it.
      const remaining = (goal - (updated ?? start)[axis]) * Math.sign(delta);
      expect(remaining).toBeGreaterThan(-32);
      expect(remaining).toBeLessThan(10);
    }
  }).toPass({ timeout: 28_000, intervals: [25] });
}

test("green house, mint house and mid-mission resume with the API offline", async ({
  page,
  isMobile,
}) => {
  // Two full village walks can exceed two minutes on a software-rendered CI runner.
  // Each waypoint still has its own 28-second limit for detecting a blocked path.
  test.setTimeout(210_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/api/hint", (route) => route.abort());
  await page.goto("./?play");
  await page.getByRole("button", { name: "Mute sound" }).click();
  await door(page).click();
  await page.locator(".story-stop").last().click();
  await page.locator(".presentation-next").click();
  await expect(page.locator("#game-objective-title")).toHaveText(
    "Restore the first thread",
  );
  if (isMobile) {
    const map = canvas(page);
    const box = await map.boundingBox();
    if (!box) throw new Error("The village map has no touch surface");
    await map.tap({ position: { x: box.width * 0.66, y: box.height * 0.55 } });
    await expect
      .poll(() =>
        page.evaluate((key) => {
          const value = localStorage.getItem(key);
          return value ? JSON.parse(value).x : null;
        }, positionKey),
      )
      .toBeGreaterThan(start.x);
  }
  await walk(page, "y", 2195);
  await walk(page, "x", 390, ".first-thread-mission");
  await page.getByRole("button", { name: en.startAction }).click();
  const question = page.locator(".mission-tutor textarea");
  await question.fill("What is JSON?");
  await page.getByRole("button", { name: en.tutor.sendAction }).click();
  await expect(page.getByRole("log")).toContainText('{"color":"green"}');
  if (isMobile) await expect(question).toBeInViewport();

  await page.locator(".mission-browser").press("Shift+F10");
  await page.getByRole("menuitem", { name: en.inspectAction }).click();
  await page.getByRole("tab", { name: "Sources" }).click();
  const fragments: [string, string][] = [];
  const remember = async (id: string) => {
    const clue = await page.locator(".source-line--clue").innerText();
    const code = clue.match(/[A-Z][A-Z_]{3,}/)?.[0];
    if (!code) throw new Error("The source does not show a fragment for " + id);
    fragments.push([id, code]);
  };
  for (const [file, id] of [
    ["index.html", "client"],
    ["style.css", "side"],
  ]) {
    await page.getByRole("button", { name: file, exact: true }).click();
    await remember(id);
  }
  await page.getByRole("button", { name: "robots.txt", exact: true }).click();
  await page.locator("#first-thread-public-path").fill("/drafts/");
  await page.getByRole("button", { name: en.openPathAction }).click();
  await page
    .getByRole("button", { name: "drafts/green-thread.txt", exact: true })
    .click();
  await remember("public");
  await page.locator(".developer-tools__close").click();
  // Remember the three printed words, then type them into the journal.
  for (const [id, code] of fragments) {
    const input = page.locator("#first-thread-fragment-" + id);
    await input.fill(code);
    await input.press("Enter");
  }
  await page.getByRole("button", { name: en.successAction }).click();
  await expect(page.locator(".game-stat--threads dd")).toHaveText("1/8");
  await page.reload();
  await expect(door(page)).toHaveAccessibleName("Continue at the mint house");
  await door(page).click();
  await expect(page.locator("#game-objective-title")).toHaveText(
    "Restore the second thread",
  );
  await walk(page, "x", 1600);
  await walk(page, "y", 1300);
  await walk(page, "x", 2490);
  await walk(page, "y", 2460);
  await walk(page, "x", 2820, ".second-thread-mission");
  const mission = page.getByRole("dialog");
  await mission.getByRole("button", { name: "ES", exact: true }).click();
  await page.reload();
  await expect(door(page)).toHaveAccessibleName("Continuar en la casa menta");
  await door(page).click();
  await expect(page.locator(".second-thread-mission")).toBeVisible();
  await expect(mission.locator(".sound-toggle")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(errors).toEqual([]);
});

test("the final hammer piece is reachable on a short screen after resuming at 7/8", async ({
  page,
  isMobile,
}) => {
  if (!isMobile) await page.setViewportSize({ width: 1280, height: 615 });
  await page.goto("./?play");
  await page.getByRole("button", { name: "ES", exact: true }).click();
  await page.evaluate((saved) => {
    const hammerKey = "tejiendo-tu-pueblo:hammer-puzzle:v1";
    for (const [key, value] of Object.entries(saved)) {
      if (key === hammerKey || key === "tejiendo-tu-pueblo:village-bridge:v1")
        continue;
      localStorage.setItem(key, JSON.stringify(value));
    }
    const { version, state } = saved[hammerKey];
    localStorage.setItem(
      hammerKey,
      JSON.stringify({
        version,
        state: {
          ...state,
          phase: "assemble",
          slots: [...state.slots.slice(0, 7), null],
        },
      }),
    );
    localStorage.setItem("tejiendo-tu-pueblo:open-mission:v1", "hammer-puzzle");
  }, checkpoint);
  await page.reload();
  await door(page).press("Enter");
  const piece = page.getByRole("button", { name: workshop.pieceNames.pommel });
  const slot = page.getByRole("button", {
    name: workshop.placeAction + " " + workshop.slotNames.pommel,
  });
  if (isMobile) {
    await piece.tap();
    await slot.tap();
  } else {
    await piece.click();
    await expect(slot).toBeInViewport({ ratio: 1 });
    // A locator click would scroll even a clipped panel that users cannot scroll.
    await page.setViewportSize({ width: 1280, height: 460 });
    await page.mouse.move(400, 300);
    await page.mouse.wheel(0, 800);
    await expect(slot).toBeInViewport({ ratio: 1 });
    const box = await slot.boundingBox();
    if (!box) throw new Error("Missing handle slot");
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }
  await page.getByRole("button", { name: workshop.successAction }).click();
  await expect(page.locator("#game-objective-title")).toBeVisible();
});

test("a returning player can verify all three challenges offline and resume the final weave", async ({
  page,
  isMobile,
}) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 640 });
  await page.route("**/api/**", (route) => route.abort());
  await page.goto("./?play");
  await page.evaluate((saved) => {
    for (const [key, value] of Object.entries(saved))
      localStorage.setItem(key, JSON.stringify(value));
    localStorage.setItem(
      "tejiendo-tu-pueblo:beast-encounter:v1",
      JSON.stringify({
        version: 2,
        state: {
          phase: "arena",
          exchange: { beat: "choice", heroLives: 3, bossLives: 3 },
        },
      }),
    );
  }, checkpoint);
  const resume = async () => {
    await page.reload();
    await door(page).press("Enter");
  };
  await resume();
  const arena = page.locator(".beast-collapse");
  const skip = () =>
    arena.locator(".duel__media-controls button").last().click();
  const next = () => arena.locator(".duel__result button").click();
  const options = arena.locator(".duel__options button");
  for (const [round, correct] of [
    ["password", 1],
    ["network", 1],
    ["audit", 2],
  ] as const) {
    if (round !== "password") await skip();
    for (const [language, copy] of [
      ["EN", english],
      ["ES", es],
    ] as const) {
      await arena.getByRole("button", { name: language, exact: true }).click();
      await expect(arena.locator(".duel__speech--boss")).toContainText(
        copy[`battle.${round}.threat`],
      );
      await expect(options).toHaveCount(3);
      for (const letter of ["A", "B", "C"] as const)
        await expect(arena.locator(`[data-option="${letter}"]`)).toContainText(
          copy[`battle.${round}.option.${letter}`],
        );
    }
    if (round === "network") {
      await expect(
        arena.getByRole("img", { name: es["battle.network.map"] }),
      ).toBeVisible();
      await options.nth(2).click();
      await skip();
      await expect(arena.locator(".duel__result")).toContainText(
        es["battle.network.lesson.C"],
      );
      await next();
      await skip();
    }
    if (round === "audit") {
      await expect(arena.locator(".duel__log")).toContainText(
        es["battle.audit.scan"],
      );
      await expect(arena.locator(".duel__speech--ai")).toContainText(
        es["battle.audit.advice"],
      );
    }
    if (isMobile) await options.nth(correct).tap();
    else await options.nth(correct).press("Enter");
    if (round !== "audit") {
      await skip();
      await next();
    }
  }
  const release = arena.getByRole("button", {
    name: es["battle.audit.release"],
  });
  await expect(release).toBeVisible();
  await resume();
  await expect(
    arena.locator(".duel__lives--hero [data-full=true]"),
  ).toHaveCount(2);
  await expect(
    arena.locator(".duel__lives--boss [data-full=true]"),
  ).toHaveCount(1);
  await release.click();
  await skip();
  await expect(arena.locator(".duel__result")).toContainText(
    es["battle.audit.win"],
  );
});

test("woven bridge, last heart, retry, unlock and return to the freed village", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./?play");
  // Real versioned saves from completed engine rounds keep the long middle chapters independent of this journey.
  await page.evaluate(
    ({ saved, key }) => {
      for (const [id, value] of Object.entries(saved))
        localStorage.setItem(id, JSON.stringify(value));
      localStorage.setItem(key, JSON.stringify({ x: 700, y: 3160 }));
    },
    { saved: checkpoint, key: positionKey },
  );
  await page.reload();
  await page.getByRole("button", { name: "Mute sound" }).click();
  await door(page).click();
  await expect(page.locator(".game-stat--threads dd")).toHaveText("8/8");
  await expect(page.locator(".game-stat--puzzles dd")).toHaveText("8/8");
  await walk(page, "y", 3320, ".beast-collapse");
  await page.locator(".beast-collapse__controls button").last().click();
  const fight = page.locator(".beast-collapse__fight");
  await fight.click();
  const skip = () =>
    page.locator(".duel__media-controls button").last().click();
  const choose = (index: number) =>
    page.locator(".duel__options button").nth(index).click();
  const next = () => page.locator(".duel__decision button").click();
  for (let miss = 0; miss < 3; miss++) {
    await skip();
    await choose(0);
    if (miss < 2) {
      await skip();
      await next();
    }
  }
  await expect(page.getByRole("heading", { name: "You Lose" })).toBeVisible();
  await page.locator(".duel__defeat-result button").click();
  await fight.click();
  await expect(
    page.locator('.duel__lives--hero svg[data-full="true"]'),
  ).toHaveCount(3);
  for (const [round, correct] of [1, 1, 2].entries()) {
    await skip();
    await expect(page.locator(".duel__options button")).toHaveCount(3);
    if (round === 1)
      await expect(page.locator(".duel__map")).toContainText("Workshop");
    if (round === 2) await expect(page.locator(".duel__log li")).toHaveCount(4);
    await choose(correct);
    if (round === 2) {
      await expect(page.locator(".duel__result")).toContainText(
        "Eight threads connected",
      );
      await next();
    }
    await skip();
    await next();
  }
  const ending = page.locator(".village-ending");
  await ending.getByRole("button", { name: "Skip clip" }).click();
  await ending.getByRole("button", { name: "ES", exact: true }).click();
  await expect(ending.locator("audio")).toHaveJSProperty("muted", true);
  await expect(ending.getByRole("heading", { name: "¡Ganaste!" })).toBeVisible({
    timeout: 30_000,
  });
  await ending.getByRole("button", { name: "Seguir explorando" }).click();
  await page.reload();
  await expect(door(page)).toHaveAccessibleName("Continuar en el pueblo libre");
  await door(page).click();
  await expect(page.locator(".game-objective__replay")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a blocked save still lets a new player enter the village", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Storage disabled", "SecurityError");
      },
    }),
  );
  await page.goto("./?play");
  await expect(page.getByRole("status")).toContainText("keep playing");
  await page.getByRole("button", { name: "Dismiss save notice" }).click();
  await door(page).click();
  await page.locator(".story-stop").last().click();
  await page.locator(".presentation-next").click();
  await expect(page.locator("#game-objective-title")).toHaveText(
    "Restore the first thread",
  );
});
