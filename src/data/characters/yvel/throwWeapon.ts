import type { YvelWeapon } from "./yvelWeapons";

/**
 * Arremesso de arma do Yvel (issue #730). Distâncias em px da arena.
 *
 * Decisão para revisar: a issue não traz números.
 */
export const YvelThrowConstants = {
  COOLDOWN_MS: 6000,
  TICK_MS: 20,
  SPEED_PX: 18,
  /** Giro da arma no ar, em graus por tick. */
  SPIN_DEG: 24,
  /** Altura da mão no arremesso, acima do chão. */
  HAND_HEIGHT_PX: 70,
  SPAWN_OFFSET_PX: 40,
  /** Distância até o centro do inimigo que conta como acerto. */
  HIT_PX: 60,
  HIT_HEIGHT_PX: 130,
  DAMAGE_MULTIPLIER: 2.5,
} as const;

/**
 * Arma que o Yvel copia de cada inimigo (issues #183 e #730). Só entra quem
 * luta armado no jogo; dos outros não há o que copiar e ele forja uma arma ao
 * acaso, para não ficar preso de mãos vazias.
 */
export const NPC_COPYABLE_WEAPONS: Partial<Record<NpcType, YvelWeapon>> = {
  maurao: "withKnife",
  slimita: "withStaff",
  deise: "withSpear",
  denis: "withPistol",
  tim: "withPocketKnife",
};
