import {
  npcPathProjectile,
  playerPathSrGuaxinimHabilities,
} from "@/utils/paths";
import { BombKartConstants } from "@/data/characters/srGuaxinim/bombKart";
import type { BombKartVisual } from "@/hooks/battle/player/characters/srGuaxinim/bombKart/types";

import styles from "./styles.module.css";

type Props = {
  kart: BombKartVisual;
  battleScaleX: number;
  battleScaleY: number;
};

/** Carrinho-bomba do SrGuaxinim: o kart andando e a explosão da batida. */
export function BombKart({ kart, battleScaleX, battleScaleY }: Props) {
  const position = { left: kart.x * battleScaleX, top: kart.y * battleScaleY };

  if (kart.phase === "exploding") {
    return (
      <img
        className={styles.explosion}
        src={npcPathProjectile("/explosion.webp")}
        alt=""
        style={{
          ...position,
          width: BombKartConstants.EXPLOSION_RADIUS_PX * 2 * battleScaleX,
          animationDuration: `${BombKartConstants.EXPLOSION_MS}ms`,
        }}
      />
    );
  }

  return (
    <img
      className={styles.kart}
      src={playerPathSrGuaxinimHabilities("kart/kart.webp")}
      alt=""
      style={{
        ...position,
        // A arte olha para a direita.
        transform: `translate(-50%, -100%) scaleX(${kart.facing === "left" ? -1 : 1})`,
      }}
    />
  );
}
