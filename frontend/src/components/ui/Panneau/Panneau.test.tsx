import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Panneau from "./Panneau";

describe("Panneau", () => {
  it("affiche son titre et son contenu", () => {
    render(<Panneau titre="MODULES"><p>contenu</p></Panneau>);
    expect(screen.getByRole("heading", { name: "MODULES" })).toBeInTheDocument();
    expect(screen.getByText("contenu")).toBeInTheDocument();
  });
});
