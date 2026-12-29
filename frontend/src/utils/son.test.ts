import { describe, expect, it, vi } from "vitest";

describe("bip", () => {
  it("joue un son carré à la fréquence demandée", async () => {
    const oscillateur = { type: "", frequency: { value: 0 }, connect: vi.fn(), start: vi.fn(), stop: vi.fn() };
    const volume = { gain: { value: 0 }, connect: vi.fn() };
    oscillateur.connect.mockReturnValue(volume);
    const resume = vi.fn();
    vi.stubGlobal(
      "AudioContext",
      class {
        state = "suspended";
        currentTime = 1;
        destination = {};
        resume = resume;
        createOscillator = () => oscillateur;
        createGain = () => volume;
      }
    );
    const { bip, reglerVolumeEffets } = await import("./son");
    bip(440, 0.2);
    expect(oscillateur.type).toBe("square");
    expect(oscillateur.frequency.value).toBe(440);
    expect(resume).toHaveBeenCalled();
    expect(oscillateur.start).toHaveBeenCalled();
    expect(oscillateur.stop).toHaveBeenCalledWith(1.2);
    expect(volume.gain.value).toBeCloseTo(0.08);

    reglerVolumeEffets(1);
    bip(440);
    expect(volume.gain.value).toBeCloseTo(0.16);

    reglerVolumeEffets(0);
    bip(440);
    expect(oscillateur.start).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });
});
