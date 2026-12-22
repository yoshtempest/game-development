import { BABIDI_CHARACTER } from "@/gameRules/battle/characters/babidi/babidiBlock";

import type { BabidiShieldSide } from "@/utils/types/character/babidi";

/**
 * O block do babidi (Babidi Block) cobre os dois lados: segurando o bloqueio,
 * o golpe é absorvido mesmo quando ele não está virado para quem ataca. Sem
 * isso o `shield.webp` nunca apareceria em golpes vindos pelas costas.
 */
export function blocksOmnidirectionally(character: CharacterId): boolean {
  return character === BABIDI_CHARACTER;
}

/**
 * Lado em que o shield surge: o do ATACANTE em relação ao player, não o lado
 * para onde o player está virado. Quem está à esquerda (`attackerX < playerX`)
 * ataca pela esquerda.
 */
export function getShieldSide(
  attackerX: number,
  playerX: number,
): BabidiShieldSide {
  return attackerX < playerX ? "left" : "right";
}

/** Alcance da colisão do projétil devolvido com o NPC. */
export const REFLECTED_PROJECTILE_RANGE_X = 60;
export const REFLECTED_PROJECTILE_RANGE_Y = 200;

/**
 * Encantamento do escudo do babidi: bloqueando, ele devolve o projétil para
 * quem atirou (issue #314). Precisa sobrar medidor de block, porque com ele
 * zerado a guarda quebra e metade do dano passa: um escudo quebrado não
 * devolve nada.
 */
export function shieldReflectsProjectiles(
  character: CharacterId,
  blockGauge: number,
): boolean {
  return character === BABIDI_CHARACTER && blockGauge > 0;
}
