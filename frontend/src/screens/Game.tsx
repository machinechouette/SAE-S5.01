import { useCallback, useEffect, useState, type ReactNode } from "react";
import Mascotte, { type Humeur } from "../components/game/Mascotte/Mascotte";
import Prompt from "../components/ui/Prompt/Prompt";
import { useGame } from "../hooks/useGame";
import { useReglages } from "../hooks/useReglages";
import { LANGUES, useLangue } from "../i18n";
import { jouerMusique, pisteDeLaPhase } from "../utils/musique";
import type { GameState, NumeroModule, Phase } from "../types/game";
import styles from "./Game.module.css";
import Accueil from "./Accueil/Accueil";
import Choix from "./Choix/Choix";
import Defaite from "./Fins/Defaite";
import FinFermee from "./Fins/FinFermee";
import FinLibre from "./Fins/FinLibre";
import Hopper from "./Hopper/Hopper";
import Hub from "./Hub/Hub";
import ModuleRepare from "./ModuleRepare/ModuleRepare";
import Capteurs from "./Modules/Capteurs/Capteurs";
import Controles from "./Modules/Controles/Controles";
import Donnees from "./Modules/Donnees/Donnees";
import Systeme from "./Modules/Systeme/Systeme";
import Reglages from "./Reglages/Reglages";

const PANIQUE_SECONDES = 120;
const DUREE_REACTION_MS = 2200;

function humeurDeLaPhase(phase: Phase, restant: number, derniereFin: Humeur): Humeur {
  switch (phase) {
    case "ACCUEIL":
      return "dort";
    case "CHOIX":
      return "inquiet";
    case "FIN_LIBRE":
      return "libre";
    case "FIN_FERMEE":
      return "corrompu";
    case "FIN_DEFAITE":
      return "efface";
    case "HOPPER":
      return derniereFin;
    default:
      return restant < PANIQUE_SECONDES ? "panique" : "neutre";
  }
}

const FINS: Phase[] = ["FIN_LIBRE", "FIN_FERMEE", "FIN_DEFAITE", "HOPPER"];
// Phases where the home button is shown (the game is paused, not lost)
const EN_JEU: Phase[] = ["HUB", "MODULE_1", "MODULE_2", "MODULE_3", "MODULE_4", "MODULE_5"];
// Phases reached right after a module is repaired (the last one leads to the ethical choice)
const APRES_MODULE: Phase[] = ["HUB", "CHOIX"];
const FINS_HUMEUR: Partial<Record<Phase, Humeur>> = {
  FIN_LIBRE: "libre",
  FIN_FERMEE: "corrompu",
  FIN_DEFAITE: "efface",
};

