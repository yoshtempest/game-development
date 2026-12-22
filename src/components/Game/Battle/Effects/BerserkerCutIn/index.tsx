import { BERSERKER_CUT_IN_MS } from "@/data/characters/samurion/berserker";
import { playerPath } from "@/utils/paths";

import styles from "./styles.module.css";

type Props = { active: boolean };

/**
 * Close do rosto quando a Armadura de Berserker fecha. Fica montado enquanto a
 * armadura dura, mas a animação termina transparente: assim não há timer para
 * limpar e o próximo fechamento remonta e repete.
 */
export function BerserkerCutIn({ active }: Props) {
  if (!active) return null;

  return (
    <div
      aria-hidden
      className={styles.cutIn}
      style={{ animationDuration: `${BERSERKER_CUT_IN_MS}ms` }}
    >
      <img
        src={playerPath("/samurion/inFight/Guts/actvatingGutsForm.webp")}
        alt=""
        draggable={false}
      />
    </div>
  );
}
