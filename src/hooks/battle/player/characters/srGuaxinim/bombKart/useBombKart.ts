import { useCallback, useEffect, useRef, useState } from "react";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useLaricellCooldown } from "@/hooks/battle/player/characters/laricell/useLaricellCooldown";
import { useLatestRef } from "@/hooks/useLatestRef";
import { BATTLE_LIMITS } from "@/gameRules/movement/constants";
import { BombKartConstants } from "@/data/characters/srGuaxinim/bombKart";
import type { BombKartVisual } from "@/gameRules/battle/characters/srGuaxinim/kartDomain";
import type { BombKartApi, Props } from "./types";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

/**
 * Carrinho-bomba do SrGuaxinim (#722): sai da frente dele, corre pelo chão na
 * direção em que ele olha e explode no primeiro inimigo que alcança. Sem
 * acertar ninguém, some na borda da arena sem explodir.
 *
 * O tempo conta em ticks e não em relógio: com o menu aberto o carrinho (e a
 * explosão) ficam parados junto com a batalha.
 */
export function useBombKart({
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
}: Props): BombKartApi {
  const [kart, setKart] = useState<BombKartVisual | null>(null);
  const kartRef = useRef<BombKartVisual | null>(null);
  const active = kart !== null;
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
      (battleManaRef.current?.playerMana ?? 0) >= BombKartConstants.ENERGY_COST,
  });

  const press = useCallback(() => {
    if (!usableRef.current || !isReady() || kartRef.current) return;
    if (
      !battleManaRef.current?.consumeMana(BombKartConstants.ENERGY_COST)
    ) {
      return;
    }
    const facing = player.battleDirection === "left" ? "left" : "right";
    const dir = facing === "left" ? -1 : 1;
    const spawned: BombKartVisual = {
      x: player.x + dir * BombKartConstants.SPAWN_OFFSET_PX,
      y: player.groundY,
      facing,
      phase: "driving",
    };
    kartRef.current = spawned;
    setKart(spawned);
    onUsed();
    arm(BombKartConstants.COOLDOWN_MS);
  }, [
    arm,
    battleManaRef,
    isReady,
    onUsed,
    player.battleDirection,
    player.groundY,
    player.x,
    usableRef,
  ]);

  const findHitRef = useLatestRef((x: number, y: number) =>
    [npc, ...summons.filter((s) => s.hp > 0)].some(
      (enemy) =>
        Math.abs(enemy.x - x) <= BombKartConstants.HIT_PX &&
        Math.abs(enemy.y - y) <= BombKartConstants.HIT_HEIGHT_PX,
    ),
  );
  const areaHitRef = useLatestRef(areaHit);
  const playSoundRef = useLatestRef(playSound);

  useEffect(() => {
    if (!active) return;
    const {
      TICK_MS,
      SPEED_PX,
      EXPLOSION_MS,
      EXPLOSION_RADIUS_PX,
      DAMAGE_MULTIPLIER,
    } = BombKartConstants;
    let explodingFor = 0;

    const update = (next: BombKartVisual | null) => {
      kartRef.current = next;
      setKart(next);
    };

    const id = setGameInterval(() => {
      const current = kartRef.current;
      if (!current || isPausedRef.current) return;

      if (current.phase === "exploding") {
        explodingFor += TICK_MS;
        if (explodingFor >= EXPLOSION_MS) update(null);
        return;
      }
      if (battleEndedRef.current) {
        update(null);
        return;
      }

      const x = current.x + (current.facing === "left" ? -SPEED_PX : SPEED_PX);
      if (findHitRef.current(x, current.y)) {
        update({ ...current, x, phase: "exploding" });
        playSoundRef.current("carExplosion");
        areaHitRef.current(
          "bombKart",
          x,
          current.y,
          EXPLOSION_RADIUS_PX,
          DAMAGE_MULTIPLIER,
        );
        return;
      }
      const outside = x < BATTLE_LIMITS.minX || x > BATTLE_LIMITS.maxX;
      update(outside ? null : { ...current, x });
    }, TICK_MS);

    return () => clearGameInterval(id);
  }, [
    active,
    areaHitRef,
    battleEndedRef,
    findHitRef,
    isPausedRef,
    playSoundRef,
  ]);

  return {
    kart,
    press,
    usable: usable && !active && remaining <= 0,
    remaining,
  };
}
