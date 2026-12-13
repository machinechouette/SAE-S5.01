import { useLangue } from "../../../i18n";
import type { GameState } from "../../../types/game";
import { formatTemps } from "../../../utils/temps";
import styles from "./BarreStatut.module.css";

// Must match MAX_ANSWERS in backend/config.py
const REPONSES_MAX = 2;

type Props = { state: GameState };

export default function BarreStatut({ state }: Props) {
  const { t } = useLangue();
  return (
    <div className={styles.barre}>
      <span>{t.barre.reponses(state.answers_left, REPONSES_MAX)}</span>
      <span className={state.remaining_s < 120 ? styles.urgent : ""}>
        {t.barre.maj} {formatTemps(state.remaining_s)}
      </span>
    </div>
  );
}
