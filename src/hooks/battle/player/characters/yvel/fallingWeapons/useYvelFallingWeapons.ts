import { useCallback, useEffect, useRef } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import { BATTLE_LIMITS } from "@/gameRules/movement/constants";
import { YvelFallingWeaponsConstants as C } from "@/data/characters/yvel/fallingWeapons";
import { YVEL_WEAPONS } from "@/data/characters/yvel/yvelWeapons";
import type { Props, YvelFallingWeapon, YvelFallingWeaponsApi } from "./types";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import { useEagerState } from "@/hooks/useEagerState";

const GROUND_Y = BATTLE_SPAWN.player.y - C.GROUND_OFFSET_PX;

function spawnWeapon(id: number): YvelFallingWeapon {
  const weapon =
    YVEL_WEAPONS[Math.floor(Math.random() * YVEL_WEAPONS.length)] ??
    "withDoubleSwords";
  const range = BATTLE_LIMITS.maxX - BATTLE_LIMITS.minX;
  return {
    id,
    weapon,
    x: BATTLE_LIMITS.minX + Math.random() * range,
    y: C.START_Y,
    spin: Math.round(Math.random() * 60) - 30,
    groundedMs: 0,
  };
}

/** Avança um tick: cai até o chão e, cravada, conta o tempo até sumir. */
function stepWeapon(item: YvelFallingWeapon): YvelFallingWeapon {
  if (item.y >= GROUND_Y) {
    return { ...item, groundedMs: item.groundedMs + C.TICK_MS };
  }
  return { ...item, y: Math.min(GROUND_Y, item.y + C.FALL_PX) };
}

/**
 * Armas que chovem durante a Expansão de Domínio do Yvel (issue #660). Só dá
 * para pegar enquanto a arma está caindo e perto dele; a que estava na mão vai
 * para o chão e some como as outras. Elas não causam dano.
 *
 * Conta em ticks: com o arsenal ou o menu aberto a chuva para junto.
 */
export function useYvelFallingWeapons({
  active,
  player,
  weapon,
  equipWeapon,
  isPausedRef,
  battleEndedRef,
  playSound,
}: Props): YvelFallingWeaponsApi {
  const [weapons, setWeapons] = useEagerState<readonly YvelFallingWeapon[]>([]);
  const nextIdRef = useRef(0);

  useEffect(() => {
    if (!active) return;
    let sinceSpawn: number = C.SPAWN_EVERY_MS;

    const id = setGameInterval(() => {
      if (isPausedRef.current || battleEndedRef.current) return;
      sinceSpawn += C.TICK_MS;
      const spawned =
        sinceSpawn >= C.SPAWN_EVERY_MS ? spawnWeapon(nextIdRef.current++) : null;
      if (spawned) sinceSpawn = 0;

      setWeapons((prev) => {
        const next = prev
          .map(stepWeapon)
          .filter((item) => item.groundedMs < C.GROUND_MS);
        return spawned ? [...next, spawned] : next;
      });
    }, C.TICK_MS);

    return () => {
      clearGameInterval(id);
      setWeapons([]);
    };
  }, [active, battleEndedRef, isPausedRef, setWeapons]);

  const reachable =
    weapons.find(
      (item) =>
        item.groundedMs === 0 &&
        item.weapon !== weapon &&
        Math.abs(item.x - player.x) <= C.REACH_PX &&
        item.y <= player.y &&
        item.y >= player.y - C.REACH_HEIGHT_PX,
    ) ?? null;

  const latestRef = useLatestRef({ reachable, weapon, player });

  const grab = useCallback(() => {
    const current = latestRef.current;
    const target = current.reachable;
    if (!target || isPausedRef.current) return;
    if (!equipWeapon(target.weapon)) return;

    const dropped: YvelFallingWeapon | null = current.weapon
      ? {
          id: nextIdRef.current++,
          weapon: current.weapon,
          x: current.player.x,
          y: GROUND_Y,
          spin: 90,
          // Já no chão: largada não pode ser pega de volta no mesmo instante.
          groundedMs: 1,
        }
      : null;
    setWeapons((prev) => {
      const rest = prev.filter((item) => item.id !== target.id);
      return dropped ? [...rest, dropped] : rest;
    });
    playSound("whooshWind");
  }, [equipWeapon, isPausedRef, latestRef, playSound, setWeapons]);

  return { weapons, reachable, grab };
}