export default function GameShell() {
  const {
    state,
    poids,
    usb,
    lancer,
    nouvellePartie,
    retourAccueil,
    ouvrirModule,
    reussirControles,
    envoyerMessage,
    envoyerMotDePasse,
    demanderIndice,
    choisir,
    allerHopper,
    rejouer,
  } = useGame();
  const { langue, t, changerLangue } = useLangue();

  const { reglages, modifier } = useReglages();
  // The settings open from the title screen only: the game is paused there, so the timer does not run
  const [reglagesOuverts, setReglagesOuverts] = useState(false);
  const surAccueil = state?.phase === "ACCUEIL";
  if (reglagesOuverts && !surAccueil) setReglagesOuverts(false);

  // Background music: one track per stage of the game, switched with a crossfade
  const piste = state ? pisteDeLaPhase(state.phase, state.remaining_s) : null;
  useEffect(() => {
    jouerMusique(piste?.nom ?? null, piste?.transposition);
  }, [piste?.nom, piste?.transposition]);

  // Short reactions of BIT to the player's answers (correct, wrong, hint).
  // The counter restarts the animation when the same reaction happens twice in a row.
  const [reaction, setReaction] = useState<{ humeur: Humeur; n: number } | null>(null);
  const reagir = (humeur: Humeur) => setReaction((r) => ({ humeur, n: (r?.n ?? 0) + 1 }));
  useEffect(() => {
    if (!reaction) return;
    const timer = setTimeout(() => setReaction(null), DUREE_REACTION_MS);
    return () => clearTimeout(timer);
  }, [reaction]);

  // A module was repaired since the last state: BIT jumps for joy and the "module repaired" screen opens.
  // Nothing is shown for the first state received (page reloaded in the middle of a game).
  const repares = state ? Object.values(state.modules).filter((m) => m === "repaired").length : 0;
  const [modulesAvant, setModulesAvant] = useState(state?.modules);
  const [repare, setRepare] = useState<NumeroModule | null>(null);
  if (state && state.modules !== modulesAvant) {
    setModulesAvant(state.modules);
    const nouveau = state.active_modules.find((n) => state.modules[n] === "repaired" && modulesAvant?.[n] !== "repaired");
    if (modulesAvant && nouveau) {
      reagir("joie");
      setRepare(nouveau);
    }
  }
  const fermerRepare = useCallback(() => setRepare(null), []);

  // The Hopper screen keeps the look of the ending that led to it
  const [derniereFin, setDerniereFin] = useState<Humeur>("libre");
  const fin = state && FINS_HUMEUR[state.phase];
  if (fin && fin !== derniereFin) setDerniereFin(fin);

  // Wrong answer = the backend stays on the same module
  const verifier = (envoyer: (valeur: string) => Promise<GameState>) => async (valeur: string) => {
    const avant = state?.phase;
    const nouvelEtat = await envoyer(valeur);
    if (nouvelEtat.phase === avant) reagir("erreur");
    return nouvelEtat;
  };
  const indice = () => {
    reagir("indice");
    return demanderIndice();
  };

  if (!state) return <Prompt message={t.connexion} curseur />;

  const total = state.active_modules.length;

  const humeur =
    reaction && !FINS.includes(state.phase)
      ? reaction.humeur
      : humeurDeLaPhase(state.phase, state.remaining_s, derniereFin);

  return (
    <div className={styles.cadre}>
      {/* BIT in the top-left corner, game tools on the right */}
      <header className={styles.bandeau}>
        {/* On the title screen, BIT is drawn big inside the screen */}
        {reglages.bit && !surAccueil && (
          <Mascotte humeur={humeur} repares={repares} total={total} phase={state.phase} />
        )}
        <div className={styles.outils}>
          {EN_JEU.includes(state.phase) && (
            <button type="button" className={styles.outil} onClick={retourAccueil} title={t.outils.accueilAide}>
              {t.outils.accueil}
            </button>
          )}
          <div className={styles.langues} role="group" aria-label={t.outils.langueAide}>
            {LANGUES.map((l) => (
              <button
                key={l}
                type="button"
                className={`${styles.outil} ${l === langue ? styles.choisie : ""}`}
                aria-pressed={l === langue}
                onClick={() => changerLangue(l)}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={`${styles.outil} ${reglages.son ? styles.choisie : ""}`}
            aria-pressed={reglages.son}
            onClick={() => modifier({ son: !reglages.son })}
            title={t.outils.sonAide}
          >
            {t.outils.son}
          </button>
          {surAccueil && (
            <button
              type="button"
              className={`${styles.outil} ${reglagesOuverts ? styles.choisie : ""}`}
              aria-pressed={reglagesOuverts}
              onClick={() => setReglagesOuverts(!reglagesOuverts)}
            >
              {t.outils.reglages}
            </button>
          )}
        </div>
      </header>

      <div className={styles.ecran}>
        {reglagesOuverts && surAccueil ? (
          <Reglages reglages={reglages} onModifier={modifier} onRetour={() => setReglagesOuverts(false)} />
        ) : repare && APRES_MODULE.includes(state.phase) ? (
          <ModuleRepare
            numero={repare}
            repares={repares}
            total={total}
            fragment={state.fragments[langue].at(-1)}
            onContinuer={fermerRepare}
          />
        ) : ecran(state, t.ecranAVenir, {
          bit: reglages.bit,
          poids, usb, lancer, nouvellePartie, ouvrirModule, reussirControles, choisir, allerHopper, rejouer,
          envoyerMessage: verifier(envoyerMessage),
          envoyerMotDePasse: verifier(envoyerMotDePasse),
          demanderIndice: indice,
          erreurControles: () => reagir("erreur"),
        })}
      </div>
    </div>
  );
}

type Actions = Omit<ReturnType<typeof useGame>, "state" | "envoyerPoids" | "retourAccueil"> & {
  bit: boolean; // false = the robot is hidden (settings)
  erreurControles: () => void;
};

function ecran(state: GameState, aVenir: (phase: string) => string, a: Actions): ReactNode {
  const { bit, poids, usb, lancer, nouvellePartie, ouvrirModule, reussirControles, envoyerMessage, envoyerMotDePasse,
    demanderIndice, choisir, allerHopper, rejouer, erreurControles } = a;

  switch (state.phase) {
    case "ACCUEIL":
      return <Accueil state={state} bit={bit} onLancer={lancer} onNouvellePartie={nouvellePartie} />;
    case "HUB":
      return <Hub state={state} onOuvrirModule={ouvrirModule} />;
    case "MODULE_1":
      return <Controles state={state} onIndice={demanderIndice} onReussi={reussirControles} onErreur={erreurControles} />;
    case "MODULE_2":
      return <Capteurs state={state} poids={poids} onIndice={demanderIndice} />;
    case "MODULE_3":
      return <Donnees state={state} usb={usb} onReponse={envoyerMessage} onIndice={demanderIndice} />;
    case "MODULE_4":
      return <Systeme state={state} onMotDePasse={envoyerMotDePasse} onIndice={demanderIndice} />;
    case "CHOIX":
      return <Choix onChoisir={choisir} />;
    case "FIN_LIBRE":
      return <FinLibre onHopper={allerHopper} />;
    case "FIN_FERMEE":
      return <FinFermee onHopper={allerHopper} />;
    case "FIN_DEFAITE":
      return <Defaite modules={state.active_modules} onHopper={allerHopper} />;
    case "HOPPER":
      return <Hopper onRejouer={rejouer} />;
    default:
      return <Prompt message={aVenir(state.phase)} curseur />;
  }
}
