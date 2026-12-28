import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { LangueProvider } from "../i18n";
import type { GameState } from "../types/game";

export function rendre(ui: ReactElement) {
  return render(ui, { wrapper: LangueProvider });
}

export function etat(partiel: Partial<GameState> = {}): GameState {
  return {
    phase: "HUB",
    remaining_s: 1200,
    modules: { "1": "locked", "2": "locked", "3": "locked", "4": "locked", "5": "locked" },
    answers_left: 2,
    paused: false,
    active_modules: ["1", "2", "3", "4"],
    fragments: { fr: [], en: [] },
    ...partiel,
  };
}
