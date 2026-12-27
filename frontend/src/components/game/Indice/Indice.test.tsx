import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { rendre } from "../../../test/utils";
import Indice from "./Indice";

describe("Indice", () => {
  it("n'affiche rien tant qu'aucun indice n'est demandé", () => {
    const { container } = rendre(<Indice indice={null} plusDeReponse={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("affiche le niveau et le texte de l'indice", () => {
    rendre(<Indice indice={{ level: 2, text: "regarde sous le clavier", answers_left: 2 }} plusDeReponse={false} />);
    expect(screen.getByText("indice 2 : regarde sous le clavier")).toBeInTheDocument();
  });

  it("prévient quand il ne reste plus de réponse", () => {
    rendre(<Indice indice={null} plusDeReponse />);
    expect(screen.getByText("plus aucune réponse disponible")).toBeInTheDocument();
  });
});
