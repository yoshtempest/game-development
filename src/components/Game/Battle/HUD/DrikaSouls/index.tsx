import { DRIKA_MAX_SOULS } from "@/gameRules/battle/characters/drika/souls";
import { playerPath } from "@/utils/paths";
import styles from "./styles.module.css";

type Props = {
  souls: number;
  chargingSouls?: number;
};

const SOUL_SRC = playerPath("/drika/inFight/energy/soul.webp");

/** Medidor de almas da Drika (0..5): cinza quando vazia, iluminada quando carregada (#925). */
export function DrikaSoulsHud({ souls, chargingSouls = 0 }: Props) {
  return (
    <div
      className={styles.soulsRow}
      aria-label={`Almas: ${souls} de ${DRIKA_MAX_SOULS}`}
    >
      {Array.from({ length: DRIKA_MAX_SOULS }, (_, i) => {
        const filled = i < souls;
        const charging = filled && i >= souls - chargingSouls && chargingSouls > 0;
        return (
          <img
            key={i}
            src={SOUL_SRC}
            alt=""
            className={`${styles.soulIcon} ${filled ? styles.filled : styles.empty} ${charging ? styles.charging : ""}`}
          />
        );
      })}
    </div>
  );
}
