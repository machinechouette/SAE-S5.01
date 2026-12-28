import { useEffect } from "react";
import Button from "../../components/ui/Button/Button";
import Panneau from "../../components/ui/Panneau/Panneau";
import Prompt from "../../components/ui/Prompt/Prompt";
import { useLangue } from "../../i18n";
import type { NumeroModule } from "../../types/game";
import styles from "./ModuleRepare.module.css";

// Long enough to read the fragment of Lucy's message
export const DUREE_MODULE_REPARE_MS = 10000;

type Props = {
  numero: NumeroModule;
  repares: number;
  total: number;
  // Fragment of Lucy's message revealed by this module
  fragment?: string;
  onContinuer: () => void;
};

// Feedback shown for a few seconds when a module has just been repaired (GDD 4.3)
export default function ModuleRepare({ numero, repares, total, fragment, onContinuer }: Props) {
  const { t } = useLangue();

  useEffect(() => {
    const timer = setTimeout(onContinuer, DUREE_MODULE_REPARE_MS);
    return () => clearTimeout(timer);
  }, [onContinuer]);

  return (
    <div className={styles.ecran} role="status">
      <Panneau titre={t.moduleRepare.titre} className={styles.panneau}>
        <p className={styles.module}>{t.moduleRepare.module(numero.padStart(2, "0"), t.hub.noms[numero])}</p>
        {t.moduleRepare.lignes(repares, total).map((ligne) => (
          <Prompt key={ligne} message={ligne} />
        ))}
        {fragment && (
          <blockquote className={styles.fragment}>
            <p className={styles.auteur}>{t.hub.message}</p>
            <p>{fragment}</p>
          </blockquote>
        )}
        <div className={styles.action}>
          <Button onClick={onContinuer}>{t.moduleRepare.continuer}</Button>
        </div>
      </Panneau>
    </div>
  );
}
