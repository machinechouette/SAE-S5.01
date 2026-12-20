import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Prompt from "./Prompt";

describe("Prompt", () => {
  it("affiche le message précédé de >", () => {
    const { container } = render(<Prompt message="boot cyberdeck_os" />);
    expect(container).toHaveTextContent("> boot cyberdeck_os");
  });

  it("n'affiche le curseur que si on le demande", () => {
    const sans = render(<Prompt message="a" />);
    expect(sans.container.querySelector(".curseur")).toBeNull();
    const avec = render(<Prompt message="b" curseur />);
    expect(avec.container.querySelector(".curseur")).not.toBeNull();
  });

  it("fige le curseur pendant l'écriture", () => {
    const { container } = render(<Prompt message="a" curseur ecrit />);
    expect(container.querySelector(".curseur")).toHaveClass("fixe");
  });
});
