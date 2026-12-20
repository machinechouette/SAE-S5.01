import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Button from "./Button";

describe("Button", () => {
  it("appelle onClick au clic", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>LANCER</Button>);
    await userEvent.click(screen.getByRole("button", { name: "LANCER" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("est vert par défaut et prend la couleur demandée", () => {
    render(
      <>
        <Button>A</Button>
        <Button couleur="magenta">B</Button>
      </>
    );
    expect(screen.getByRole("button", { name: "A" })).toHaveClass("vert");
    expect(screen.getByRole("button", { name: "B" })).toHaveClass("magenta");
  });
});
