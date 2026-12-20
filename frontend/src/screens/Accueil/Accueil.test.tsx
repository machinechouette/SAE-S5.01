import { act, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { etat, rendre } from "../../test/utils";
import Accueil from "./Accueil";

function finirEcriture() {
  for (let i = 0; i < 300; i++) act(() => vi.advanceTimersByTime(100));
}

describe("Accueil", () => {
  it("écrit le boot puis propose de lancer la partie", () => {
    vi.useFakeTimers();
    const onLancer = vi.fn();
    rendre(<Accueil state={etat({ phase: "ACCUEIL" })} onLancer={onLancer} onNouvellePartie={vi.fn()} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    finirEcriture();
    expect(screen.getByText(/modules réparés : 0 \/ 4/)).toBeInTheDocument();
    expect(screen.getByText(/mise à jour forcée : 20:00/)).toBeInTheDocument();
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
    fireEvent.click(screen.getByRole("button", { name: "NOUVELLE PARTIE" }));
    expect(onLancer).toHaveBeenCalledOnce();
    expect(onNouvellePartie).toHaveBeenCalledOnce();
  });
});
