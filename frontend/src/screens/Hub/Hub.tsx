import Button from "../../components/ui/Button/Button";
import BarreStatut from "../../components/game/BarreStatut/BarreStatut";
import Panneau from "../../components/ui/Panneau/Panneau";
import { useLangue } from "../../i18n";
import type { GameState } from "../../types/game";
import styles from "./Hub.module.css";

type Props = {
  state: GameState;
  onOuvrirModule: () => void;
};

export default function Hub({ state, onOuvrirModule }: Props) {
  const { t, langue } = useLangue();
  // Only the modules in play (module 5 is not active yet)
  const numeros = state.active_modules;
  const fragments = state.fragments[langue];

  return (
    <div className={styles.hub}>
      <div className={styles.panneaux}>
        <Panneau titre={t.hub.modules} className={styles.modules}>
          {numeros.map((n) => {
            const etat = state.modules[n];
            return (
              <div key={n} className={`${styles.ligne} ${styles[etat]}`}>
                <span className={styles.etat}>{n.padStart(2, "0")}</span>
                <span>{t.hub.noms[n]}</span>
                <span className={styles.etat}>{t.hub.etats[etat]}</span>
              </div>
            );
          })}
        </Panneau>

        <Panneau titre={t.hub.message} couleur="cyan" className={styles.message}>
          <p className={styles.secondaire}>{t.hub.fragments(fragments.length, numeros.length)}</p>
          {/* One line per module in play: the fragment once revealed, a masked line until then */}
          <ol className={styles.fragments}>
            {numeros.map((n, i) =>
              fragments[i] ? (
                <li key={n}>{fragments[i]}</li>
              ) : (
                <li key={n} className={styles.masque} aria-label={t.hub.fragmentMasque} />
              ),
            )}
          </ol>
        </Panneau>
      </div>

      <div className={styles.action}>
        <Button onClick={onOuvrirModule}>{t.hub.ouvrir}</Button>
      </div>

      <BarreStatut state={state} />
    </div>
  );
}
