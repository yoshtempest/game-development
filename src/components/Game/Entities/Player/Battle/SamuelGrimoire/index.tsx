import { playerPath } from "@/utils/paths";
import { SAMUEL_GRIMOIRE_SUMMON_MS } from "@/data/characters/samurion/grimoire";

import styles from "./styles.module.css";

type Props = { direction: Direction };

/**
 * Grimório de 5 folhas que surge na frente do Samuel no golpe de invocação.
 * Monta e desmonta junto da pose, e a duração vem da mesma constante do
 * hitstop, então a animação nunca sobra depois da troca de arma.
 */
export function SamuelGrimoire({ direction }: Props) {
  return (
    <span
      aria-hidden
      className={`${styles.wrap} ${direction === "left" ? styles.left : styles.right}`}
    >
      <img
        className={styles.grimoire}
        style={{ animationDuration: `${SAMUEL_GRIMOIRE_SUMMON_MS}ms` }}
        src={playerPath("/samurion/inFight/invokGrimory/grimory.webp")}
        alt=""
        draggable={false}
      />
    </span>
  );
}
