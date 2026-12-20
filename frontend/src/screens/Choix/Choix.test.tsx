import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { rendre } from "../../test/utils";
import Choix from "./Choix";

describe("Choix éthique", () => {
  it("installer la mise à jour envoie true", async () => {
    const onChoisir = vi.fn().mockResolvedValue(undefined);
    rendre(<Choix onChoisir={onChoisir} />);
    await userEvent.click(screen.getByRole("button", { name: "INSTALLER" }));
    expect(onChoisir).toHaveBeenCalledWith(true);
  });

  it("refuser la mise à jour envoie false", async () => {
    const onChoisir = vi.fn().mockResolvedValue(undefined);
    rendre(<Choix onChoisir={onChoisir} />);
    await userEvent.click(screen.getByRole("button", { name: "REFUSER" }));
    expect(onChoisir).toHaveBeenCalledWith(false);
  });
});
