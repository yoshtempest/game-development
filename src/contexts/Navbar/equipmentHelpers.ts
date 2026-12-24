import type { EquipmentBonus } from "@/utils/types/player/equipment";
import { EQUIPMENT_SLOTS } from "@/data/equipment/definitions";
import { buildSetItemIds, addItemBonus } from "@/gameRules/battle/equipment";
import { withEquipmentCards } from "@/data/equipment/cards";
import type { CharacterEquipmentData } from "@/data/equipment/storage";

/**
 * Soma os bônus de todas as peças equipadas, incluindo acessórios e o bônus
 * de conjunto. A anotação faz o literal ser checado contra `EquipmentBonus`:
 * sem ela uma chave morta como `intelligence` passava sem reclamar e
 * `bonus.technique += n` viraria `undefined + n` em runtime.
 */
export function computeTotalBonus(data: CharacterEquipmentData): EquipmentBonus {
  const equipped = withEquipmentCards(data.equipped, data.cards);
  const setItemIds = buildSetItemIds(equipped);
  const bonus: EquipmentBonus = {
    hp: 0,
    strength: 0,
    technique: 0,
    spirit: 0,
    cooldownReduction: 0,
    shield: 0,
    vampirism: 0,
    universalVampirism: 0,
    reflect: 0,
    tenacity: 0,
    luck: 0,
    maxHpDamage: 0,
    trueDamage: 0,
  };

  for (const slot of EQUIPMENT_SLOTS) {
    const info = equipped[slot];
    if (!info) continue;
    addItemBonus(bonus, info, setItemIds);
  }
  for (const info of equipped.accessories) {
    addItemBonus(bonus, info, setItemIds);
  }

  return bonus;
}

/** Total de unidades de um item, somando todas as melhorias (`id+n`). */
export function sumItemQuantity(
  collection: Record<string, number>,
  id: EquipmentId,
): number {
  let total = 0;
  for (const [key, qty] of Object.entries(collection)) {
    if (key.startsWith(id + "+") || key === id) {
      total += qty;
    }
  }
  return total;
}
