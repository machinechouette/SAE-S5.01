import { describe, expect, it } from "vitest";
import { formatTemps } from "./temps";

describe("formatTemps", () => {
  it("affiche les minutes et les secondes sur deux chiffres", () => {
    expect(formatTemps(1200)).toBe("20:00");
    expect(formatTemps(65)).toBe("01:05");
  });

  it("arrondit à la seconde supérieure", () => {
    expect(formatTemps(1187.4)).toBe("19:48");
  });

  it("affiche 00:00 à la fin du chrono", () => {
    expect(formatTemps(0)).toBe("00:00");
  });
});
