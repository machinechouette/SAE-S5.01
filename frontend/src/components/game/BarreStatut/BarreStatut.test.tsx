import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { etat, rendre } from "../../../test/utils";
import BarreStatut from "./BarreStatut";

describe("BarreStatut", () => {
  it("affiche les réponses restantes et le chrono", () => {
    rendre(<BarreStatut state={etat({ answers_left: 1, remaining_s: 754 })} />);
    expect(screen.getByText("réponses : 1 / 2")).toBeInTheDocument();
    expect(screen.getByText(/12:34/)).toBeInTheDocument();
  });

  it("met le chrono en alerte sous 2 minutes", () => {
    rendre(<BarreStatut state={etat({ remaining_s: 119 })} />);
    expect(screen.getByText(/01:59/)).toHaveClass("urgent");
  });

  it("ne met pas le chrono en alerte au-dessus de 2 minutes", () => {
    rendre(<BarreStatut state={etat({ remaining_s: 300 })} />);
    expect(screen.getByText(/05:00/)).not.toHaveClass("urgent");
  });
});
