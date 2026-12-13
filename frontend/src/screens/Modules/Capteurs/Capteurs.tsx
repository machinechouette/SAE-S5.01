import { useState } from "react";
import Button from "../../../components/ui/Button/Button";
import Panneau from "../../../components/ui/Panneau/Panneau";
import Prompt from "../../../components/ui/Prompt/Prompt";
import BarreStatut from "../../../components/game/BarreStatut/BarreStatut";
import { useLangue } from "../../../i18n";
import type { GameState, Indice, Poids } from "../../../types/game";
import styles from "./Capteurs.module.css";

type Props = {
  state: GameState;
  poids: Poids | null;
  onIndice: () => Promise<Indice>;
};

export default function Capteurs({ state, poids, onIndice }: Props) {
  const { t } = useLangue();
  const [indice, setIndice] = useState<Indice | null>(null);
  const [plusDeReponse, setPlusDeReponse] = useState(false);

  async function demanderIndice() {
    try {
      setIndice(await onIndice());
      setPlusDeReponse(false);
    } catch {
      setPlusDeReponse(true); // le backend refuse quand les 2 réponses sont utilisées
    }
  }

  return (
    <div className={styles.module}>
      <div className={styles.panneaux}>
        <Panneau titre={t.capteurs.balance} className={styles.balance}>
          <Prompt message={t.capteurs.consigne} />
          <div className={styles.poids}>{poids ? poids.poids.toFixed(1) : "--.-"} g</div>
          <p className={poids?.stable ? styles.stable : styles.instable}>
            {poids?.stable ? t.capteurs.stable : t.capteurs.enCours}
          </p>
        </Panneau>

        <Panneau titre={t.capteurs.journal} couleur="cyan" className={styles.journal}>
          <p>{t.capteurs.citation}</p>
          {indice && <p>{t.indice.texte(indice.level, indice.text)}</p>}
          {plusDeReponse && <p className={styles.erreur}>{t.indice.plusDeReponse}</p>}
        </Panneau>
      </div>

      <div>
        <Button couleur="jaune" onClick={demanderIndice}>{t.indice.bouton}</Button>
      </div>

      <BarreStatut state={state} />
    </div>
  );
}
