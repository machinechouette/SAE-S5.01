import { useLangue } from "../../i18n";
import EcranFin from "./EcranFin";
import styles from "./Fins.module.css";

type Props = { onHopper: () => void };

export default function FinFermee({ onHopper }: Props) {
  const { t } = useLangue();
  const f = t.fins.fermee;
  return (
    <EcranFin couleur="magenta" lignes={f.lignes} titrePanneau={f.titre} onHopper={onHopper}>
      <ul className={styles.liste}>
        {f.consequences.map((texte) => (
          <li key={texte}>
            <span className={styles.croix}>×</span> {texte}
          </li>
        ))}
      </ul>
      <p className={styles.secondaire}>{f.conclusion}</p>
    </EcranFin>
  );
}
