import { useEffect, useState, type ReactNode } from "react";
import BarreStatut from "../../../components/game/BarreStatut/BarreStatut";
import Indice from "../../../components/game/Indice/Indice";
import Button from "../../../components/ui/Button/Button";
import Panneau from "../../../components/ui/Panneau/Panneau";
import Prompt from "../../../components/ui/Prompt/Prompt";
import { useIndice } from "../../../hooks/useIndice";
import { useManette, type Touche } from "../../../hooks/useManette";
import { useLangue } from "../../../i18n";
import type { GameState, Indice as TypeIndice } from "../../../types/game";
import { bip } from "../../../utils/son";
import styles from "./Controles.module.css";

const TOUCHES: Touche[] = ["A", "B", "X", "Y"];
const LONGUEUR_DEPART = 3;
const LONGUEUR_FINALE = 8;
const DELAI_DEMO_MS = 700;

const SONS: Record<Touche, number> = { A: 330, B: 392, X: 494, Y: 587 };

// One shape per key, so the sequence can be followed without seeing the colours (colour-blind players)
const FORMES: Record<Touche, ReactNode> = {
  A: <circle cx="50" cy="50" r="44" />,
  B: <polygon points="50,4 96,50 50,96 4,50" />,
  X: <rect x="10" y="10" width="80" height="80" />,
  Y: <polygon points="50,6 96,90 4,90" />,
};
// The letter sits lower in the triangle, where it is widest
const HAUTEUR_LETTRE: Record<Touche, number> = { A: 52, B: 52, X: 52, Y: 64 };

type Etape = "demo" | "joueur" | "erreur" | "manche" | "reussi";

function toucheAuHasard(): Touche {
  return TOUCHES[Math.floor(Math.random() * TOUCHES.length)];
}

type Props = {
  state: GameState;
  onIndice: () => Promise<TypeIndice>;
  onReussi?: () => void;
  onErreur?: () => void;
};

export default function Controles({ state, onIndice, onReussi, onErreur }: Props) {
  const { t } = useLangue();
  const { indice, plusDeReponse, demander } = useIndice(onIndice);
  const [sequence, setSequence] = useState<Touche[]>(() =>
    Array.from({ length: LONGUEUR_DEPART }, toucheAuHasard)
  );
  const [etape, setEtape] = useState<Etape>("demo");
  const [position, setPosition] = useState(0);
  const [allumee, setAllumee] = useState<Touche | null>(null);

  useEffect(() => {
    if (etape !== "demo") return;
    const timers = sequence.map((touche, i) =>
      setTimeout(() => {
        setAllumee(touche);
        bip(SONS[touche]);
      }, 600 + i * DELAI_DEMO_MS)
    );
    timers.push(
      setTimeout(() => {
        setPosition(0);
        setEtape("joueur");
      }, 600 + sequence.length * DELAI_DEMO_MS)
    );
    return () => timers.forEach(clearTimeout);
  }, [etape, sequence]);

  useEffect(() => {
    if (etape !== "erreur" && etape !== "manche") return;
    const timer = setTimeout(() => {
      if (etape === "manche") setSequence((s) => [...s, toucheAuHasard()]);
      setEtape("demo");
    }, 1000);
    return () => clearTimeout(timer);
  }, [etape]);

  useEffect(() => {
    if (!allumee) return;
    const timer = setTimeout(() => setAllumee(null), 300);
    return () => clearTimeout(timer);
  }, [allumee]);

  function appui(touche: Touche) {
    if (etape !== "joueur") return;
    setAllumee(touche);

    if (touche !== sequence[position]) {
      bip(110, 0.4);
      setEtape("erreur");
      onErreur?.();
      return;
    }

    bip(SONS[touche]);
    if (position + 1 < sequence.length) {
      setPosition(position + 1);
    } else if (sequence.length < LONGUEUR_FINALE) {
      setEtape("manche");
    } else {
      setEtape("reussi");
      onReussi?.();
    }
  }

  const manetteConnectee = useManette(appui);

  return (
    <div className={styles.module}>
      <div className={styles.panneaux}>
        <Panneau titre={t.controles.sequence} className={styles.sequence}>
          <Prompt message={t.controles.messages[etape]} curseur={etape === "joueur"} />
          <div className={styles.croix}>
            {TOUCHES.map((touche) => (
              <svg
                key={touche}
                viewBox="0 0 100 100"
                className={`${styles.touche} ${styles[touche]} ${allumee === touche ? styles.allumee : ""}`}
                role="img"
                aria-label={t.controles.touche(touche, allumee === touche)}
              >
                <g className={styles.forme}>{FORMES[touche]}</g>
                <text x="50" y={HAUTEUR_LETTRE[touche]} className={styles.lettre}>
                  {touche}
                </text>
              </svg>
            ))}
          </div>
        </Panneau>

        <Panneau titre={t.controles.etat} couleur="cyan" className={styles.etat}>
          <p>
            {t.controles.longueur} <span className={styles.valeur}>{sequence.length} / {LONGUEUR_FINALE}</span>
          </p>
          <p>
            {t.controles.saisie} <span className={styles.valeur}>{etape === "joueur" ? `${position} / ${sequence.length}` : "-"}</span>
          </p>
          <p>
            {t.controles.manette}{" "}
            <span className={manetteConnectee ? styles.ok : styles.absente}>
              {manetteConnectee ? t.controles.connectee : t.controles.absente}
            </span>
          </p>
          {!manetteConnectee && (
            <p className={styles.secondaire}>{t.controles.aide}</p>
          )}
          <div className={styles.indice}>
            <Indice indice={indice} plusDeReponse={plusDeReponse} />
            <Button couleur="jaune" onClick={demander}>{t.indice.bouton}</Button>
          </div>
        </Panneau>
      </div>

      <BarreStatut state={state} />
    </div>
  );
}
