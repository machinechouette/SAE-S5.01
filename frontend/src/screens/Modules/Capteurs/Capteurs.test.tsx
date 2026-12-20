import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { etat, rendre } from "../../../test/utils";
import Capteurs from "./Capteurs";

const state = etat({ phase: "MODULE_2" });

describe("Capteurs (module 2)", () => {
  it("attend une mesure de la balance", () => {
    rendre(<Capteurs state={state} poids={null} onIndice={vi.fn()} />);
    expect(screen.getByText("--.- g")).toBeInTheDocument();
    expect(screen.getByText("mesure en cours...")).toBeInTheDocument();
  });

  it("affiche le poids en direct", () => {
    rendre(<Capteurs state={state} poids={{ poids: 12.04, stable: true }} onIndice={vi.fn()} />);
    expect(screen.getByText("12.0 g")).toBeInTheDocument();
    expect(screen.getByText("mesure stable")).toBeInTheDocument();
  });

  it("affiche l'indice reçu", async () => {
    const onIndice = vi.fn().mockResolvedValue({ level: 1, text: "compte les perles", answers_left: 2 });
    rendre(<Capteurs state={state} poids={null} onIndice={onIndice} />);
    await userEvent.click(screen.getByRole("button", { name: "INDICE" }));
    expect(await screen.findByText("indice 1 : compte les perles")).toBeInTheDocument();
  });

  it("prévient quand il ne reste plus de réponse", async () => {
    const onIndice = vi.fn().mockRejectedValue(new Error("403"));
    rendre(<Capteurs state={state} poids={null} onIndice={onIndice} />);
    await userEvent.click(screen.getByRole("button", { name: "INDICE" }));
    expect(await screen.findByText("plus aucune réponse disponible")).toBeInTheDocument();
  });
});
