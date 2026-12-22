import { ALL_STATES } from "@/gameRules/battle/playerStates";
import { BATTLE_LIMITS } from "@/gameRules/movement/constants";

type Params = { x: number; state: PlayerState; direction: Direction };

/**
 * O jogador está andando contra o limite da arena (issue #325).
 *
 * Só conta com o estado de movimento ligado: encostar na parede e soltar o
 * direcional é ficar parado, não empurrar.
 */
export function isPushingWall({ x, state, direction }: Params): boolean {
  if (!ALL_STATES.MOVE_STATES.has(state)) return false;
  return direction === "left"
    ? x <= BATTLE_LIMITS.minX
    : x >= BATTLE_LIMITS.maxX;
}

/**
 * Quem tem uma pose de mãos espalmadas que serve de "empurrando a parede". Os
 * demais seguem com o sprite de caminhada, só com a animação de esforço.
 */
export const WALL_PUSH_POSE: Partial<Record<CharacterId, PlayerState>> = {
  natsuki: "blocked",
};
