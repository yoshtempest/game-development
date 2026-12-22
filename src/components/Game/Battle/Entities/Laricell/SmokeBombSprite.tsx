import type { CSSProperties } from "react";

import { playerPathLaricellHabilities } from "@/utils/paths";
import { LaricellSmokeConstants } from "@/data/characters/laricell/laricell";
import { getPlayerDimensions } from "@/components/Game/Entities/Player/Battle/utils/getPlayerDimensions";
import type { LaricellSmokeBomb } from "@/hooks/battle/player/characters/laricell/types";

import styles from "./styles.module.css";

type Props = {
  bomb: LaricellSmokeBomb;
  PLAYER_SIZE: number;
  battleScaleX: number;
  battleScaleY: number;
};

/**
 * Mão da Laricell em cada pose, em fração da altura do sprite a partir dos pés
 * (`x` positivo = para onde ela olha). Medido em `preThrow.webp`/`throw.webp`.
 */
const HAND = {
  preThrow: { x: -0.22, y: 0.81 },
  throw: { x: 0.6, y: 0.85 },
} as const;

/** Granada da Bomba de Fumaça: na mão durante as poses, depois em voo. */
export function SmokeBombSprite({
  bomb,
  PLAYER_SIZE,
  battleScaleX,
  battleScaleY,
}: Props) {
  const { height } = getPlayerDimensions(PLAYER_SIZE);
  const hand = HAND[bomb.phase === "preThrow" ? "preThrow" : "throw"];
  const side = bomb.facing === "left" ? -1 : 1;

  return (
    <img
      className={[
        styles.smokeBomb,
        bomb.phase === "flying" ? styles.smokeBombFlying : undefined,
      ]
        .filter(Boolean)
        .join(" ")}
      src={playerPathLaricellHabilities("smokeBomb/smokeBomb.webp")}
      alt=""
      style={
        {
          left: bomb.x * battleScaleX + side * hand.x * height,
          top: bomb.y * battleScaleY - hand.y * height,
          "--target-x": `${bomb.targetX * battleScaleX}px`,
          "--target-y": `${bomb.targetY * battleScaleY}px`,
          "--flight-ms": `${LaricellSmokeConstants.FLIGHT_MS}ms`,
        } as CSSProperties
      }
    />
  );
}
