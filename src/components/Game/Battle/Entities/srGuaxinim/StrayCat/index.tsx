import type { BattleEntityPositioning } from "@/components/Game/Battle/Entities/types";
import { AirBubble } from "@/components/Game/Battle/Entities/srGuaxinim/AirBubble";
import { StrayCatConstants } from "@/data/characters/srGuaxinim/strayCat";
import type { StrayCatCast } from "@/gameRules/battle/characters/srGuaxinim/strayCat";

type Props = BattleEntityPositioning & {
  cast: StrayCatCast;
};

/** Bolhas da Stray Cat; a Killer Queen que as solta já vem no sprite dele. */
export function StrayCat({ cast, battleScaleX, battleScaleY }: Props) {
  return cast.bubbles.map((bubble) => (
    <AirBubble
      key={bubble.id}
      bubble={bubble}
      explosionRadius={StrayCatConstants.EXPLOSION_RADIUS_PX}
      battleScaleX={battleScaleX}
      battleScaleY={battleScaleY}
    />
  ));
}
