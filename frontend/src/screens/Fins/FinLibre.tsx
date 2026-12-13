import { useLangue } from "../../i18n";
import EcranFin from "./EcranFin";
import styles from "./Fins.module.css";

type Props = { onHopper: () => void };

export default function FinLibre({ onHopper }: Props) {
  const { t } = useLangue();
  const f = t.fins.libre;
  return (
    <EcranFin couleur="cyan" lignes={f.lignes} titrePanneau={f.titre} onHopper={onHopper}>
      <p className={styles.manifeste}>
        {f.manifeste.map((ligne) => (
          <span key={ligne}>
            {ligne}
            <br />
          </span>
        ))}
      </p>
      <p className={styles.secondaire}>{f.message}</p>
    </EcranFin>
  );
}
