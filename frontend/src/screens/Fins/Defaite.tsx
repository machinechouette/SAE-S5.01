import { useLangue } from "../../i18n";
import type { NumeroModule } from "../../types/game";
import EcranFin from "./EcranFin";
import styles from "./Fins.module.css";

type Props = {
  modules: NumeroModule[]; // only the values of the modules in play
  onHopper: () => void;
};

export default function Defaite({ modules, onHopper }: Props) {
  const { t } = useLangue();
  const d = t.fins.defaite;
  return (
    <EcranFin couleur="magenta" lignes={d.lignes} titrePanneau={d.titre} onHopper={onHopper}>
      <ul className={styles.liste}>
        {modules.map((n) => {
          const [module, valeur] = d.valeurs[n];
          return (
            <li key={n}>
              {module} : <span className={styles.valeur}>{valeur}</span>
            </li>
          );
        })}
      </ul>
    </EcranFin>
  );
}
