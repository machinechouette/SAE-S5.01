import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { etat, rendre } from "../../test/utils";
import Hub from "./Hub";

describe("Hub", () => {
  it("affiche seulement les modules en jeu, avec leur état", () => {
    const state = etat({
      active_modules: ["1", "2", "3"],
      modules: { "1": "repaired", "2": "active", "3": "locked", "4": "locked", "5": "locked" },
    });
    rendre(<Hub state={state} onOuvrirModule={vi.fn()} />);
    expect(screen.getByText("contrôles")).toBeInTheDocument();
    expect(screen.getByText("réparé")).toBeInTheDocument();
    expect(screen.getByText("en cours")).toBeInTheDocument();
    expect(screen.getByText("en panne")).toBeInTheDocument();
    expect(screen.queryByText("système")).not.toBeInTheDocument();
    expect(screen.getByText("1 fragment(s) sur 3")).toBeInTheDocument();
  });

  it("ouvre le module suivant", async () => {
    const onOuvrirModule = vi.fn();
    rendre(<Hub state={etat()} onOuvrirModule={onOuvrirModule} />);
    await userEvent.click(screen.getByRole("button", { name: "OUVRIR LE MODULE" }));
    expect(onOuvrirModule).toHaveBeenCalledOnce();
  });
});
