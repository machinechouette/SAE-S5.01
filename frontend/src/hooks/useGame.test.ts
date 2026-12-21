import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LangueProvider } from "../i18n";
import { etat } from "../test/utils";
import { useGame } from "./useGame";

class FauxWebSocket {
  static dernier: FauxWebSocket;
  url: string;
  onmessage: ((e: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  close = vi.fn();
  constructor(url: string) {
    this.url = url;
    FauxWebSocket.dernier = this;
  }
  recevoir(event: string, data: unknown) {
    act(() => this.onmessage?.({ data: JSON.stringify({ event, data }) }));
  }
}

const avecLangue = ({ children }: { children: ReactNode }) => createElement(LangueProvider, null, children);

describe("useGame", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.stubGlobal("WebSocket", FauxWebSocket);
    fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => etat() });
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("se connecte au WebSocket du backend", () => {
    renderHook(() => useGame(), { wrapper: avecLangue });
    expect(FauxWebSocket.dernier.url).toMatch(/\/ws$/);
  });

  it("met à jour l'état, le poids et la clé USB reçus", () => {
    const { result } = renderHook(() => useGame(), { wrapper: avecLangue });
    expect(result.current.state).toBeNull();
    FauxWebSocket.dernier.recevoir("state", etat({ phase: "MODULE_2" }));
    FauxWebSocket.dernier.recevoir("weight", { poids: 11.5, stable: false });
    FauxWebSocket.dernier.recevoir("usb", { label: "LUCY_01", fichiers: [] });
    expect(result.current.state?.phase).toBe("MODULE_2");
    expect(result.current.poids).toEqual({ poids: 11.5, stable: false });
    expect(result.current.usb?.label).toBe("LUCY_01");
  });

  it("oublie l'état et se reconnecte quand la connexion est coupée", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useGame(), { wrapper: avecLangue });
    const premier = FauxWebSocket.dernier;
    premier.recevoir("state", etat());
    act(() => premier.onclose?.());
    expect(result.current.state).toBeNull();
    act(() => vi.advanceTimersByTime(1000));
    expect(FauxWebSocket.dernier).not.toBe(premier);
  });

  it("envoie les actions au backend", async () => {
    const { result } = renderHook(() => useGame(), { wrapper: avecLangue });
    await result.current.lancer();
    await result.current.envoyerMessage("sous le clavier");
    await result.current.choisir(false);
    await result.current.demanderIndice();
    expect(fetchMock).toHaveBeenCalledWith("/api/game/start", expect.objectContaining({ method: "POST" }));
    const [url, options] = fetchMock.mock.calls[1];
    expect(url).toBe("/api/game/message");
    expect(JSON.parse(options.body)).toEqual({ value: "sous le clavier" });
    expect(JSON.parse(fetchMock.mock.calls[2][1].body)).toEqual({ accept: false });
    expect(fetchMock.mock.calls[3][0]).toBe("/api/game/hint?lang=fr");
  });

  it("signale une erreur quand le backend refuse", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 409, text: async () => "not allowed" });
    const { result } = renderHook(() => useGame(), { wrapper: avecLangue });
    await expect(result.current.ouvrirModule()).rejects.toThrow("409");
  });
});
