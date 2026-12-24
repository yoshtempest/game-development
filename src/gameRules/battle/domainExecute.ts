import { isBossOrAbove } from "./npc/npcRank";

/**
 * Quanto a Expansão de Domínio de execução (Mugetsu e Sol Cruel) tira.
 *
 * Numa luta longa a barra sempre enche, então matar na hora faria dela a única
 * jogada que importa contra um chefe. Do chefe para cima ela vira um golpe
 * enorme; nos demais continua sendo o fim da luta.
 */
export const DOMAIN_BOSS_HP_RATIO = 0.35;

export type DomainExecute = { damage: number; isLethal: boolean };

export function getDomainExecute(
  npcClass: NPCClass,
  npcHp: number,
  npcMaxHp: number,
): DomainExecute {
  if (!isBossOrAbove(npcClass)) {
    return { damage: npcMaxHp, isLethal: true };
  }
  const damage = Math.round(npcMaxHp * DOMAIN_BOSS_HP_RATIO);
  return { damage, isLethal: damage >= npcHp };
}
