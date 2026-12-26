import { useState, type FormEvent } from "react";
import BarreStatut from "../../../components/game/BarreStatut/BarreStatut";
import Indice from "../../../components/game/Indice/Indice";
import { useIndice } from "../../../hooks/useIndice";
import Button from "../../../components/ui/Button/Button";
import Panneau from "../../../components/ui/Panneau/Panneau";
import Prompt from "../../../components/ui/Prompt/Prompt";
import { useLangue } from "../../../i18n";
import type { GameState, Indice as TypeIndice } from "../../../types/game";
import styles from "./Systeme.module.css";

type Props = {
  state: GameState;
  onMotDePasse: (valeur: string) => Promise<GameState>;
  onIndice: () => Promise<TypeIndice>;
};

export default function Systeme({ state, onMotDePasse, onIndice }: Props) {
  const { t } = useLangue();
  const [valeur, setValeur] = useState("");
  const [erreur, setErreur] = useState(false);
  const [essais, setEssais] = useState(0);
  const [envoi, setEnvoi] = useState(false);
  const { indice, plusDeReponse, demander } = useIndice(onIndice);

  async function valider(e?: FormEvent) {
    e?.preventDefault();
    if (!valeur.trim() || envoi) return;
    setEnvoi(true);
    try {
      const nouvelEtat = await onMotDePasse(valeur.trim());
      if (nouvelEtat.phase === "MODULE_4") {
        setErreur(true);
        setEssais((n) => n + 1);
        setValeur("");
      }
    } catch {
      setErreur(true);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className={styles.module}>
      <div className={styles.panneaux}>
        <Panneau titre={t.systeme.titre} className={styles.systeme}>
          <Prompt message={t.systeme.requis} />
          <p className={styles.consigne}>{t.systeme.consigne}</p>

          <form className={styles.saisie} onSubmit={valider}>
            <label htmlFor="mot-de-passe" className={styles.label}>&gt;</label>
            <input
              id="mot-de-passe"
              className={`${styles.champ} ${erreur ? styles.champErreur : ""}`}
              value={valeur}
              onChange={(e) => {
                setValeur(e.target.value);
                setErreur(false);
              }}
              autoComplete="off"
              spellCheck={false}
              autoFocus
            />
          </form>

          {erreur && <p className={styles.erreur}>{t.systeme.refuse}</p>}
          {essais > 0 && <p className={styles.secondaire}>{t.systeme.tentatives(essais)}</p>}

          <div className={styles.actions}>
            <Button onClick={valider}>{envoi ? t.systeme.verification : t.systeme.valider}</Button>
            <Button couleur="jaune" onClick={demander}>{t.indice.bouton}</Button>
          </div>
        </Panneau>

        <Panneau titre={t.systeme.journal} couleur="cyan" className={styles.journal}>
          <p>{t.systeme.citation}</p>
          <Indice indice={indice} plusDeReponse={plusDeReponse} />
        </Panneau>
      </div>

      <BarreStatut state={state} />
    </div>
  );
}
