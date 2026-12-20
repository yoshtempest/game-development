import type { CSSProperties } from "react";

import { rootAssetPath } from "@/utils/paths";

import {
  BLIND_STAGGER,
  DEFAULT_BLIND_COUNT,
  type TransitionPhase,
} from "./transitionHelpers";
import styles from "./styles.module.css";

type Props = {
  phase: TransitionPhase;
  blindCount: number;
  isBattleTransition: boolean;
  transitionDuration: number;
};

/** Cortina de persianas da troca de rota; a animação depende da fase. */
export function TransitionBlinds({
  phase,
  blindCount,
  isBattleTransition,
  transitionDuration,
}: Props) {
  if (phase === "idle") return null;

  return (
    <div
      className={`${styles.blinds} ${
        phase === "cover" ? styles.cover : styles.reveal
      }`}
      style={{
        gridTemplateColumns: `repeat(${DEFAULT_BLIND_COUNT}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${isBattleTransition ? 4 : 1}, minmax(0, 1fr))`,
      }}
      aria-hidden="true"
    >
      {Array.from({ length: blindCount }, (_, index) => {
        const row = Math.floor(index / DEFAULT_BLIND_COUNT);
        const column = index % DEFAULT_BLIND_COUNT;

        const isReverseRow = row % 2 !== 0;

        // Na abertura, invertemos o sentido do fechamento.
        const reverseDirection = phase === "reveal";

        const originFromRight = isReverseRow !== reverseDirection;

        const animationIndex = reverseDirection
          ? DEFAULT_BLIND_COUNT - 1 - column
          : column;

        const style: CSSProperties = {
          animationDelay: isBattleTransition
            ? `${(isReverseRow ? DEFAULT_BLIND_COUNT - 1 - animationIndex : animationIndex) * BLIND_STAGGER}ms`
            : `${animationIndex * BLIND_STAGGER}ms`,
          transformOrigin: originFromRight ? "right" : "left",
        };

        return <div key={index} className={styles.blind} style={style} />;
      })}

      <img
        loading="lazy"
        decoding="async"
        src={rootAssetPath("logo.webp")}
        alt=""
        className={styles.logo}
        style={{
          animationDuration: `${transitionDuration}ms`,
        }}
      />
    </div>
  );
}
