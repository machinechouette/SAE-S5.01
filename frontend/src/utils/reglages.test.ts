import { describe, expect, it } from "vitest";
import { enregistrerReglages, lireReglages, REGLAGES_PAR_DEFAUT } from "./reglages";

describe("réglages", () => {
  it("utilise les réglages par défaut la première fois", () => {
    expect(lireReglages()).toEqual(REGLAGES_PAR_DEFAUT);
  });

  it("retrouve les réglages enregistrés", () => {
    const choisis = { son: false, volumeMusique: 0, volumeEffets: 10, bit: false, cathodique: false };
    enregistrerReglages(choisis);
    expect(lireReglages()).toEqual(choisis);
  });

  it("ignore les valeurs abîmées", () => {
    localStorage.setItem("cyberdeck-reglages", '{"son":"oui","volumeMusique":99,"volumeEffets":"fort","bit":false}');
    expect(lireReglages()).toEqual({ ...REGLAGES_PAR_DEFAUT, volumeMusique: 10, bit: false });
    localStorage.setItem("cyberdeck-reglages", "pas du json");
    expect(lireReglages()).toEqual(REGLAGES_PAR_DEFAUT);
  });
});
