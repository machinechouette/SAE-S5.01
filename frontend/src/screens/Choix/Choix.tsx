import { useState } from "react";
import Button from "../../components/ui/Button/Button";
import Panneau from "../../components/ui/Panneau/Panneau";
import { useLangue } from "../../i18n";
import styles from "./Choix.module.css";

type Props = {
  onChoisir: (accepter: boolean) => Promise<unknown>;
};

export default function Choix({ onChoisir }: Props) {
  const { t } = useLangue();
  const [envoi, setEnvoi] = useState(false);

  async function choisir(accepter: boolean) {
    if (envoi) return;
    setEnvoi(true);
    try {
      await onChoisir(accepter);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className={styles.ecran}>
      <p className={styles.alerte}>{t.choix.alerte}</p>

      <Panneau titre="ARASAKA_UPDATE" couleur="magenta" className={styles.offre}>
        <p className={styles.titre}>{t.choix.titre}</p>
        <p className={styles.texte}>{t.choix.offre}</p>
        <div className={styles.actions}>
          <Button couleur="magenta" onClick={() => choisir(true)}>{t.choix.installer}</Button>
          <Button couleur="vert" onClick={() => choisir(false)}>{t.choix.refuser}</Button>
        </div>
      </Panneau>
    </div>
  );
}
