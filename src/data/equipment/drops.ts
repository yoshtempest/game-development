type DropConfig = {
  baseChance: number;
  rankWeights: Record<EquipmentRank, number>;
};

/**
 * Tabela de rank por classe de NPC para DROPS DE BATALHA.
 *
 * Ranks 0 (Transcendente) e EX nunca entram aqui: eles são exclusivos de
 * baús lendários ou melhores (ver `CHEST_DROP_TABLES`). As sobras de peso
 * deles foram redistribuídas para o rank 9 — antes ficavam em massas mortas
 * que o `rollEquipmentDrops` descartava, o que também fazia rank 0 vazar
 * (o gate antigo era `rank >= 9`, e 0 < 9).
 */
import { dropTables1 } from "./dropTables/tables1";
import { dropTables2 } from "./dropTables/tables2";

/** Config de drop dividida por classe de NPC e remontada aqui. */
export const DROP_CONFIG: Record<NPCClass, DropConfig> = {
  ...dropTables1,
  ...dropTables2,
};


/**
 * Chance por slot de equipamento por kill, por classe. O loop de drops
 * faz um roll independente por slot (7 slots), então o total esperado por
 * kill é ~7× este número. Os valores caíram ~50% em relação à versão
 * anterior (0.15→1.0), que dava ~1 item por mob comum e ~7 por omega —
 * com o catálogo ~5× maior, a diluição por item específico já cuida do
 * resto.
 */
const SLOT_CHANCE: Record<NPCClass, number> = {
  common: 0.08,
  rare: 0.12,
  epic: 0.18,
  boss: 0.25,
  legendary: 0.32,
  supreme: 0.4,
  omega: 0.5,
};

const RANKS: EquipmentRank[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, "EX"];

function pickWeighted(weights: Record<EquipmentRank, number>): EquipmentRank {
  let total = 0;
  for (const r of RANKS) {
    total += weights[r];
  }
  if (total <= 0) return 1;

  let roll = Math.random() * total;
  for (const rank of RANKS) {
    roll -= weights[rank];
    if (roll <= 0) return rank;
  }

  return 1;
}

export function rollDrop(npcClass: NPCClass): EquipmentRank | null {
  const config = DROP_CONFIG[npcClass];
  if (!config) return null;

  if (Math.random() > config.baseChance) return null;

  const totalWeight = Object.values(config.rankWeights).reduce(
    (a, b) => a + b,
    0,
  );
  if (totalWeight <= 0) return null;

  return pickWeighted(config.rankWeights);
}

export function rollSlotDrop(
  npcClass: NPCClass,
  luckBonus: number,
): EquipmentRank | null {
  const config = DROP_CONFIG[npcClass];
  if (!config) return null;

  if (Math.random() > SLOT_CHANCE[npcClass] + luckBonus) return null;

  return pickWeighted(config.rankWeights);
}

export function getDropChanceText(npcClass: NPCClass): string {
  const config = DROP_CONFIG[npcClass];
  if (!config) return "0%";

  return `${(config.baseChance * 100).toFixed(0)}%`;
}
