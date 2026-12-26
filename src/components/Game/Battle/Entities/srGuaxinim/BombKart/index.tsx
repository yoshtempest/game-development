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

/** Quadros da explosão rápida dos carrinhos-bomba (`littleExplosion`). */
const EXPLOSION_FRAMES = [
  { file: "one.webp", className: "frameOne" },
  { file: "two.webp", className: "frameTwo" },
  { file: "three.webp", className: "frameThree" },
] as const;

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
      <div
        className={styles.explosion}
        style={{
          ...position,
          width: explosionRadius * 2 * battleScaleX,
        }}
      >
        {EXPLOSION_FRAMES.map((frame) => (
          <img
            key={frame.file}
            className={styles[frame.className]}
            src={npcPathProjectile(`/littleExplosion/${frame.file}`)}
            alt=""
            decoding="async"
            style={{
              animationDuration: `${BombKartConstants.EXPLOSION_MS}ms`,
            }}
          />
        ))}
      </div>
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
