import { useState } from "react";
import Button from "../../components/ui/Button/Button";
import Panneau from "../../components/ui/Panneau/Panneau";
import { useLangue } from "../../i18n";
import styles from "./Hopper.module.css";

type Props = {
  onRejouer: () => Promise<unknown>;
};

export default function Hopper({ onRejouer }: Props) {
  const { t } = useLangue();
  const h = t.hopper;
  const [envoi, setEnvoi] = useState(false);

  async function rejouer() {
    if (envoi) return;
    setEnvoi(true);
    try {
      await onRejouer();
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className={styles.ecran}>
      <div className={styles.panneaux}>
        <Panneau titre={h.titre} couleur="cyan" className={styles.hopper}>
          <p className={styles.nom}>{h.nom}</p>
          {h.paragraphes.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Panneau>

        <Panneau titre={h.deckTitre} className={styles.deck}>
          {h.deck.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Panneau>
      </div>

      <div>
        <Button onClick={rejouer}>{envoi ? h.reinitialisation : h.rejouer}</Button>
      </div>
    </div>
  );
}
