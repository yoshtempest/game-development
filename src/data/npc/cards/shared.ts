import type { CharacterStats } from "@/data/characters/defaultProgress";

export type NpcCard = {
  id: string;
  npcType: string;
  name: string;
  npcClass: NPCClass;
  description: string;
  attack: number;
  defense: number;
  code: string;
  reward: CardReward;
};

/**
 * Stats que uma carta pode conceder.
 *
 * São pontos de stat do PERSONAGEM, não stats de equipamento — por isso o tipo
 * vem de `CharacterStats` e não de `StatBlock`. A vida entra por `resistance`
 * porque o stat `hp` saiu do menu quando a vida virou derivada da Resistência.
 * `armor` é o único campo de equipamento que sobrou aqui: nenhum caminho de
 * resgate consome os stats da carta, então o valor é só exibição.
 */
export type CardStatReward = Partial<
  Pick<
    CharacterStats,
    "strength" | "resistance" | "technique" | "spirit" | "tenacity" | "luck"
  > & {
    armor: number;
  }
>;

export type CardReward = {
  stats?: CardStatReward;
  coins?: number;
  hyperCoins?: number;
  items?: { id: string; qty?: number }[];
  equipment?: EquipmentDropInfo[];
  characterUnlock?: string;
};

export function hashCode(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function statInRange(
  npcType: string,
  min: number,
  max: number,
  seed: number,
): number {
  const h = hashCode(npcType + seed);
  return min + (h % (max - min + 1));
}

export const CLASS_RANGES: Record<
  NPCClass,
  { atk: [number, number]; def: [number, number] }
> = {
  common: { atk: [80, 299], def: [40, 199] },
  rare: { atk: [200, 499], def: [150, 399] },
  epic: { atk: [400, 699], def: [300, 599] },
  boss: { atk: [600, 899], def: [500, 799] },
  legendary: { atk: [800, 999], def: [700, 999] },
  supreme: { atk: [9999, 9999], def: [9999, 9999] },
  omega: { atk: [99999, 99999], def: [99999, 99999] },
};

export function makeCard(
  npcType: string,
  name: string,
  npcClass: NPCClass,
  description: string,
  code: string,
  reward: CardReward,
): NpcCard {
  const r = CLASS_RANGES[npcClass];
  return {
    id: `card_${npcType}`,
    npcType,
    name,
    npcClass,
    description,
    attack: statInRange(npcType, r.atk[0], r.atk[1], 1),
    defense: statInRange(npcType, r.def[0], r.def[1], 2),
    code,
    reward,
  };
}

