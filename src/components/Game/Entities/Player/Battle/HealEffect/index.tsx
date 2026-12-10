import { playerPathNatsukiHabilities } from "@/utils/paths";

import styles from "./styles.module.css";

type Props = {
  /** `true` = cura forte (`heal2`): efeito na cabeça; `false` = centro. */
  strong: boolean;
};

/**
 * Efeito `healEffect.webp` da Conversão de Energia do natsuki.
 *
 * A posição acompanha a pose escolhida pela quantidade curada: `heal2` (cura
 * de pelo menos 5% da vida máxima) surge na cabeça e `heal` surge no centro do
 * personagem. O overlay monta e desmonta junto do estado `heal*` (300ms), então
 * a animação CSS cobre exatamente a janela da pose.
 */
export function HealEffect({ strong }: Props) {
  return (
    <span
      className={`${styles.wrap} ${strong ? styles.head : styles.center}`}
      aria-hidden
    >
      <img
        className={styles.effect}
        src={playerPathNatsukiHabilities("/heal/healEffect.webp")}
        alt=""
        draggable={false}
      />
    </span>
  );
}
