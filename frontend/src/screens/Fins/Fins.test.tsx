import { act, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { rendre } from "../../test/utils";
import Defaite from "./Defaite";
import FinFermee from "./FinFermee";
import FinLibre from "./FinLibre";

function finirEcriture() {
  for (let i = 0; i < 300; i++) act(() => vi.advanceTimersByTime(100));
}

describe("Écrans de fin", () => {
  it("la fin fermée montre les conséquences puis mène à Grace Hopper", () => {
    vi.useFakeTimers();
    const onHopper = vi.fn();
    rendre(<FinFermee onHopper={onHopper} />);
    expect(screen.queryByText(/tes données sont revendues/)).not.toBeInTheDocument();
    finirEcriture();
    expect(screen.getByText(/deck_status : produit arasaka/)).toBeInTheDocument();
    expect(screen.getByText(/revendues/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "QUI ÉTAIT LA VRAIE GRACE HOPPER ?" }));
    expect(onHopper).toHaveBeenCalledOnce();
  });

  it("la fin libre débloque le message de Lucy", () => {
    vi.useFakeTimers();
    rendre(<FinLibre onHopper={vi.fn()} />);
    finirEcriture();
    expect(screen.getByText(/deck_status : libre/)).toBeInTheDocument();
    expect(screen.getByText(/réparable/)).toBeInTheDocument();
  });

  it("la défaite ne liste que les valeurs des modules en jeu", () => {
    vi.useFakeTimers();
    rendre(<Defaite modules={["2", "3"]} onHopper={vi.fn()} />);
    finirEcriture();
    expect(screen.getByText(/deck effacé/)).toBeInTheDocument();
    expect(screen.getByText("comprendre et maîtriser son matériel")).toBeInTheDocument();
    expect(screen.getByText("protéger sa vie privée")).toBeInTheDocument();
    expect(screen.queryByText("prolonger la vie du matériel")).not.toBeInTheDocument();
  });
});
