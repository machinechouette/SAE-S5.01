import { useMemo } from "react";
import Button from "../../components/ui/Button/Button";
import Prompt from "../../components/ui/Prompt/Prompt";
import { useMachineAEcrire } from "../../hooks/useMachineAEcrire";
import { useLangue } from "../../i18n";
import type { GameState } from "../../types/game";
import { formatTemps } from "../../utils/temps";
import styles from "./Accueil.module.css";

type Props = {
  state: GameState;
  onLancer: () => void; // new game, or resume the paused one
  onNouvellePartie: () => void;
};

export default function Accueil({ state, onLancer, onNouvellePartie }: Props) {
  const { t } = useLangue();
  const total = state.active_modules.length;
  const repares = state.active_modules.filter((n) => state.modules[n] === "repaired").length;
  const temps = formatTemps(state.remaining_s);
  // Same array between renders, otherwise the typewriter restarts its timer every second
  const lignes = useMemo(() => t.accueil.lignes(repares, total, temps), [t, repares, total, temps]);
  const { affichees, ligneEnCours, fini } = useMachineAEcrire(lignes);

  return (
    <div className={styles.screen}>
      {affichees.map((texte, i) => (
        <Prompt key={i} message={texte} curseur={i === ligneEnCours} ecrit={i === ligneEnCours} />
      ))}
      {fini && state.paused && <Prompt message={t.accueil.pause} />}
      {fini && <Prompt curseur />}
      {fini && (
        <div className={styles.buttonStart}>
          {state.paused ? (
            <>
              <Button onClick={onLancer}>{t.accueil.continuer}</Button>
              <Button couleur="jaune" onClick={onNouvellePartie}>{t.accueil.nouvelle}</Button>
            </>
          ) : (
            <Button onClick={onLancer}>{t.accueil.lancer}</Button>
          )}
        </div>
      )}
    </div>
  );
}
