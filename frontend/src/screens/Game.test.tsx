import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useGame } from "../hooks/useGame";
import { etat, rendre } from "../test/utils";
import type { GameState } from "../types/game";
import { jouerMusique, reglerVolumeMusique } from "../utils/musique";
import { reglerVolumeEffets } from "../utils/son";
import Game from "./Game";

vi.mock("../hooks/useGame", () => ({ useGame: vi.fn() }));
vi.mock("../utils/son", () => ({ bip: vi.fn(), reglerVolumeEffets: vi.fn() }));
vi.mock("../utils/musique", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../utils/musique")>()),
  reglerVolumeMusique: vi.fn(),
  jouerMusique: vi.fn(),
}));

function actions(state: GameState | null) {
  const ok = () => Promise.resolve(state as GameState);
  return {
    state,
    poids: null,
    usb: null,
    lancer: vi.fn(ok),
    nouvellePartie: vi.fn(ok),
    retourAccueil: vi.fn(ok),
    ouvrirModule: vi.fn(ok),
    reussirControles: vi.fn(ok),
    envoyerPoids: vi.fn(ok),
    envoyerMessage: vi.fn(ok),
    envoyerMotDePasse: vi.fn(ok),
    demanderIndice: vi.fn(() => Promise.resolve({ level: 1 as const, text: "x", answers_left: 2 })),
    choisir: vi.fn(ok),
    allerHopper: vi.fn(ok),
    rejouer: vi.fn(ok),
  };
}

function jouer(state: GameState | null) {
  const a = actions(state);
  vi.mocked(useGame).mockReturnValue(a);
  return a;
}

