import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const edgePath =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const outputDir = path.resolve("..", ".impeccable", "review");
const allTargets = [
  { name: "game-desktop.png", suffix: "desktop", width: 1440, height: 900 },
  { name: "game-compact.png", suffix: "compact", width: 1180, height: 720 },
  { name: "game-mobile.png", suffix: "mobile", width: 390, height: 844 },
];
const captureTarget = process.env.CAPTURE_TARGET;
const targets = captureTarget
  ? allTargets.filter((target) => target.suffix === captureTarget)
  : allTargets;

async function walkToGreenHouse(page) {
  await page.keyboard.down("KeyA");
  await page.waitForTimeout(7200);
  await page.keyboard.up("KeyA");
  await page.keyboard.down("KeyS");
  await page.waitForTimeout(4300);
  await page.keyboard.up("KeyS");
  await page.keyboard.down("KeyD");
  await page.waitForTimeout(800);
  await page.keyboard.up("KeyD");
}

async function completeFirstThread(page, suffix) {
  const mission = page.locator(".first-thread-mission");
  await page
    .getByRole("heading", { name: "Thread 1 — What the Browser Knows" })
    .waitFor();
  const missionDialog = page.getByRole("dialog");
  const missionContainsFocus = await missionDialog.evaluate(
    (element) => document.activeElement === element,
  );
  const villageIsInert = await page
    .locator(".game-preview__world")
    .evaluate((element) => element.inert);
  if (!missionContainsFocus || !villageIsInert) {
    throw new Error(`Mission focus containment failed at ${suffix}`);
  }
  await page.screenshot({
    path: path.join(outputDir, `thread-lesson-${suffix}.png`),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Inspect the noticeboard" }).click();
  const browserSurface = page.locator(".mission-browser");
  const workspaceFocus = await browserSurface.evaluate(
    (element) => document.activeElement === element,
  );
  if (!workspaceFocus) {
    throw new Error(`Workspace focus did not move to the page at ${suffix}`);
  }
  if ((await page.locator(".developer-tools").count()) !== 0) {
    throw new Error(`DevTools opened before Inspect at ${suffix}`);
  }
  await page.screenshot({
    path: path.join(outputDir, `thread-workspace-${suffix}.png`),
    fullPage: true,
  });
  if ((await page.getByText("Show next hint", { exact: true }).count()) !== 0) {
    throw new Error(`Legacy hint control is still visible at ${suffix}`);
  }
  const tutorQuestion = mission.getByLabel(
    "Your question for the Thread Guide",
  );
  await mission.getByText("Questions 0/6", { exact: true }).waitFor();
  await tutorQuestion.fill("What should I inspect first?");
  await mission.getByRole("button", { name: "Send question" }).click();
  await mission
    .getByText(/^(Groq AI|Built-in guide|Saved AI answer)$/)
    .waitFor();
  await mission
    .locator(".mission-tutor__thinking")
    .waitFor({ state: "detached" });
  await mission.getByText("Questions 1/6", { exact: true }).waitFor();
  await page.screenshot({
    path: path.join(outputDir, `thread-tutor-${suffix}.png`),
    fullPage: true,
  });
  await mission.getByRole("button", { name: "ES", exact: true }).click();
  const spanishQuestion = mission.getByLabel(
    "Tu pregunta para la Guía del Hilo",
  );
  await mission.getByText("Preguntas 1/6", { exact: true }).waitFor();
  await spanishQuestion.fill("¿Qué debería inspeccionar primero?");
  await mission.getByRole("button", { name: "Enviar pregunta" }).click();
  await mission
    .getByText(/^(IA de Groq|Guía integrada|Respuesta de IA guardada)$/)
    .waitFor();
  await mission
    .locator(".mission-tutor__thinking")
    .waitFor({ state: "detached" });
  await mission.getByText("Preguntas 2/6", { exact: true }).waitFor();
  await page.screenshot({
    path: path.join(outputDir, `thread-tutor-${suffix}-es.png`),
    fullPage: true,
  });
  await mission.getByRole("button", { name: "EN", exact: true }).click();
  if ((await page.getByRole("button", { name: "index.html" }).count()) !== 0) {
    throw new Error(`Source files appeared before inspection at ${suffix}`);
  }
  if (suffix !== "mobile") {
    await browserSurface.click({ button: "right" });
  } else {
    await browserSurface.dispatchEvent("pointerdown", {
      pointerType: "touch",
      clientX: 190,
      clientY: 520,
    });
    await page.waitForTimeout(600);
    await browserSurface.dispatchEvent("pointerup", {
      pointerType: "touch",
      clientX: 190,
      clientY: 520,
    });
  }
  const inspectMenu = page.getByRole("menu");
  await inspectMenu.waitFor();
  await page.screenshot({
    path: path.join(outputDir, `thread-inspect-${suffix}.png`),
    fullPage: true,
  });
  if (suffix !== "mobile") {
    await page.keyboard.press("Escape");
    await inspectMenu.waitFor({ state: "hidden" });
    await browserSurface.focus();
    await page.keyboard.press("Shift+F10");
    await inspectMenu.waitFor();
  }
  await page.getByRole("menuitem", { name: "Inspect" }).click();
  const elementsTab = page.getByRole("tab", { name: "Elements" });
  await elementsTab.waitFor();
  const inspectFocus = await elementsTab.evaluate(
    (element) => document.activeElement === element,
  );
  if (!inspectFocus) {
    throw new Error(`Inspect did not focus DevTools at ${suffix}`);
  }
  const tutorRegion = page.locator(".first-thread-tutor-region");
  if (!(await tutorRegion.evaluate((element) => element.inert))) {
    throw new Error(`Covered tutor controls remained interactive at ${suffix}`);
  }
  if ((await page.getByRole("button", { name: "index.html" }).count()) !== 0) {
    throw new Error(`Source files appeared before Sources at ${suffix}`);
  }
  await page.getByRole("button", { name: "Close Developer Tools" }).click();
  const closeFocus = await browserSurface.evaluate(
    (element) => document.activeElement === element,
  );
  if (!closeFocus) {
    throw new Error(`Closing DevTools did not restore page focus at ${suffix}`);
  }
  if (await tutorRegion.evaluate((element) => element.inert)) {
    throw new Error(`Tutor controls stayed inert after closing at ${suffix}`);
  }
  if ((await page.locator(".developer-tools").count()) !== 0) {
    throw new Error(`Closed DevTools remained visible at ${suffix}`);
  }
  await page.keyboard.press("Shift+F10");
  await inspectMenu.waitFor();
  await page.keyboard.press("Enter");
  await elementsTab.waitFor();
  const reopenFocus = await elementsTab.evaluate(
    (element) => document.activeElement === element,
  );
  if (!reopenFocus) {
    throw new Error(`Reopening DevTools did not focus Elements at ${suffix}`);
  }
  const sourcesTab = page.getByRole("tab", { name: "Sources" });
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  if ((await sourcesTab.getAttribute("aria-selected")) !== "true") {
    throw new Error(`Tablist arrow navigation failed at ${suffix}`);
  }
  await page.getByRole("button", { name: "index.html" }).waitFor();
  await page.getByRole("button", { name: "index.html" }).click();
  await mission.getByRole("button", { name: "ES", exact: true }).click();
  await page
    .getByText("Esto parece un hilo: CLIENT_", { exact: false })
    .waitFor();
  if (
    (await page.getByRole("button", { name: "Recoger fragmento" }).count()) !==
    0
  ) {
    throw new Error(
      `Automatic fragment collection remained in Spanish at ${suffix}`,
    );
  }
  await page.screenshot({
    path: path.join(outputDir, `thread-index-${suffix}-es.png`),
    fullPage: true,
  });
  await mission.getByRole("button", { name: "EN", exact: true }).click();
  await page
    .getByText("This looks like a thread: CLIENT_", { exact: false })
    .waitFor();
  if (
    (await page.getByRole("button", { name: "Collect fragment" }).count()) !== 0
  ) {
    throw new Error(
      `Automatic fragment collection remained in English at ${suffix}`,
    );
  }
  await page.screenshot({
    path: path.join(outputDir, `thread-index-${suffix}.png`),
    fullPage: true,
  });

  const firstFragment = mission.getByLabel("Thread fragment 1");
  await firstFragment.fill("CLIENT");
  await firstFragment.press("Enter");
  await mission
    .getByText(
      "That fragment does not match. Check the comment in its source file.",
    )
    .waitFor();
  await firstFragment.fill("CLIENT_");
  await firstFragment.press("Enter");
  await mission.getByText("1/3", { exact: true }).waitFor();
  await page.screenshot({
    path: path.join(outputDir, `thread-entry-${suffix}.png`),
    fullPage: true,
  });

  await page.getByRole("button", { name: "style.css" }).click();
  await page
    .getByText("This looks like a thread: SIDE_IS_", { exact: false })
    .waitFor();
  const secondFragment = mission.getByLabel("Thread fragment 2");
  await secondFragment.fill("SIDE_IS_");
  await secondFragment.press("Enter");
  await mission.getByText("2/3", { exact: true }).waitFor();

  await page.getByRole("button", { name: "robots.txt" }).click();
  const publicPath = page.getByLabel(
    "Enter the public route revealed by robots.txt",
  );
  await publicPath.focus();
  await page.keyboard.type("/wasd/");
  if ((await publicPath.inputValue()) !== "/wasd/") {
    throw new Error(
      `Movement keys were captured inside the path input at ${suffix}`,
    );
  }
  await publicPath.fill("/private/");
  await page.getByRole("button", { name: "Open route" }).click();
  await page.getByRole("alert").waitFor();
  await page.screenshot({
    path: path.join(outputDir, `thread-path-${suffix}.png`),
    fullPage: true,
  });
  await publicPath.fill("/drafts/");
  await page.getByRole("button", { name: "Open route" }).click();
  await page
    .getByText("This looks like a thread: PUBLIC", { exact: false })
    .waitFor();
  const thirdFragment = mission.getByLabel("Thread fragment 3");
  await thirdFragment.fill("PUBLIC");
  await thirdFragment.press("Enter");
  await page
    .locator(".first-thread-success")
    .getByRole("heading", { name: "First thread restored" })
    .waitFor();
  const successHeadingHasFocus = await page
    .getByRole("heading", { name: "First thread restored" })
    .evaluate((element) => document.activeElement === element);
  if (!successHeadingHasFocus) {
    throw new Error(`Success focus transition failed at ${suffix}`);
  }
  await page.screenshot({
    path: path.join(outputDir, `thread-success-${suffix}.png`),
    fullPage: true,
  });
  const assertSuccessActionFits = async (language) => {
    const action = mission.getByRole("button", {
      name:
        language === "en"
          ? "Return to the restored village"
          : "Volver al pueblo restaurado",
    });
    const bounds = await action.boundingBox();
    const viewport = page.viewportSize();
    if (!bounds || !viewport || bounds.y + bounds.height > viewport.height) {
      throw new Error(`Success action clipped in ${language} at ${suffix}`);
    }
  };
  await assertSuccessActionFits("en");
  await mission.getByRole("button", { name: "ES", exact: true }).click();
  await mission
    .getByRole("heading", { name: "Primer hilo restaurado" })
    .waitFor();
  await assertSuccessActionFits("es");
  await page.screenshot({
    path: path.join(outputDir, `thread-success-${suffix}-es.png`),
    fullPage: true,
  });
  await mission.getByRole("button", { name: "EN", exact: true }).click();
  await mission
    .getByRole("button", { name: "Return to the restored village" })
    .click();
  await page.getByText("1/8", { exact: true }).waitFor();
  const gameFocusRestored = await page
    .locator(".game-preview__world")
    .evaluate((element) => document.activeElement === element);
  if (!gameFocusRestored) {
    throw new Error(`Game focus restoration failed at ${suffix}`);
  }
}

await mkdir(outputDir, { recursive: true });
const browser = await chromium.launch({
  executablePath: edgePath,
  headless: true,
});

for (const target of targets) {
  const page = await browser.newPage({
    viewport: { width: target.width, height: target.height },
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://127.0.0.1:5173/?play", { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Enter through the door" })
    .click({ force: true });
  await page.locator(".presentation-screen").waitFor();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Go to why it exists" }).click();
  await page.getByRole("button", { name: "Go to how to play" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page
    .getByRole("button", { name: "Enter the village" })
    .click({ force: true });
  await page.locator(".game-preview").waitFor();
  await page.locator(".game-canvas canvas").waitFor();
  await page.getByText("Restore the first thread").waitFor();
  await page.waitForTimeout(750);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  if (overflow) throw new Error(`Horizontal overflow at ${target.width}px`);

  await page.screenshot({
    path: path.join(outputDir, target.name),
    fullPage: true,
  });

  const beforeMove = await page.locator(".game-canvas").screenshot();
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(260);
  await page.keyboard.up("ArrowRight");
  await page.waitForTimeout(80);
  const afterMove = await page.locator(".game-canvas").screenshot();
  if (Buffer.compare(beforeMove, afterMove) === 0) {
    throw new Error(
      `Keyboard movement did not change the scene at ${target.width}px`,
    );
  }

  await walkToGreenHouse(page);
  await completeFirstThread(page, target.suffix);
  await page.close();
}

await browser.close();
