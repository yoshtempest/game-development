import { useCallback, useEffect, useRef, useState } from "react";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useLaricellCooldown } from "@/hooks/battle/player/characters/laricell/useLaricellCooldown";
import { useLatestRef } from "@/hooks/useLatestRef";
import {
  burstAirBubble,
  stepAirBubble,
  type AirBubbleVisual,
} from "@/gameRules/battle/characters/srGuaxinim/airBubble";
import { AirBubbleConstants } from "@/data/characters/srGuaxinim/airBubble";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import type { AirBubbleApi, Props } from "./types";

/**
 * Bolha explosiva do SrGuaxinim (#521): flutua devagar atrás do inimigo mais
 * próximo e estoura ao encostar. Apertar de novo estoura na hora, para pegar
 * quem está passando por perto. Não trava nem o tempo nem o jogador.
 *
 * Conta em ticks, como o carrinho: com o menu aberto ela para junto.
 */
export function useAirBubble({
  player,
  npc,
  summons,
  isPausedRef,
  cooldownReduction,
  playSound,
  onUsed,
  freezeActionsUntilRef,
  disabledRef,
  battleEndedRef,
  areaHit,
}: Props): AirBubbleApi {
  const [bubble, setBubble] = useState<AirBubbleVisual | null>(null);
  const bubbleRef = useRef<AirBubbleVisual | null>(null);
  const active = bubble !== null;
  const { arm, isReady, remaining } = useLaricellCooldown({
    isPausedRef,
    cooldownReduction,
  });
  const { usable, usableRef } = useSkillGuard({
    player,
    character: "srGuaxinim",
    freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
  });

  const areaHitRef = useLatestRef(areaHit);
  const playSoundRef = useLatestRef(playSound);
  const enemiesRef = useLatestRef([npc, ...summons.filter((s) => s.hp > 0)]);

  const update = useCallback(
    (next: AirBubbleVisual | null) => {
      const hasBurst =
        next?.phase === "exploding" && bubbleRef.current?.phase === "floating";
      bubbleRef.current = next;
      setBubble(next);
      if (!next || !hasBurst) return;
      playSoundRef.current("explosion");
      areaHitRef.current(
        "airBubble",
        next.x,
        next.y,
        AirBubbleConstants.EXPLOSION_RADIUS_PX,
        AirBubbleConstants.DAMAGE_MULTIPLIER,
      );
    },
    [areaHitRef, playSoundRef],
  );

  const press = useCallback(() => {
    if (!usableRef.current) return;
    const current = bubbleRef.current;
    if (current) {
      if (current.phase === "floating") update(burstAirBubble(current));
      return;
    }
    if (!isReady()) return;
    const forward = player.battleDirection === "left" ? -1 : 1;
    update({
      x: player.x + forward * AirBubbleConstants.SPAWN_OFFSET_PX,
      y: player.y - AirBubbleConstants.FLIGHT_HEIGHT_PX,
      phase: "floating",
      ageMs: 0,
    });
    playSoundRef.current("blink");
    onUsed();
    arm(AirBubbleConstants.COOLDOWN_MS);
  }, [
    arm,
    isReady,
    onUsed,
    playSoundRef,
    player.battleDirection,
    player.x,
    player.y,
    update,
    usableRef,
  ]);

  useEffect(() => {
    if (!active) return;
    const id = setGameInterval(() => {
      const current = bubbleRef.current;
      if (!current || isPausedRef.current) return;
      if (battleEndedRef.current && current.phase === "floating") {
        update(null);
        return;
      }
      update(stepAirBubble(current, enemiesRef.current));
    }, AirBubbleConstants.TICK_MS);
    return () => clearGameInterval(id);
  }, [active, battleEndedRef, enemiesRef, isPausedRef, update]);

  const canBurst = bubble?.phase === "floating";
  return {
    bubble,
    press,
    usable: usable && (canBurst || (!active && remaining <= 0)),
    remaining: canBurst ? 0 : remaining,
  };
}
