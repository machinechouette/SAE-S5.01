import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useMachineAEcrire } from "./useMachineAEcrire";

const LIGNES = ["abc", "de"];

function avancer(ms: number) {
  for (let i = 0; i < ms / 10; i++) act(() => vi.advanceTimersByTime(10));
}

describe("useMachineAEcrire", () => {
  it("commence sans aucune lettre affichée", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useMachineAEcrire(LIGNES, 10, 50));
    expect(result.current.affichees).toEqual([""]);
    expect(result.current.ligneEnCours).toBe(0);
    expect(result.current.fini).toBe(false);
  });

  it("écrit une lettre à la fois", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useMachineAEcrire(LIGNES, 10, 50));
    avancer(10);
    expect(result.current.affichees).toEqual(["a"]);
    avancer(20);
    expect(result.current.affichees).toEqual(["abc"]);
  });

  it("passe à la ligne suivante après une pause", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useMachineAEcrire(LIGNES, 10, 50));
    avancer(30 + 50);
    expect(result.current.ligneEnCours).toBe(1);
    expect(result.current.affichees).toEqual(["abc", ""]);
  });

  it("finit avec toutes les lignes complètes", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useMachineAEcrire(LIGNES, 10, 50));
    avancer(1000);
    expect(result.current.fini).toBe(true);
    expect(result.current.affichees).toEqual(["abc", "de"]);
  });
});
