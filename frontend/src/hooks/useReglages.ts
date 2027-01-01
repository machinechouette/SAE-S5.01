import { useEffect, useState } from "react";
import { reglerVolumeMusique } from "../utils/musique";
import { enregistrerReglages, lireReglages, VOLUME_MAX, type Reglages } from "../utils/reglages";
import { reglerVolumeEffets } from "../utils/son";

/** Reads the saved settings, applies them (sound levels, CRT effect) and saves every change. */
export function useReglages() {
  const [reglages, setReglages] = useState(lireReglages);
  const { son, volumeMusique, volumeEffets, cathodique } = reglages;

  useEffect(() => {
    reglerVolumeMusique(son ? volumeMusique / VOLUME_MAX : 0);
    reglerVolumeEffets(son ? volumeEffets / VOLUME_MAX : 0);
  }, [son, volumeMusique, volumeEffets]);

  // Read by styles/global.css, which draws the scanlines over the whole page
  useEffect(() => {
    document.documentElement.dataset.cathodique = cathodique ? "oui" : "non";
  }, [cathodique]);

  function modifier(changements: Partial<Reglages>) {
    const nouveaux = { ...reglages, ...changements };
    setReglages(nouveaux);
    enregistrerReglages(nouveaux);
  }

  return { reglages, modifier };
}
