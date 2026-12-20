import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { rendre } from "../../test/utils";
import Hopper from "./Hopper";

describe("Grace Hopper", () => {
  it("présente Grace Hopper", () => {
    rendre(<Hopper onRejouer={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "QUI ÉTAIT LA VRAIE GRACE HOPPER ?" })).toBeInTheDocument();
    expect(screen.getByText("Grace Murray Hopper (1906 – 1992)")).toBeInTheDocument();
  });

  it("relance une partie", async () => {
    const onRejouer = vi.fn().mockResolvedValue(undefined);
    rendre(<Hopper onRejouer={onRejouer} />);
    await userEvent.click(screen.getByRole("button", { name: /REJOUER|REPLAY/ }));
    expect(onRejouer).toHaveBeenCalledOnce();
  });
});
