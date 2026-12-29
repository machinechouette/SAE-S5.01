// Player settings, saved in the browser

export const VOLUME_MAX = 10;

export type Reglages = {
  son: boolean; // false = everything is muted
  volumeMusique: number; // 0 to VOLUME_MAX
  volumeEffets: number; // 0 to VOLUME_MAX
  bit: boolean;
  cathodique: boolean;
};

export const REGLAGES_PAR_DEFAUT: Reglages = {
  son: true,
  volumeMusique: 5,
  volumeEffets: 5,
  bit: true,
  cathodique: true,
};

const CLE_STOCKAGE = "cyberdeck-reglages";

function volumeValide(valeur: unknown, defaut: number): number {
  return Number.isInteger(valeur) ? Math.min(VOLUME_MAX, Math.max(0, valeur as number)) : defaut;
}

function booleenValide(valeur: unknown, defaut: boolean): boolean {
  return typeof valeur === "boolean" ? valeur : defaut;
}

export function lireReglages(): Reglages {
  const d = REGLAGES_PAR_DEFAUT;
  try {
    const lu = JSON.parse(localStorage.getItem(CLE_STOCKAGE) ?? "{}");
    return {
      son: booleenValide(lu.son, d.son),
      volumeMusique: volumeValide(lu.volumeMusique, d.volumeMusique),
      volumeEffets: volumeValide(lu.volumeEffets, d.volumeEffets),
      bit: booleenValide(lu.bit, d.bit),
      cathodique: booleenValide(lu.cathodique, d.cathodique),
    };
  } catch {
    return d; // storage blocked or damaged: default settings
  }
}

export function enregistrerReglages(reglages: Reglages): void {
  try {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(reglages));
  } catch {
    // not saved, the settings are kept until the page is closed
  }
}
