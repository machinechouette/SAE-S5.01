import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { etat, rendre } from "../../../test/utils";
import Donnees from "./Donnees";

const state = etat({ phase: "MODULE_3" });
const CLE = {
  label: "LUCY_01",
  fichiers: [
    { nom: "journal.txt", contenu: "journal de lucy" },
    { nom: "message.txt", contenu: "VRXV OH FODYLHU" },
  ],
};

describe("Donnees (module 3)", () => {
  it("demande d'insérer une clé", () => {
    rendre(<Donnees state={state} onIndice={vi.fn()} usb={null} onReponse={vi.fn()} />);
    expect(screen.getByText(/insère une clé usb/)).toBeInTheDocument();
    expect(screen.getByText("en attente d'une clé")).toBeInTheDocument();
  });

  it("liste les fichiers de la clé et ouvre celui qu'on choisit", async () => {
    rendre(<Donnees state={state} onIndice={vi.fn()} usb={CLE} onReponse={vi.fn()} />);
    expect(screen.getByText(/usb --liste LUCY_01/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "message.txt" }));
    expect(screen.getByText("VRXV OH FODYLHU")).toBeInTheDocument();
  });

  it("affiche une erreur si le message est faux", async () => {
    const onReponse = vi.fn().mockResolvedValue(etat({ phase: "MODULE_3" }));
    rendre(<Donnees state={state} onIndice={vi.fn()} usb={CLE} onReponse={onReponse} />);
    await userEvent.type(screen.getByLabelText("> déchiffrer :"), "sous la table{Enter}");
    expect(onReponse).toHaveBeenCalledWith("sous la table");
    expect(await screen.findByText("message incorrect")).toBeInTheDocument();
    expect(screen.getByLabelText("> déchiffrer :")).toHaveValue("");
  });

  it("n'affiche pas d'erreur si le message est bon", async () => {
    const onReponse = vi.fn().mockResolvedValue(etat({ phase: "HUB" }));
    rendre(<Donnees state={state} onIndice={vi.fn()} usb={CLE} onReponse={onReponse} />);
    await userEvent.type(screen.getByLabelText("> déchiffrer :"), "sous le clavier");
    await userEvent.click(screen.getByRole("button", { name: "VALIDER" }));
    expect(onReponse).toHaveBeenCalledOnce();
    expect(screen.queryByText("message incorrect")).not.toBeInTheDocument();
  });

  it("affiche l'indice demandé", async () => {
    const onIndice = vi.fn().mockResolvedValue({ level: 2, text: "décalage de César", answers_left: 2 });
    rendre(<Donnees state={state} onIndice={onIndice} usb={CLE} onReponse={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "INDICE" }));
    expect(await screen.findByText("indice 2 : décalage de César")).toBeInTheDocument();
  });

  it("n'envoie rien si le champ est vide", async () => {
    const onReponse = vi.fn();
    rendre(<Donnees state={state} onIndice={vi.fn()} usb={CLE} onReponse={onReponse} />);
    await userEvent.click(screen.getByRole("button", { name: "VALIDER" }));
    expect(onReponse).not.toHaveBeenCalled();
  });
});
