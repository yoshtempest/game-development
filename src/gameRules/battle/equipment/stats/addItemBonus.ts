import type {
  EquipmentBonus,
  EquippedItemInfo,
} from "@/utils/types/player/equipment";
import { getEquippedItemStats } from "@/gameRules/battle/equipment/enchantments/cardEnchant";
import { SET_MULTIPLIER } from "@/gameRules/battle/equipment/sets";

export function addItemBonus(
  bonus: EquipmentBonus,
  info: EquippedItemInfo,
  setItemIds: Set<string>,
) {
  const stats = getEquippedItemStats(info);
  const multiplier = setItemIds.has(info.id) ? SET_MULTIPLIER : 1;
  bonus.hp += Math.round(stats.hp * multiplier);
  bonus.strength += Math.round(stats.strength * multiplier);
  bonus.technique += Math.round(stats.technique * multiplier);
  bonus.spirit += Math.round(stats.spirit * multiplier);
  bonus.cooldownReduction += Math.round(stats.cooldownReduction * multiplier);
  bonus.shield += Math.round(stats.shield * multiplier);
  bonus.vampirism += Math.round(stats.vampirism * multiplier);
  bonus.universalVampirism += Math.round(stats.universalVampirism * multiplier);
  bonus.reflect += Math.round(stats.reflect * multiplier);
  bonus.tenacity += Math.round((stats.tenacity ?? 0) * multiplier);
  bonus.luck += Math.round((stats.luck ?? 0) * multiplier);
  bonus.maxHpDamage += Math.round((stats.maxHpDamage ?? 0) * multiplier);
  bonus.trueDamage += Math.round((stats.trueDamage ?? 0) * multiplier);
}
