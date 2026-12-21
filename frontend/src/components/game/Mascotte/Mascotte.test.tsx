import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { rendre } from "../../../test/utils";
import Mascotte from "./Mascotte";

describe("Mascotte BIT", () => {
  it("demande de l'aide au début de la partie", () => {
    rendre(<Mascotte humeur="neutre" repares={0} total={4} phase="HUB" />);
    expect(screen.getByText("je suis en panne... aide-moi")).toBeInTheDocument();
  });

  it("compte les modules qui restent à réparer", () => {
    rendre(<Mascotte humeur="neutre" repares={1} total={4} phase="HUB" />);
    expect(screen.getByText("encore 3 modules à réparer")).toBeInTheDocument();
    expect(screen.getByLabelText("BIT, 1 module(s) réparé(s)")).toBeInTheDocument();
  });

  it("réagit selon son humeur", () => {
    rendre(<Mascotte humeur="erreur" repares={2} total={4} phase="MODULE_3" />);
    expect(screen.getByText("aïe... ce n'est pas ça")).toBeInTheDocument();
  });

  it("s'illumine quand tout est réparé", () => {
    rendre(<Mascotte humeur="libre" repares={4} total={4} phase="FIN_LIBRE" />);
    expect(screen.getByLabelText("BIT, 4 module(s) réparé(s)")).toHaveClass("brille");
  });

  it("change d'apparence à la fin fermée et après la défaite", () => {
    const fermee = rendre(<Mascotte humeur="corrompu" repares={4} total={4} phase="FIN_FERMEE" />);
    expect(fermee.getByText("MISE À JOUR INSTALLÉE")).toBeInTheDocument();
    const efface = rendre(<Mascotte humeur="efface" repares={1} total={4} phase="FIN_DEFAITE" />);
    expect(efface.getByText("...")).toBeInTheDocument();
  });
});
