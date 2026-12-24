import type {
  EquippedItemInfo,
  EquippedItems,
} from "@/utils/types/player/equipment";

/** Cartas gravadas em cada peça (issue #56): id do equipamento → NPC. */
export type EquipmentCards = Partial<Record<string, string>>;

/**
 * Peças equipadas com a carta de cada uma. A carta é guardada por equipamento,
 * e não na peça equipada, para sobreviver a desequipar e equipar de novo.
 */
export function withEquipmentCards(
  equipped: EquippedItems,
  cards: EquipmentCards | undefined,
): EquippedItems {
  if (!cards || Object.keys(cards).length === 0) return equipped;
  // Dois acessórios iguais dividem o id: a carta vale só no primeiro.
  const used = new Set<string>();
  const attach = <T extends EquippedItemInfo | null>(info: T): T => {
    const card = info && cards[info.id];
    if (!card || used.has(info.id)) return info;
    used.add(info.id);
    return { ...info, card };
  };
  return {
    weapon: attach(equipped.weapon),
    helmet: attach(equipped.helmet),
    chestplate: attach(equipped.chestplate),
    pants: attach(equipped.pants),
    boots: attach(equipped.boots),
    bag: attach(equipped.bag),
    pet: equipped.pet,
    accessory: attach(equipped.accessory),
    accessories: equipped.accessories.map(attach),
  };
}
