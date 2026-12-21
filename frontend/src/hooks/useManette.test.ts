import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useManette } from "./useManette";

let manettes: unknown[] = [];

function manette(boutons: boolean[]) {
  return { index: 0, buttons: boutons.map((pressed) => ({ pressed })) };
}

function image() {
  act(() => vi.advanceTimersByTime(20));
}

describe("useManette", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    manettes = [];
    Object.defineProperty(navigator, "getGamepads", { value: () => manettes, configurable: true });
  });

  afterEach(() => {
    Object.defineProperty(navigator, "getGamepads", { value: () => [], configurable: true });
  });

  it("détecte une manette branchée", () => {
    const { result } = renderHook(() => useManette(vi.fn()));
    image();
    expect(result.current).toBe(false);
    manettes = [manette([false, false, false, false])];
    image();
    expect(result.current).toBe(true);
  });

  it("ne compte un appui qu'une fois, même si le bouton reste enfoncé", () => {
    const onTouche = vi.fn();
    renderHook(() => useManette(onTouche));
    manettes = [manette([true, false, false, false])];
    image();
    image();
    expect(onTouche).toHaveBeenCalledOnce();
    expect(onTouche).toHaveBeenCalledWith("A");
    manettes = [manette([false, false, false, false])];
    image();
    manettes = [manette([false, false, false, true])];
    image();
    expect(onTouche).toHaveBeenLastCalledWith("Y");
  });

  it("accepte les touches A, B, X, Y du clavier", () => {
    const onTouche = vi.fn();
    renderHook(() => useManette(onTouche));
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "x" }));
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "z" }));
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "x", repeat: true }));
    });
    expect(onTouche).toHaveBeenCalledOnce();
    expect(onTouche).toHaveBeenCalledWith("X");
  });
});
