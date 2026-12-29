import type { ReactNode } from "react";
import Button from "../../components/ui/Button/Button";
import Panneau from "../../components/ui/Panneau/Panneau";
import { LANGUES, useLangue } from "../../i18n";
import { VOLUME_MAX, type Reglages as TypeReglages } from "../../utils/reglages";
import { bip, reglerVolumeEffets } from "../../utils/son";
import styles from "./Reglages.module.css";

type Props = {
  reglages: TypeReglages;
  onModifier: (changements: Partial<TypeReglages>) => void;
  onRetour: () => void;
};

function Ligne({ nom, children }: { nom: string; children: ReactNode }) {
  return (
    <div className={styles.ligne} role="group" aria-label={nom}>
      <span>{nom}</span>
      <div className={styles.controle}>{children}</div>
    </div>
  );
}

function Interrupteur({ nom, actif, onChange }: { nom: string; actif: boolean; onChange: (actif: boolean) => void }) {
  const { t } = useLangue();
  return (
    <Ligne nom={nom}>
      <button
        type="button"
        role="switch"
        aria-checked={actif}
        aria-label={nom}
        className={`${styles.bouton} ${styles.large} ${actif ? styles.choisi : ""}`}
        onClick={() => onChange(!actif)}
      >
        {actif ? t.reglages.active : t.reglages.desactive}
      </button>
    </Ligne>
  );
}

type VolumeProps = { nom: string; valeur: number; coupe: boolean; onChange: (valeur: number) => void };

function Volume({ nom, valeur, coupe, onChange }: VolumeProps) {
  const { t } = useLangue();
  return (
    <Ligne nom={nom}>
      <button
        type="button"
        className={styles.bouton}
        aria-label={t.reglages.baisser(nom)}
        disabled={coupe || valeur === 0}
        onClick={() => onChange(valeur - 1)}
      >
        −
      </button>
      <div
        className={`${styles.jauge} ${coupe ? styles.coupe : ""}`}
        role="meter"
        aria-label={nom}
        aria-valuemin={0}
        aria-valuemax={VOLUME_MAX}
        aria-valuenow={valeur}
      >
        {Array.from({ length: VOLUME_MAX }, (_, i) => (
          <span key={i} className={i < valeur ? styles.plein : styles.vide} />
        ))}
      </div>
      <button
        type="button"
        className={styles.bouton}
        aria-label={t.reglages.monter(nom)}
        disabled={coupe || valeur === VOLUME_MAX}
        onClick={() => onChange(valeur + 1)}
      >
        +
      </button>
    </Ligne>
  );
}

export default function Reglages({ reglages, onModifier, onRetour }: Props) {
  const { langue, t, changerLangue } = useLangue();
  const { son, volumeMusique, volumeEffets, bit, cathodique } = reglages;

  function changerEffets(volume: number) {
    onModifier({ volumeEffets: volume });
    // Play a sound at the new level, to hear the difference
    reglerVolumeEffets(volume / VOLUME_MAX);
    bip(494);
  }

  return (
    <div className={styles.ecran}>
      <Panneau titre={t.reglages.titre} className={styles.panneau}>
        <Interrupteur nom={t.reglages.son} actif={son} onChange={(v) => onModifier({ son: v })} />
        <Volume
          nom={t.reglages.musique}
          valeur={volumeMusique}
          coupe={!son}
          onChange={(v) => onModifier({ volumeMusique: v })}
        />
        <Volume
          nom={t.reglages.effets}
          valeur={volumeEffets}
          coupe={!son}
          onChange={changerEffets}
        />
        <Ligne nom={t.reglages.langue}>
          {LANGUES.map((l) => (
            <button
              key={l}
              type="button"
              className={`${styles.bouton} ${l === langue ? styles.choisi : ""}`}
              aria-pressed={l === langue}
              onClick={() => changerLangue(l)}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </Ligne>
        <Interrupteur nom={t.reglages.bit} actif={bit} onChange={(v) => onModifier({ bit: v })} />
        <Interrupteur
          nom={t.reglages.cathodique}
          actif={cathodique}
          onChange={(v) => onModifier({ cathodique: v })}
        />
        <div className={styles.retour}>
          <Button onClick={onRetour}>{t.reglages.retour}</Button>
        </div>
      </Panneau>
    </div>
  );
}
