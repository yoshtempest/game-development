import type { BattleEntityPositioning } from "@/components/Game/Battle/Entities/types";
import { AirBubbleConstants } from "@/data/characters/srGuaxinim/airBubble";
import type { AirBubbleVisual } from "@/gameRules/battle/characters/srGuaxinim/airBubble";
import { npcPathProjectile } from "@/utils/paths";

import styles from "./styles.module.css";

type Props = BattleEntityPositioning & {
  bubble: AirBubbleVisual;
  explosionRadius?: number;
};

/** Bolha explosiva do SrGuaxinim: flutuando ou estourando. */
export function AirBubble({
  bubble,
  explosionRadius = AirBubbleConstants.EXPLOSION_RADIUS_PX,
  battleScaleX,
  battleScaleY,
}: Props) {
  const position = {
    left: bubble.x * battleScaleX,
    top: bubble.y * battleScaleY,
  };

  if (bubble.phase === "exploding") {
    return (
      <img
        className={styles.explosion}
        src={npcPathProjectile("/explosion.webp")}
        alt=""
        style={{
          ...position,
          width: explosionRadius * 2 * battleScaleX,
          animationDuration: `${AirBubbleConstants.EXPLOSION_MS}ms`,
        }}
      />
    );
  }

  return <div className={styles.bubble} style={position} />;
}
