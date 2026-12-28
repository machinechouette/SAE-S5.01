import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { etat, rendre } from "../../../test/utils";
import Controles from "./Controles";

vi.mock("../../../utils/son", () => ({ bip: vi.fn() }));

const state = etat({ phase: "MODULE_1" });

function attendre(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}

function appuyer(touche: string) {
  act(() => {
    fireEvent.keyDown(window, { key: touche });
  });
}

function finirLaDemo(longueur: number) {
  attendre(600 + longueur * 700);
}

describe("Controles (module 1)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValue(0);
  });

  it("montre d'abord la séquence, puis laisse le joueur la reproduire", () => {
    rendre(<Controles state={state} onIndice={vi.fn()} />);
    expect(screen.getByText(/observe la séquence/)).toBeInTheDocument();
    finirLaDemo(3);
    expect(screen.getByText(/reproduis-la sur la manette/)).toBeInTheDocument();
    expect(screen.getByText("0 / 3")).toBeInTheDocument();
  });

  it("ignore les touches pendant la démonstration", () => {
    const onErreur = vi.fn();
    rendre(<Controles state={state} onIndice={vi.fn()} onErreur={onErreur} />);
    appuyer("b");
    expect(onErreur).not.toHaveBeenCalled();
  });

  it("signale une mauvaise touche et recommence la séquence", () => {
    const onErreur = vi.fn();
    rendre(<Controles state={state} onIndice={vi.fn()} onErreur={onErreur} />);
    finirLaDemo(3);
    appuyer("b");
    expect(onErreur).toHaveBeenCalledOnce();
    expect(screen.getByText(/erreur : la séquence recommence/)).toBeInTheDocument();
    attendre(1000);
    expect(screen.getByText(/observe la séquence/)).toBeInTheDocument();
    expect(screen.getByText("3 / 8")).toBeInTheDocument();
  });

  it("allonge la séquence après chaque manche réussie", () => {
    rendre(<Controles state={state} onIndice={vi.fn()} />);
    finirLaDemo(3);
    appuyer("a");
    appuyer("a");
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    appuyer("a");
    attendre(1000);
    expect(screen.getByText("4 / 8")).toBeInTheDocument();
  });

  it("déverrouille les commandes quand la séquence de 8 est réussie", () => {
    const onReussi = vi.fn();
    rendre(<Controles state={state} onIndice={vi.fn()} onReussi={onReussi} />);
    for (let longueur = 3; longueur <= 8; longueur++) {
      finirLaDemo(longueur);
      for (let i = 0; i < longueur; i++) appuyer("a");
      if (longueur < 8) attendre(1000);
    }
    expect(onReussi).toHaveBeenCalledOnce();
    expect(screen.getByText(/commandes déverrouillées/)).toBeInTheDocument();
  });

  it("affiche l'indice demandé", async () => {
    const onIndice = vi.fn().mockResolvedValue({ level: 1, text: "compte les touches", answers_left: 2 });
    rendre(<Controles state={state} onIndice={onIndice} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "INDICE" })));
    expect(onIndice).toHaveBeenCalledOnce();
    expect(screen.getByText("indice 1 : compte les touches")).toBeInTheDocument();
  });

  it("donne une forme et un nom à chaque touche, et signale celle qui s'allume", () => {
    rendre(<Controles state={state} onIndice={vi.fn()} />);
    for (const touche of ["A", "B", "X", "Y"]) {
      expect(screen.getByRole("img", { name: `touche ${touche}` })).toBeInTheDocument();
    }
    attendre(700);
    expect(screen.getByRole("img", { name: "touche A allumée" })).toHaveClass("allumee");
  });

  it("indique qu'aucune manette n'est branchée", () => {
    rendre(<Controles state={state} onIndice={vi.fn()} />);
    expect(screen.getByText("non détectée")).toBeInTheDocument();
  });
});
