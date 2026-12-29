import { act, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { etat, rendre } from "../../test/utils";
import Accueil, { DUREE_REVEIL_MS } from "./Accueil";

function finirEcriture() {
  for (let i = 0; i < 300; i++) act(() => vi.advanceTimersByTime(100));
}

function attendreReveil() {
  act(() => vi.advanceTimersByTime(DUREE_REVEIL_MS));
}

describe("Accueil", () => {
  it("affiche le logo et la phrase d'accroche", () => {
    rendre(<Accueil state={etat({ phase: "ACCUEIL" })} onLancer={vi.fn()} onNouvellePartie={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "CYBERDECK" })).toBeInTheDocument();
    expect(screen.getByText(/arasaka va effacer ce deck/)).toBeInTheDocument();
  });

  it("réveille BIT avant de lancer la partie", () => {
    vi.useFakeTimers();
    const onLancer = vi.fn();
    rendre(<Accueil state={etat({ phase: "ACCUEIL" })} onLancer={onLancer} onNouvellePartie={vi.fn()} />);
    finirEcriture();
    expect(screen.getByRole("img", { name: /^BIT/ })).toHaveClass("dort");
    fireEvent.click(screen.getByRole("button", { name: "LANCER" }));
    expect(screen.getByRole("img", { name: /^BIT/ })).not.toHaveClass("dort");
    expect(screen.queryByRole("button", { name: "LANCER" })).not.toBeInTheDocument();
    expect(onLancer).not.toHaveBeenCalled();
    attendreReveil();
    expect(onLancer).toHaveBeenCalledOnce();
  });

  it("écrit le boot puis propose de lancer la partie", () => {
    vi.useFakeTimers();
    const onLancer = vi.fn();
    rendre(<Accueil state={etat({ phase: "ACCUEIL" })} onLancer={onLancer} onNouvellePartie={vi.fn()} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    finirEcriture();
    expect(screen.getByText(/modules réparés : 0 \/ 4/)).toBeInTheDocument();
    expect(screen.getByText(/mise à jour forcée : 20:00/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "LANCER" }));
    attendreReveil();
    expect(onLancer).toHaveBeenCalledOnce();
  });

  it("lance la partie tout de suite quand BIT est caché", () => {
    vi.useFakeTimers();
    const onLancer = vi.fn();
    rendre(<Accueil state={etat({ phase: "ACCUEIL" })} bit={false} onLancer={onLancer} onNouvellePartie={vi.fn()} />);
    finirEcriture();
    fireEvent.click(screen.getByRole("button", { name: "LANCER" }));
    expect(onLancer).toHaveBeenCalledOnce();
  });

  it("propose de continuer ou de recommencer une partie en pause", () => {
    vi.useFakeTimers();
    const onLancer = vi.fn();
    const onNouvellePartie = vi.fn();
    const enPause = etat({
      phase: "ACCUEIL",
      paused: true,
      remaining_s: 600,
      modules: { "1": "repaired", "2": "locked", "3": "locked", "4": "locked", "5": "locked" },
    });
    rendre(<Accueil state={enPause} onLancer={onLancer} onNouvellePartie={onNouvellePartie} />);
    finirEcriture();
    expect(screen.getByText(/modules réparés : 1 \/ 4/)).toBeInTheDocument();
    expect(screen.getByText(/partie en pause/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "CONTINUER" }));
    attendreReveil();
    fireEvent.click(screen.getByRole("button", { name: "NOUVELLE PARTIE" }));
    attendreReveil();
    expect(onLancer).toHaveBeenCalledOnce();
    expect(onNouvellePartie).toHaveBeenCalledOnce();
  });
});
