import { useCallback, useEffect, useRef, useState } from "react";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useLaricellCooldown } from "@/hooks/battle/player/characters/laricell/useLaricellCooldown";
import { useLatestRef } from "@/hooks/useLatestRef";
import {
  getStrayCatBelly,
  stepStrayCat,
  type StrayCatCast,
} from "@/gameRules/battle/characters/srGuaxinim/strayCat";
import { StrayCatConstants } from "@/data/characters/srGuaxinim/strayCat";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import type { Props, StrayCatApi } from "./types";

const MAIN_NPC_ID = "npc";

/**
 * Stray Cat do SrGuaxinim: a Killer Queen solta três bolhas da barriga, uma
 * atrás da outra. Ela já está em todo sprite dele, então cada bolha sai de onde
 * o jogador estiver na hora. Não trava o tempo nem o jogador, e conta em ticks:
 * com o menu aberto, as bolhas param junto.
 */
export function useStrayCat({
  player,
  npc,
  summons,
  battleManaRef,
  isPausedRef,
  cooldownReduction,
  playSound,
  onUsed,
  freezeActionsUntilRef,
  disabledRef,
  battleEndedRef,
  areaHit,
  isKillerQueenBusy,
}: Props): StrayCatApi {
  const [cast, setCast] = useState<StrayCatCast | null>(null);
  const castRef = useRef<StrayCatCast | null>(null);
  const active = cast !== null;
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
    extraCanUse: () =>
      !isKillerQueenBusy &&
      (battleManaRef.current?.playerMana ?? 0) >= StrayCatConstants.ENERGY_COST,
  });

  const areaHitRef = useLatestRef(areaHit);
  const playSoundRef = useLatestRef(playSound);
  const playerRef = useLatestRef(player);
  const enemiesRef = useLatestRef([
    { id: MAIN_NPC_ID, x: npc.x, y: npc.y },
    ...summons.filter((s) => s.hp > 0),
  ]);

  const update = useCallback((next: StrayCatCast | null) => {
    castRef.current = next;
    setCast(next);
  }, []);

  const press = useCallback(() => {
    if (!usableRef.current || castRef.current || !isReady()) return;
    if (
      !battleManaRef.current?.consumeMana(StrayCatConstants.ENERGY_COST)
    ) {
      return;
    }
    update({ ageMs: 0, bubbles: [] });
    playSoundRef.current("blink");
    onUsed();
    arm(StrayCatConstants.COOLDOWN_MS);
  }, [
    arm,
    battleManaRef,
    isReady,
    onUsed,
    playSoundRef,
    update,
    usableRef,
  ]);

  useEffect(() => {
    if (!active) return;
    const id = setGameInterval(() => {
      const current = castRef.current;
      if (!current || isPausedRef.current) return;
      if (battleEndedRef.current) {
        update(null);
        return;
      }
      const { cast: next, bursts } = stepStrayCat(
        current,
        getStrayCatBelly(playerRef.current),
        enemiesRef.current,
      );
      update(next);
      for (const { x, y } of bursts) {
        playSoundRef.current("explosion");
        areaHitRef.current(
          "strayCat",
          x,
          y,
          StrayCatConstants.EXPLOSION_RADIUS_PX,
          StrayCatConstants.DAMAGE_MULTIPLIER,
        );
      }
    }, StrayCatConstants.TICK_MS);
    return () => clearGameInterval(id);
  }, [
    active,
    areaHitRef,
    battleEndedRef,
    enemiesRef,
    isPausedRef,
    playSoundRef,
    playerRef,
    update,
  ]);

  return {
    cast,
    press,
    usable: usable && !active && remaining <= 0,
    remaining,
  };
}
