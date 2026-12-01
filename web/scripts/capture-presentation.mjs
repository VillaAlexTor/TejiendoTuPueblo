import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const edgePath =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const outputDir = path.resolve("..", ".impeccable", "review");
const targets = [
  {
    name: "presentation-desktop.png",
    walkName: "presentation-walk-desktop.png",
    historyName: "presentation-history-desktop.png",
    width: 1440,
    height: 900,
  },
  {
    name: "presentation-mobile.png",
    walkName: "presentation-walk-mobile.png",
    historyName: "presentation-history-mobile.png",
    width: 390,
    height: 844,
  },
];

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
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Entrar por la puerta" })
    .click({ force: true });
  await page.locator(".presentation-screen").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(450);
  await page.screenshot({
    path: path.join(outputDir, target.name),
    fullPage: true,
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForTimeout(950);
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(260);
  const alternateAnimation = await page
    .locator(".presentation-character__frame--alternate")
    .evaluate((element) => getComputedStyle(element).animationName);
  if (alternateAnimation !== "presentation-step-alternate") {
    throw new Error(`Walk cycle did not start: ${alternateAnimation}`);
  }
  await page.screenshot({
    path: path.join(outputDir, target.walkName),
    fullPage: true,
  });
  await page.waitForTimeout(600);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Siguiente" }).click();
  await page
    .getByRole("heading", { name: "¿De qué trata este juego?" })
    .waitFor();
  await page.getByRole("button", { name: "Ir a por qué existe" }).click();
  await page
    .getByText(
      "Porque cuidar la vida digital va mucho más allá de evitar estafas: también significa proteger cuentas, contraseñas, dispositivos, redes, pagos y relaciones de confianza.",
    )
    .waitFor();
  await page.getByRole("button", { name: "Ir a cómo se juega" }).click();
  await page
    .getByRole("heading", { name: "¿Cómo vas a protegerlo?" })
    .waitFor();
  await page.getByRole("button", { name: "Siguiente" }).click();
  await page.getByRole("heading", { name: "La historia del pueblo" }).waitFor();
  await page.screenshot({
    path: path.join(outputDir, target.historyName),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Entrar al pueblo" }).click();
  await page.locator(".game-preview").waitFor();
  await page.close();
}

await browser.close();
