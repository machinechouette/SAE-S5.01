import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { rendre } from "../../test/utils";
import ModuleRepare, { DUREE_MODULE_REPARE_MS } from "./ModuleRepare";

describe("ModuleRepare", () => {
  it("affiche le module réparé et l'avancement", () => {
    rendre(<ModuleRepare numero="3" repares={2} total={4} onContinuer={vi.fn()} />);
    expect(screen.getByText("MODULE RÉPARÉ")).toBeInTheDocument();
    expect(screen.getByText("03 données")).toBeInTheDocument();
    expect(screen.getByText(/modules réparés : 2 \/ 4/)).toBeInTheDocument();
  });

  it("affiche le fragment du message de Lucy", () => {
    rendre(<ModuleRepare numero="4" repares={4} total={4} fragment="il est presque libre." onContinuer={vi.fn()} />);
    expect(screen.getByText("MESSAGE DE LUCY")).toBeInTheDocument();
    expect(screen.getByText("il est presque libre.")).toBeInTheDocument();
  });

  it("continue quand on clique sur CONTINUER", async () => {
    const onContinuer = vi.fn();
    rendre(<ModuleRepare numero="1" repares={1} total={4} onContinuer={onContinuer} />);
    await userEvent.click(screen.getByRole("button", { name: "CONTINUER" }));
    expect(onContinuer).toHaveBeenCalledOnce();
  });

  it("continue tout seul après quelques secondes", () => {
    vi.useFakeTimers();
    const onContinuer = vi.fn();
    rendre(<ModuleRepare numero="1" repares={1} total={4} onContinuer={onContinuer} />);
    act(() => vi.advanceTimersByTime(DUREE_MODULE_REPARE_MS - 100));
    expect(onContinuer).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(100));
    expect(onContinuer).toHaveBeenCalledOnce();
  });
});
