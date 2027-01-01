import { expect } from "@playwright/test";
import { PORT_CHRONO_COURT } from "../playwright.config";
import { allerAuChoix, bouton, poserLesPerles, reussirModule1, test } from "./outils";

test("partie complète : les 4 modules, le refus, Grace Hopper puis REJOUER", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "CYBERDECK" })).toBeVisible();
  await bouton(page, "LANCER").click({ timeout: 20_000 });
  await expect(page.getByText("0 fragment(s) sur 4")).toBeVisible();

  await test.step("module 1 : contrôles", async () => {
    await reussirModule1(page);
    await expect(page.getByText("01 contrôles")).toBeVisible();
    await expect(page.getByText("si tu lis ceci", { exact: false })).toBeVisible();
    await bouton(page, "CONTINUER").click();
    await expect(page.getByText("1 fragment(s) sur 4")).toBeVisible();
  });

  await test.step("module 2 : capteurs", async () => {
    await bouton(page, "OUVRIR LE MODULE").click();
    await expect(page.getByText("pose les perles sur la balance")).toBeVisible();
    await poserLesPerles(page, request);
    await expect(page.getByText("02 capteurs")).toBeVisible();
    await bouton(page, "CONTINUER").click();
  });

  await test.step("module 3 : données", async () => {
    await bouton(page, "OUVRIR LE MODULE").click();
    await bouton(page, "message.txt").click();
    await expect(page.getByText("VRXV OH FODYLHU")).toBeVisible();
    await page.getByLabel("déchiffrer").fill("sous le clavier");
    await bouton(page, "VALIDER").click();
    await expect(page.getByText("03 données")).toBeVisible();
    await bouton(page, "CONTINUER").click();
  });

  await test.step("module 4 : système, avec une erreur d'abord", async () => {
    await bouton(page, "OUVRIR LE MODULE").click();
    await page.getByRole("textbox").fill("lovelace");
    await page.keyboard.press("Enter");
    await expect(page.getByText("accès refusé", { exact: false })).toBeVisible();
    await page.getByRole("textbox").fill("hopper");
    await page.keyboard.press("Enter");
    await expect(page.getByText("04 système")).toBeVisible();
    // The last fragment can only be read here: the hub does not come back after module 4
    await expect(page.getByText("il est presque libre", { exact: false })).toBeVisible();
    await bouton(page, "CONTINUER").click();
  });

  await test.step("choix, fin libre, Grace Hopper et REJOUER", async () => {
    await bouton(page, "REFUSER").click();
    await expect(page.getByText("respectueux de ta vie privée.", { exact: false })).toBeVisible({ timeout: 20_000 });
    await bouton(page, "QUI ÉTAIT LA VRAIE GRACE HOPPER ?").click();
    await expect(page.getByText("Grace Murray Hopper", { exact: false })).toBeVisible();
    await bouton(page, "REJOUER").click();
    await expect(page.getByRole("heading", { name: "CYBERDECK" })).toBeVisible();
    await expect(page.getByText("modules réparés : 0 / 4")).toBeVisible({ timeout: 20_000 });
  });
});

test("fin fermée : accepter la mise à jour d'Arasaka", async ({ page, request }) => {
  await allerAuChoix(request);
  await page.goto("/");
  await bouton(page, "INSTALLER").click();
  await expect(page.getByText("tes données sont revendues")).toBeVisible({ timeout: 20_000 });
  await bouton(page, "QUI ÉTAIT LA VRAIE GRACE HOPPER ?").click();
  await expect(bouton(page, "REJOUER")).toBeVisible();
});

test("pause : la partie reprend avec les modules déjà réparés", async ({ page, request }) => {
  await page.goto("/");
  await bouton(page, "LANCER").click({ timeout: 20_000 });
  await bouton(page, "OUVRIR LE MODULE").click();
  await request.post("/api/game/controls");
  await bouton(page, "CONTINUER").click();
  await bouton(page, "⌂ ACCUEIL").click();
  await expect(page.getByText("partie en pause")).toBeVisible({ timeout: 20_000 });

  // The timer must not move while the game is paused
  const restant = async () => (await (await request.get("/api/game/state")).json()).remaining_s;
  const avant = await restant();
  await page.waitForTimeout(2500);
  expect(await restant()).toBe(avant);

  await bouton(page, "CONTINUER").click();
  await expect(page.getByText("1 fragment(s) sur 4")).toBeVisible();
});

test("langue : l'anglais est gardé quand on recharge la page", async ({ page }) => {
  await page.goto("/");
  await bouton(page, "EN").click();
  await expect(page.getByText("arasaka is about to wipe this deck", { exact: false })).toBeVisible();
  await page.reload();
  await bouton(page, "START").click({ timeout: 20_000 });
  await expect(bouton(page, "OPEN THE MODULE")).toBeVisible();
});

test.describe("défaite", () => {
  test.use({ baseURL: `http://127.0.0.1:${PORT_CHRONO_COURT}` });

  test("la mise à jour s'installe quand le chrono arrive à zéro", async ({ page }) => {
    await page.goto("/");
    await bouton(page, "LANCER").click({ timeout: 20_000 });
    await expect(bouton(page, "OUVRIR LE MODULE")).toBeVisible();
    await expect(page.getByText("CE QUE TU AURAIS DÉCOUVERT")).toBeVisible({ timeout: 30_000 });
    await bouton(page, "QUI ÉTAIT LA VRAIE GRACE HOPPER ?").click();
    await expect(bouton(page, "REJOUER")).toBeVisible();
  });
});
