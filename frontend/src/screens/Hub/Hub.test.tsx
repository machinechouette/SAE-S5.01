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
      fragments: { fr: ["premier fragment"], en: ["first fragment"] },
    });
    rendre(<Hub state={state} onOuvrirModule={vi.fn()} />);
    expect(screen.getByText("contrôles")).toBeInTheDocument();
    expect(screen.getByText("réparé")).toBeInTheDocument();
    expect(screen.getByText("en cours")).toBeInTheDocument();
    expect(screen.getByText("en panne")).toBeInTheDocument();
    expect(screen.queryByText("système")).not.toBeInTheDocument();
    expect(screen.getByText("1 fragment(s) sur 3")).toBeInTheDocument();
  });

  it("masque tous les fragments en début de partie", () => {
    rendre(<Hub state={etat()} onOuvrirModule={vi.fn()} />);
    expect(screen.getByText("0 fragment(s) sur 4")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem", { name: "fragment masqué" })).toHaveLength(4);
  });

  it("affiche les fragments révélés et masque les autres", () => {
    const state = etat({ fragments: { fr: ["premier fragment", "deuxième fragment"], en: ["first fragment", "second fragment"] } });
    rendre(<Hub state={state} onOuvrirModule={vi.fn()} />);
    expect(screen.getByText("premier fragment")).toBeInTheDocument();
    expect(screen.getByText("deuxième fragment")).toBeInTheDocument();
    expect(screen.queryByText("first fragment")).not.toBeInTheDocument();
    expect(screen.getAllByRole("listitem", { name: "fragment masqué" })).toHaveLength(2);
  });

  it("affiche les fragments en anglais quand le jeu est en anglais", () => {
    localStorage.setItem("cyberdeck-langue", "en");
    const state = etat({ fragments: { fr: ["premier fragment"], en: ["first fragment"] } });
    rendre(<Hub state={state} onOuvrirModule={vi.fn()} />);
    expect(screen.getByText("first fragment")).toBeInTheDocument();
    expect(screen.queryByText("premier fragment")).not.toBeInTheDocument();
  });

  it("ouvre le module suivant", async () => {
    const onOuvrirModule = vi.fn();
    rendre(<Hub state={etat()} onOuvrirModule={onOuvrirModule} />);
    await userEvent.click(screen.getByRole("button", { name: "OUVRIR LE MODULE" }));
    expect(onOuvrirModule).toHaveBeenCalledOnce();
  });
});
