import { useLangue } from "../../../i18n";
import type { Indice as TypeIndice } from "../../../types/game";
import styles from "./Indice.module.css";

type Props = {
  indice: TypeIndice | null;
  plusDeReponse: boolean;
};

export default function Indice({ indice, plusDeReponse }: Props) {
  const { t } = useLangue();
  return (
    <>
      {indice && <p className={styles.texte}>{t.indice.texte(indice.level, indice.text)}</p>}
      {plusDeReponse && <p className={styles.erreur}>{t.indice.plusDeReponse}</p>}
    </>
  );
}
