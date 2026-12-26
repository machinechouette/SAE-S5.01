import Button from "../../../components/ui/Button/Button";
import Panneau from "../../../components/ui/Panneau/Panneau";
import Prompt from "../../../components/ui/Prompt/Prompt";
import BarreStatut from "../../../components/game/BarreStatut/BarreStatut";
import Indice from "../../../components/game/Indice/Indice";
import { useIndice } from "../../../hooks/useIndice";
import { useLangue } from "../../../i18n";
import type { GameState, Indice as TypeIndice, Poids } from "../../../types/game";
import styles from "./Capteurs.module.css";

type Props = {
  state: GameState;
  poids: Poids | null;
  onIndice: () => Promise<TypeIndice>;
};

export default function Capteurs({ state, poids, onIndice }: Props) {
  const { t } = useLangue();
  const { indice, plusDeReponse, demander } = useIndice(onIndice);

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
          <Indice indice={indice} plusDeReponse={plusDeReponse} />
        </Panneau>
      </div>

      <div>
        <Button couleur="jaune" onClick={demander}>{t.indice.bouton}</Button>
      </div>

      <BarreStatut state={state} />
    </div>
  );
}
