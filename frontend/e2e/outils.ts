import { expect, test as base, type APIRequestContext, type Page } from "@playwright/test";

/** Every test starts from a new game, and fails if the page throws a JavaScript error. */
export const test = base.extend<{ partieNeuve: void }>({
  partieNeuve: [
    async ({ page, request }, utiliser) => {
      const erreurs: string[] = [];
      page.on("pageerror", (e) => erreurs.push(e.message));
      await envoyer(request, "admin/reset");
      await utiliser();
      expect(erreurs).toEqual([]);
    },
    { auto: true },
  ],
});

export async function envoyer(request: APIRequestContext, route: string, data?: object) {
  const reponse = await request.post(`/api/${route}`, { data });
  expect(reponse.ok(), `${route} : ${reponse.status()}`).toBe(true);
}

export function bouton(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

/** Module 1: watches the sequence on the screen and replays it on the keyboard, up to 8 keys. */
export async function reussirModule1(page: Page) {
  // Notes each key that lights up during the demonstration
  await page.evaluate(() => {
    const vues: string[] = [];
    Object.assign(window, { vues });
    new MutationObserver((changements) => {
      if (!document.body.innerText.includes("observe la séquence")) return;
      for (const { target } of changements) {
        const nom = (target as Element).getAttribute("aria-label") ?? "";
        if (nom.endsWith("allumée")) vues.push(nom.split(" ")[1]);
      }
    }).observe(document.body, { subtree: true, attributeFilter: ["aria-label"] });
  });
  await bouton(page, "OUVRIR LE MODULE").click();

  for (let longueur = 3; longueur <= 8; longueur++) {
    await expect(page.getByText("reproduis-la sur la manette")).toBeVisible({ timeout: 10_000 });
    const sequence = await page.evaluate(() => (window as unknown as { vues: string[] }).vues.splice(0));
    expect(sequence).toHaveLength(longueur);
    for (const touche of sequence) await page.keyboard.press(touche.toLowerCase());
    // The round is over: the game goes on with a longer sequence, or the module is repaired
    await expect(page.getByText("reproduis-la sur la manette")).toBeHidden();
  }
}

/** Module 2: sends the right weight like the scale does, until it is stable for long enough. */
export async function poserLesPerles(page: Page, request: APIRequestContext) {
  await expect(async () => {
    await envoyer(request, "game/weight", { poids: 12, stable: true });
    await expect(page.getByRole("heading", { name: "MODULE RÉPARÉ" })).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 15_000 });
}

/** Goes straight to the ethical choice without playing the modules on the screen. */
export async function allerAuChoix(request: APIRequestContext) {
  await envoyer(request, "game/start");
  await envoyer(request, "game/module");
  await envoyer(request, "game/controls");
  await envoyer(request, "game/module");
  await expect(async () => {
    await envoyer(request, "game/weight", { poids: 12, stable: true });
    const etat = await (await request.get("/api/game/state")).json();
    expect(etat.phase).toBe("HUB");
  }).toPass({ timeout: 15_000 });
  await envoyer(request, "game/module");
  await envoyer(request, "game/message", { value: "SOUS LE CLAVIER" });
  await envoyer(request, "game/module");
  await envoyer(request, "game/password", { value: "HOPPER" });
}