describe("Game", () => {
  beforeEach(() => {
    vi.mocked(useGame).mockReset();
  });

  it("attend la connexion au backend", () => {
    jouer(null);
    rendre(<Game />);
    expect(screen.getByText(/connexion au deck/)).toBeInTheDocument();
  });

  it.each([
    ["HUB", "OUVRIR LE MODULE"],
    ["MODULE_2", "BALANCE"],
    ["MODULE_3", "CLÉ USB"],
    ["MODULE_4", "SYSTÈME"],
    ["CHOIX", "ARASAKA_UPDATE"],
    ["HOPPER", "QUI ÉTAIT LA VRAIE GRACE HOPPER ?"],
  ] as const)("affiche l'écran de la phase %s", (phase, texte) => {
    jouer(etat({ phase }));
    rendre(<Game />);
    expect(screen.getAllByText(texte).length).toBeGreaterThan(0);
  });

  it("affiche un écran d'attente pour une phase sans écran", () => {
    jouer(etat({ phase: "MODULE_5" }));
    rendre(<Game />);
    expect(screen.getByText(/MODULE_5 : écran à venir/)).toBeInTheDocument();
  });

  it("propose le retour à l'accueil seulement pendant la partie", async () => {
    const a = jouer(etat({ phase: "HUB" }));
    const { unmount } = rendre(<Game />);
    await userEvent.click(screen.getByRole("button", { name: "⌂ ACCUEIL" }));
    expect(a.retourAccueil).toHaveBeenCalledOnce();
    unmount();
    jouer(etat({ phase: "CHOIX" }));
    rendre(<Game />);
    expect(screen.queryByRole("button", { name: "⌂ ACCUEIL" })).not.toBeInTheDocument();
  });

  it("change la langue du jeu", async () => {
    jouer(etat({ phase: "HUB" }));
    rendre(<Game />);
    await userEvent.click(screen.getByRole("button", { name: "EN" }));
    expect(screen.queryByText("OUVRIR LE MODULE")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "EN" })).toHaveAttribute("aria-pressed", "true");
  });

  it("lance la musique de la phase et permet de couper tous les sons", async () => {
    jouer(etat({ phase: "HUB" }));
    rendre(<Game />);
    expect(jouerMusique).toHaveBeenCalled();
    const bouton = screen.getByRole("button", { name: "♪ SON" });
    expect(bouton).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(bouton);
    expect(reglerVolumeMusique).toHaveBeenLastCalledWith(0);
    expect(reglerVolumeEffets).toHaveBeenLastCalledWith(0);
    expect(bouton).toHaveAttribute("aria-pressed", "false");
  });

  it("ouvre les réglages depuis l'accueil, et seulement là", async () => {
    jouer(etat({ phase: "ACCUEIL" }));
    const { rerender } = rendre(<Game />);
    await userEvent.click(screen.getByRole("button", { name: "RÉGLAGES" }));
    expect(screen.getByRole("switch", { name: "BIT, le robot" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "RETOUR" }));
    expect(screen.getByRole("heading", { name: "CYBERDECK" })).toBeInTheDocument();
    jouer(etat({ phase: "HUB" }));
    rerender(<Game />);
    expect(screen.queryByRole("button", { name: "RÉGLAGES" })).not.toBeInTheDocument();
  });

  it("cache BIT et l'effet vieil écran quand ils sont désactivés", async () => {
    jouer(etat({ phase: "ACCUEIL" }));
    const { rerender } = rendre(<Game />);
    await userEvent.click(screen.getByRole("button", { name: "RÉGLAGES" }));
    await userEvent.click(screen.getByRole("switch", { name: "BIT, le robot" }));
    await userEvent.click(screen.getByRole("switch", { name: "effet vieil écran" }));
    expect(document.documentElement.dataset.cathodique).toBe("non");
    await userEvent.click(screen.getByRole("button", { name: "RETOUR" }));
    expect(screen.queryByRole("img", { name: /^BIT/ })).not.toBeInTheDocument();
    jouer(etat({ phase: "HUB" }));
    rerender(<Game />);
    expect(screen.queryByRole("img", { name: /^BIT/ })).not.toBeInTheDocument();
  });

  it("BIT panique quand il reste moins de 2 minutes", () => {
    jouer(etat({ phase: "MODULE_2", remaining_s: 90 }));
    rendre(<Game />);
    expect(screen.getByText("vite ! la mise à jour arrive")).toBeInTheDocument();
  });

  it("BIT se réjouit quand un module est réparé", () => {
    jouer(etat({ phase: "HUB" }));
    const { rerender } = rendre(<Game />);
    jouer(etat({ phase: "HUB", modules: { "1": "repaired", "2": "locked", "3": "locked", "4": "locked", "5": "locked" } }));
    rerender(<Game />);
    expect(screen.getByText("module réparé !")).toBeInTheDocument();
  });

  it("affiche l'écran « module réparé » puis revient au hub", async () => {
    jouer(etat({ phase: "MODULE_3", modules: { "1": "repaired", "2": "repaired", "3": "active", "4": "locked", "5": "locked" } }));
    const { rerender } = rendre(<Game />);
    jouer(etat({ phase: "HUB", modules: { "1": "repaired", "2": "repaired", "3": "repaired", "4": "locked", "5": "locked" } }));
    rerender(<Game />);
    expect(screen.getByText("MODULE RÉPARÉ")).toBeInTheDocument();
    expect(screen.getByText("03 données")).toBeInTheDocument();
    expect(screen.queryByText("OUVRIR LE MODULE")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "CONTINUER" }));
    expect(screen.getByText("OUVRIR LE MODULE")).toBeInTheDocument();
  });

  it("montre le dernier fragment avant le choix éthique", async () => {
    jouer(etat({ phase: "MODULE_4", modules: { "1": "repaired", "2": "repaired", "3": "repaired", "4": "active", "5": "locked" } }));
    const { rerender } = rendre(<Game />);
    jouer(etat({
      phase: "CHOIX",
      modules: { "1": "repaired", "2": "repaired", "3": "repaired", "4": "repaired", "5": "locked" },
      fragments: { fr: ["un", "deux", "trois", "quatre"], en: ["one", "two", "three", "four"] },
    }));
    rerender(<Game />);
    expect(screen.getByText("quatre")).toBeInTheDocument();
    expect(screen.queryByText("trois")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "CONTINUER" }));
    expect(screen.queryByText("quatre")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "REFUSER" })).toBeInTheDocument();
  });

  it("n'affiche pas « module réparé » en reprenant une partie déjà commencée", () => {
    jouer(etat({ phase: "HUB", modules: { "1": "repaired", "2": "locked", "3": "locked", "4": "locked", "5": "locked" } }));
    rendre(<Game />);
    expect(screen.queryByText("MODULE RÉPARÉ")).not.toBeInTheDocument();
  });

  it("BIT réagit à un mauvais mot de passe puis se calme", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const a = jouer(etat({ phase: "MODULE_4" }));
    rendre(<Game />);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await user.type(screen.getByRole("textbox"), "lovelace{Enter}");
    expect(a.envoyerMotDePasse).toHaveBeenCalledWith("lovelace");
    expect(await screen.findByText("aïe... ce n'est pas ça")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2500));
    expect(screen.queryByText("aïe... ce n'est pas ça")).not.toBeInTheDocument();
  });

  it("BIT montre la défaite, puis garde cette humeur sur l'écran Hopper", () => {
    jouer(etat({ phase: "FIN_DEFAITE" }));
    const { rerender } = rendre(<Game />);
    expect(screen.getByLabelText(/BIT/)).toHaveClass("efface");
    jouer(etat({ phase: "HOPPER" }));
    rerender(<Game />);
    expect(screen.getByLabelText(/BIT/)).toHaveClass("efface");
  });
});
