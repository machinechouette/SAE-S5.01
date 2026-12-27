import { useState } from "react";
import type { Indice } from "../types/game";

export function useIndice(onIndice: () => Promise<Indice>) {
  const [indice, setIndice] = useState<Indice | null>(null);
  const [plusDeReponse, setPlusDeReponse] = useState(false);

  async function demander() {
    try {
      setIndice(await onIndice());
      setPlusDeReponse(false);
    } catch {
      setPlusDeReponse(true);
    }
  }

  return { indice, plusDeReponse, demander };
}
