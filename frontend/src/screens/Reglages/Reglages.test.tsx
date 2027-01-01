import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { rendre } from "../../test/utils";
import { REGLAGES_PAR_DEFAUT } from "../../utils/reglages";
import { bip } from "../../utils/son";
import Reglages from "./Reglages";

vi.mock("../../utils/son", () => ({ bip: vi.fn(), reglerVolumeEffets: vi.fn() }));

function afficher(changements = {}) {
  const onModifier = vi.fn();
  rendre(
    <Reglages reglages={{ ...REGLAGES_PAR_DEFAUT, ...changements }} onModifier={onModifier} onRetour={vi.fn()} />
  );
  return onModifier;
}

describe("Reglages", () => {
  it("monte et baisse les volumes", async () => {
    const onModifier = afficher();
    expect(screen.getByRole("meter", { name: "musique" })).toHaveAttribute("aria-valuenow", "5");
    await userEvent.click(screen.getByRole("button", { name: "monter : musique" }));
    expect(onModifier).toHaveBeenLastCalledWith({ volumeMusique: 6 });
    await userEvent.click(screen.getByRole("button", { name: "baisser : effets sonores" }));
    expect(onModifier).toHaveBeenLastCalledWith({ volumeEffets: 4 });
    expect(bip).toHaveBeenCalled();
  });

  it("s'arrête au minimum et au maximum", () => {
    afficher({ volumeMusique: 0, volumeEffets: 10 });
    expect(screen.getByRole("button", { name: "baisser : musique" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "monter : effets sonores" })).toBeDisabled();
  });

  it("bloque les volumes quand le son est coupé", () => {
    afficher({ son: false });
    expect(screen.getByRole("switch", { name: "son" })).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("button", { name: "monter : musique" })).toBeDisabled();
  });

  it("change la langue du jeu", async () => {
    afficher();
    await userEvent.click(screen.getByRole("button", { name: "EN" }));
    expect(screen.getByRole("heading", { name: "SETTINGS" })).toBeInTheDocument();
  });
});
