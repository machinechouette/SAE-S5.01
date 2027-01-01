import { useEffect, useMemo, useState } from "react";
import { Robot } from "../../components/game/Mascotte/Mascotte";
import Button from "../../components/ui/Button/Button";
import Prompt from "../../components/ui/Prompt/Prompt";
import { useMachineAEcrire } from "../../hooks/useMachineAEcrire";
import { useLangue } from "../../i18n";
import type { GameState } from "../../types/game";
import { formatTemps } from "../../utils/temps";
import styles from "./Accueil.module.css";
import Logo from "./Logo";

// Time for BIT to wake up before the game starts
export const DUREE_REVEIL_MS = 1200;

type Props = {
  state: GameState;
  bit?: boolean; // false = BIT is hidden (settings)
  onLancer: () => void; // new game, or resume the paused one
  onNouvellePartie: () => void;
};

export default function Accueil({ state, bit = true, onLancer, onNouvellePartie }: Props) {
  const { t } = useLangue();
  const total = state.active_modules.length;
  const repares = state.active_modules.filter((n) => state.modules[n] === "repaired").length;
  const temps = formatTemps(state.remaining_s);
  // Same array between renders, otherwise the typewriter restarts its timer every second
  const lignes = useMemo(() => t.accueil.lignes(repares, total, temps), [t, repares, total, temps]);
  const { affichees, ligneEnCours, fini } = useMachineAEcrire(lignes);

  // The button wakes BIT up, then the game starts. The buttons are hidden meanwhile (no double click)
  const [suite, setSuite] = useState<(() => void) | null>(null);
  useEffect(() => {
    if (!suite) return;
    const timer = setTimeout(() => {
      suite();
      setSuite(null); // the buttons come back if the backend did not answer
    }, DUREE_REVEIL_MS);
    return () => clearTimeout(timer);
  }, [suite]);
  const reveiller = (action: () => void) => {
    if (bit) setSuite(() => action);
    else action(); // nobody to wake up
  };

  return (
    <div className={styles.accueil}>
      <Logo />
      <p className={styles.accroche}>{t.accueil.accroche}</p>

      <div className={styles.bas}>
        <div className={styles.texte}>
          {affichees.map((texte, i) => (
            <Prompt key={i} message={texte} curseur={i === ligneEnCours} ecrit={i === ligneEnCours} />
          ))}
          {fini && <Prompt message={state.paused ? t.accueil.pause : undefined} curseur />}
          {fini && !suite && (
            <div className={styles.boutons}>
              {state.paused ? (
                <>
                  <Button onClick={() => reveiller(onLancer)}>{t.accueil.continuer}</Button>
                  <Button couleur="jaune" onClick={() => reveiller(onNouvellePartie)}>{t.accueil.nouvelle}</Button>
                </>
              ) : (
                <Button onClick={() => reveiller(onLancer)}>{t.accueil.lancer}</Button>
              )}
            </div>
          )}
        </div>

        {bit && (
          <div className={styles.bit}>
            <Robot humeur={suite ? "joie" : "dort"} repares={repares} grand />
          </div>
        )}
      </div>
    </div>
  );
}
