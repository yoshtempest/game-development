import { isBossOrAbove } from "@/gameRules/battle/npc/npcRank";

/**
 * O nível dos NPCs é fixo e o dano do jogador cresce sem parar: sem um piso, o
 * começo do mapa vira passeio. O piso fica abaixo do nível do jogador de
 * propósito, para subir de nível continuar compensando.
 */
const ENCOUNTER_LEVEL_RATIO = 0.7;
const REMATCH_LEVEL_RATIO = 0.9;

/** Nível sorteado de um encontro aleatório, com o piso do jogador. */
export function raiseEncounterRange(
  [min, max]: readonly [number, number],
  playerLevel: number,
): [number, number] {
  const floor = Math.floor(playerLevel * ENCOUNTER_LEVEL_RATIO);
  const raisedMin = Math.max(min, floor);
  return [raisedMin, Math.max(max, raisedMin)];
}

/**
 * Nível de um chefe já derrotado. A primeira vitória é sempre contra o nível
 * da história; só a revanche acompanha o jogador.
 */
export function getRematchLevel(params: {
  storyLevel: number;
  npcClass: NPCClass;
  kills: number;
  playerLevel: number;
}): number {
  const { storyLevel, npcClass, kills, playerLevel } = params;
  if (kills <= 0 || !isBossOrAbove(npcClass)) return storyLevel;
  return Math.max(storyLevel, Math.floor(playerLevel * REMATCH_LEVEL_RATIO));
}
