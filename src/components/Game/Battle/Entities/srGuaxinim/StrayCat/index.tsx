import type { BattleEntityPositioning } from "@/components/Game/Battle/Entities/types";
import { StrayCatConstants } from "@/data/characters/srGuaxinim/strayCat";
import type { StrayCatCast } from "@/gameRules/battle/characters/srGuaxinim/strayCat";
import { npcPathProjectile } from "@/utils/paths";

import styles from "./styles.module.css";

type Props = BattleEntityPositioning & {
  cast: StrayCatCast;
};

/** Bolhas da Stray Cat; a Killer Queen que as solta já vem no sprite dele. */
export function StrayCat({ cast, battleScaleX, battleScaleY }: Props) {
  return cast.bubbles.map((bubble) => {
    const position = {
      left: bubble.x * battleScaleX,
      top: bubble.y * battleScaleY,
    };
    if (bubble.phase === "floating") {
      return <div key={bubble.id} className={styles.bubble} style={position} />;
    }
    return (
      <img
        key={bubble.id}
        className={styles.explosion}
        src={npcPathProjectile("/explosion.webp")}
        alt=""
        style={{
          ...position,
          width: StrayCatConstants.EXPLOSION_RADIUS_PX * 2 * battleScaleX,
          animationDuration: `${StrayCatConstants.EXPLOSION_MS}ms`,
        }}
      />
    );
  });
}
