import { useCallback, useEffect, useRef, useState } from "react";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useLaricellCooldown } from "@/hooks/battle/player/characters/laricell/useLaricellCooldown";
import { useLatestRef } from "@/hooks/useLatestRef";
import { BATTLE_LIMITS } from "@/gameRules/movement/constants";
import { YvelThrowConstants } from "@/data/characters/yvel/throwWeapon";
import type { Props, YvelThrowApi, YvelThrownWeapon } from "./types";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

/**
 * Arremesso de arma do Yvel (issue #730): a arma sai girando da mão, acerta o
 * primeiro inimigo no caminho e se perde. Dali em diante ele luta de mãos
 * vazias até pegar outra arma pelo botão de troca.
 *
 * O voo conta em ticks e não em relógio: com o menu aberto a arma fica parada
 * junto com a batalha.
 */
export function useYvelThrowWeapon({
  player,
  setPlayer,
  weapon,
  dropWeapon,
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
}: Props): YvelThrowApi {
  const [thrown, setThrown] = useState<YvelThrownWeapon | null>(null);
  const thrownRef = useRef<YvelThrownWeapon | null>(null);
  const active = thrown !== null;

  const { arm, isReady, remaining } = useLaricellCooldown({
    isPausedRef,
    cooldownReduction,
  });
  const { usable, usableRef } = useSkillGuard({
    player,
    character: "yvel",
    freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
    extraCanUse: () => weapon !== undefined,
  });

  const press = useCallback(() => {
    if (!weapon || !usableRef.current || !isReady() || thrownRef.current) {
      return;
    }
    const facing = player.battleDirection === "left" ? "left" : "right";
    const spawned: YvelThrownWeapon = {
      weapon,
      x:
        player.x +
        (facing === "left" ? -1 : 1) * YvelThrowConstants.SPAWN_OFFSET_PX,
      y: player.y - YvelThrowConstants.HAND_HEIGHT_PX,
      facing,
      spin: 0,
    };
    thrownRef.current = spawned;
    setThrown(spawned);
    setPlayer((p) => ({ ...p, state: "throwArm" }));
    dropWeapon();
    playSound("whooshWind");
    onUsed();
    arm(YvelThrowConstants.COOLDOWN_MS);
  }, [
    arm,
    dropWeapon,
    isReady,
    onUsed,
    playSound,
    player.battleDirection,
    player.x,
    player.y,
    setPlayer,
    usableRef,
    weapon,
  ]);

  const findHitRef = useLatestRef((x: number, y: number) =>
    [npc, ...summons.filter((s) => s.hp > 0)].find(
      (enemy) =>
        Math.abs(enemy.x - x) <= YvelThrowConstants.HIT_PX &&
        Math.abs(enemy.y - y) <= YvelThrowConstants.HIT_HEIGHT_PX,
    ),
  );
  const areaHitRef = useLatestRef(areaHit);

  useEffect(() => {
    if (!active) return;

    const update = (next: YvelThrownWeapon | null) => {
      thrownRef.current = next;
      setThrown(next);
    };

    const id = setGameInterval(() => {
      const current = thrownRef.current;
      if (!current || isPausedRef.current) return;
      if (battleEndedRef.current) {
        update(null);
        return;
      }

      const dir = current.facing === "left" ? -1 : 1;
      const x = current.x + dir * YvelThrowConstants.SPEED_PX;
      const enemy = findHitRef.current(x, current.y);
      if (enemy) {
        update(null);
        // Centrado no alvo com raio mínimo: a arma acerta um inimigo, não uma
        // área.
        areaHitRef.current(
          "throwWeapon",
          enemy.x,
          enemy.y,
          1,
          YvelThrowConstants.DAMAGE_MULTIPLIER,
        );
        return;
      }

      const outside = x < BATTLE_LIMITS.minX || x > BATTLE_LIMITS.maxX;
      update(
        outside
          ? null
          : {
              ...current,
              x,
              spin: current.spin + dir * YvelThrowConstants.SPIN_DEG,
            },
      );
    }, YvelThrowConstants.TICK_MS);

    return () => clearGameInterval(id);
  }, [active, areaHitRef, battleEndedRef, findHitRef, isPausedRef]);

  return {
    thrown,
    press,
    usable: usable && !active && remaining <= 0,
    remaining,
  };
}
