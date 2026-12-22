import {
  npcPathProjectile,
  playerPathSrGuaxinimHabilities,
} from "@/utils/paths";
import { BombKartConstants } from "@/data/characters/srGuaxinim/bombKart";
import type { BombKartVisual } from "@/gameRules/battle/characters/srGuaxinim/kartDomain";

import styles from "./styles.module.css";

type Props = {
  kart: BombKartVisual;
  explosionRadius?: number;
  battleScaleX: number;
  battleScaleY: number;
};

/** Carrinho-bomba do SrGuaxinim: o kart andando, piscando e a explosão. */
export function BombKart({
  kart,
  explosionRadius = BombKartConstants.EXPLOSION_RADIUS_PX,
  battleScaleX,
  battleScaleY,
}: Props) {
  const position = { left: kart.x * battleScaleX, top: kart.y * battleScaleY };

  if (kart.phase === "exploding") {
    return (
      <img
        className={styles.explosion}
        src={npcPathProjectile("/explosion.webp")}
        alt=""
        style={{
          ...position,
          width: explosionRadius * 2 * battleScaleX,
          animationDuration: `${BombKartConstants.EXPLOSION_MS}ms`,
        }}
      />
    );
  }

  return (
    <img
      className={`${styles.kart} ${kart.phase === "blinking" ? styles.blinking : ""}`}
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
