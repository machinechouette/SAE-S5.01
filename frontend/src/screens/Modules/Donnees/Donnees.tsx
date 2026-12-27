import { useState, type FormEvent } from "react";
import BarreStatut from "../../../components/game/BarreStatut/BarreStatut";
import Indice from "../../../components/game/Indice/Indice";
import Button from "../../../components/ui/Button/Button";
import Panneau from "../../../components/ui/Panneau/Panneau";
import Prompt from "../../../components/ui/Prompt/Prompt";
import { useIndice } from "../../../hooks/useIndice";
import { useLangue } from "../../../i18n";
import type { CleUsb, GameState, Indice as TypeIndice } from "../../../types/game";
import styles from "./Donnees.module.css";

type Props = {
  state: GameState;
  usb: CleUsb | null;
  onReponse: (reponse: string) => Promise<GameState>;
  onIndice: () => Promise<TypeIndice>;
};

export default function Donnees({ state, usb, onReponse, onIndice }: Props) {
  const { t } = useLangue();
  const { indice, plusDeReponse, demander } = useIndice(onIndice);
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [reponse, setReponse] = useState("");
  const [erreur, setErreur] = useState(false);
  const [envoi, setEnvoi] = useState(false);

  const fichier = usb?.fichiers.find((f) => f.nom === ouvert) ?? null;

  async function envoyer(e?: FormEvent) {
    e?.preventDefault();
    if (!reponse.trim() || envoi) return;
    setEnvoi(true);
    try {
      const nouvelEtat = await onReponse(reponse.trim());
      if (nouvelEtat.phase === "MODULE_3") {
        setErreur(true);
        setReponse("");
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
        <Panneau titre={t.donnees.cle} className={styles.cle}>
          {usb ? (
            <>
              <Prompt message={t.donnees.liste(usb.label)} />
              {usb.fichiers.length === 0 && <p className={styles.secondaire}>{t.donnees.aucunFichier}</p>}
              <ul className={styles.fichiers}>
                {usb.fichiers.map((f) => (
                  <li key={f.nom}>
                    <button
                      type="button"
                      className={`${styles.fichier} ${f.nom === ouvert ? styles.ouvert : ""}`}
                      onClick={() => setOuvert(f.nom)}
                    >
                      {f.nom}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <Prompt message={t.donnees.insere} curseur />
          )}
          <div className={styles.indice}>
            <Indice indice={indice} plusDeReponse={plusDeReponse} />
            <Button couleur="jaune" onClick={demander}>{t.indice.bouton}</Button>
          </div>
        </Panneau>

        <Panneau titre={t.donnees.fichier} couleur="cyan" className={styles.lecteur}>
          {fichier ? (
            <>
              <p className={styles.nom}>{fichier.nom}</p>
              <pre className={styles.contenu}>{fichier.contenu}</pre>
            </>
          ) : (
            <p className={styles.secondaire}>{usb ? t.donnees.selectionne : t.donnees.attente}</p>
          )}
        </Panneau>
      </div>

      <form className={styles.saisie} onSubmit={envoyer}>
        <label htmlFor="dechiffrer" className={styles.label}>{t.donnees.dechiffrer}</label>
        <input
          id="dechiffrer"
          className={styles.champ}
          value={reponse}
          onChange={(e) => {
            setReponse(e.target.value);
            setErreur(false);
          }}
          autoComplete="off"
          spellCheck={false}
        />
        <Button onClick={envoyer}>{t.donnees.valider}</Button>
        {erreur && <span className={styles.erreur}>{t.donnees.incorrect}</span>}
      </form>

      <BarreStatut state={state} />
    </div>
  );
}
