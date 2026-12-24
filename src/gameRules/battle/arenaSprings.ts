import { canAct } from "@/gameRules/movement/battle/can/act";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import type { NpcArenaObject } from "@/utils/types/npc/arena";

/** Impulso da mola: chega na pedra mais alta, que o pulo comum não alcança. */
const SPRING_FORCE = -24;
/** Meia largura do gatilho: menor que a arte, para não puxar quem passa rente. */
const SPRING_REACH = 22;

/** Velocidade vertical dada pela mola sob os pés, ou `null` sem mola. */
export function getSpringLaunch(
  player: Player,
  objects: readonly NpcArenaObject[],
): number | null {
  const isOnFloor =
    player.velY === 0 && Math.abs(player.y - BATTLE_SPAWN.npc.y) < 1;
  if (!isOnFloor || !canAct(player)) return null;
  const isOnSpring = objects.some(
    ({ kind, x }) => kind === "spring" && Math.abs(x - player.x) <= SPRING_REACH,
  );
  return isOnSpring ? SPRING_FORCE : null;
}
