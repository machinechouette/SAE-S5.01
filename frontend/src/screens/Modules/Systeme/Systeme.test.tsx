import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { etat, rendre } from "../../../test/utils";
import Systeme from "./Systeme";

const state = etat({ phase: "MODULE_4" });

describe("Systeme (module 4)", () => {
  it("refuse un mauvais mot de passe et compte les tentatives", async () => {
    const onMotDePasse = vi.fn().mockResolvedValue(etat({ phase: "MODULE_4" }));
    rendre(<Systeme state={state} onMotDePasse={onMotDePasse} onIndice={vi.fn()} />);
    await userEvent.type(screen.getByRole("textbox"), "lovelace{Enter}");
    expect(await screen.findByText("accès refusé : mot de passe incorrect")).toBeInTheDocument();
    expect(screen.getByText("tentatives : 1")).toBeInTheDocument();
  });

  it("accepte le bon mot de passe sans erreur", async () => {
    const onMotDePasse = vi.fn().mockResolvedValue(etat({ phase: "CHOIX" }));
    rendre(<Systeme state={state} onMotDePasse={onMotDePasse} onIndice={vi.fn()} />);
    await userEvent.type(screen.getByRole("textbox"), "hopper");
    await userEvent.click(screen.getByRole("button", { name: "VALIDER" }));
    expect(onMotDePasse).toHaveBeenCalledWith("hopper");
    expect(screen.queryByText(/accès refusé/)).not.toBeInTheDocument();
  });

  it("affiche l'indice demandé", async () => {
    const onIndice = vi.fn().mockResolvedValue({ level: 2, text: "une pionnière", answers_left: 2 });
    rendre(<Systeme state={state} onMotDePasse={vi.fn()} onIndice={onIndice} />);
    await userEvent.click(screen.getByRole("button", { name: "INDICE" }));
    expect(await screen.findByText("indice 2 : une pionnière")).toBeInTheDocument();
  });
});
