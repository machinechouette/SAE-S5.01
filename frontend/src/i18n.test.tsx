import { act, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { LangueProvider, useLangue } from "./i18n";
import { rendre } from "./test/utils";

function Temoin() {
  const { langue, t, changerLangue } = useLangue();
  return (
    <>
      <p>{langue}</p>
      <p>{t.hub.ouvrir}</p>
      <button type="button" onClick={() => changerLangue(langue === "fr" ? "en" : "fr")}>changer</button>
    </>
  );
}

const avecLangue = ({ children }: { children: ReactNode }) => <LangueProvider>{children}</LangueProvider>;

// Same shape in both languages; every text (or text function) gives a string or a list
function verifierMemeForme(fr: unknown, en: unknown, chemin: string) {
  expect(typeof en, chemin).toBe(typeof fr);
  if (typeof fr === "function") {
    const args = Array.from({ length: fr.length }, (_, i) => (i === 0 ? 2 : 4));
    const a = (fr as (...x: unknown[]) => unknown)(...args);
    const b = (en as (...x: unknown[]) => unknown)(...args);
    expect(typeof b, chemin).toBe(typeof a);
    return;
  }
  if (Array.isArray(fr)) {
    expect(Array.isArray(en), chemin).toBe(true);
    return;
  }
  if (fr && typeof fr === "object") {
    expect(Object.keys(en as object).sort(), chemin).toEqual(Object.keys(fr).sort());
    for (const cle of Object.keys(fr)) {
      verifierMemeForme((fr as Record<string, unknown>)[cle], (en as Record<string, unknown>)[cle], `${chemin}.${cle}`);
    }
  }
}

describe("langue", () => {
  it("est en français par défaut", () => {
    rendre(<Temoin />);
    expect(screen.getByText("fr")).toBeInTheDocument();
    expect(screen.getByText("OUVRIR LE MODULE")).toBeInTheDocument();
  });

  it("passe en anglais et retient le choix", async () => {
    rendre(<Temoin />);
    await userEvent.click(screen.getByRole("button", { name: "changer" }));
    expect(screen.getByText("en")).toBeInTheDocument();
    expect(screen.queryByText("OUVRIR LE MODULE")).not.toBeInTheDocument();
    expect(localStorage.length).toBeGreaterThan(0);
  });

  it("reprend la langue enregistrée", async () => {
    rendre(<Temoin />);
    await userEvent.click(screen.getByRole("button", { name: "changer" }));
    rendre(<Temoin />);
    expect(screen.getAllByText("en")).toHaveLength(2);
  });

  it("a les mêmes textes en français et en anglais", () => {
    const { result } = renderHook(() => useLangue(), { wrapper: avecLangue });
    const fr = result.current.t;
    act(() => result.current.changerLangue("en"));
    const en = result.current.t;
    expect(en).not.toBe(fr);
    verifierMemeForme(fr, en, "t");
  });
});
