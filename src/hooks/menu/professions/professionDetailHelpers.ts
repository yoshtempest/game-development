import {
  PROFESSION_WEAPON_TIERS,
  getProfessionWeaponConfig,
  getProfessionWeaponId,
} from "@/data/professions/weapons";
import type { ProfessionWeaponConfig } from "@/data/professions/weapons";
import type { ProfessionInfo } from "@/utils/types/player/profession";
import { canCraft } from "@/gameRules/professions/craft";

export const PROFESSION_TIER_COUNT = PROFESSION_WEAPON_TIERS.length;

export function isProfessionTierOwned(
  config: ProfessionWeaponConfig,
  tierIndex: number,
  isOwnedAny: (id: EquipmentId) => boolean,
): boolean {
  const tier = PROFESSION_WEAPON_TIERS[tierIndex];
  if (!tier) return false;
  return isOwnedAny(getProfessionWeaponId(config, tier.id));
}

/**
 * Maior tier da profissão já possuído; a arma equipada conta mesmo se a
 * coleção não tiver mais nenhuma cópia dela.
 */
export function getHighestOwnedProfessionTier(
  config: ProfessionWeaponConfig,
  equippedWeaponId: EquipmentId | undefined,
  isTierOwned: (tierIndex: number) => boolean,
): number {
  let max = -1;
  for (let i = PROFESSION_TIER_COUNT - 1; i >= 0; i--) {
    if (isTierOwned(i)) {
      max = i;
      break;
    }
  }
  if (equippedWeaponId) {
    const weaponConfig = getProfessionWeaponConfig(equippedWeaponId);
    if (weaponConfig && weaponConfig === config) {
      for (let i = PROFESSION_TIER_COUNT - 1; i >= 0; i--) {
        if (
          getProfessionWeaponId(config, PROFESSION_WEAPON_TIERS[i]!.id) ===
          equippedWeaponId
        ) {
          if (i > max) max = i;
          break;
        }
      }
    }
  }
  return max;
}

export function canCraftProfessionTier(
  profession: ProfessionInfo,
  config: ProfessionWeaponConfig,
  tierIndex: number,
  count: (id: string) => number,
): boolean {
  if (tierIndex === 0) {
    return canCraft(profession.recipe, count);
  }
  const prevTier = PROFESSION_WEAPON_TIERS[tierIndex - 1];
  if (!prevTier) return false;
  return count(config.materialId) >= prevTier.materialQty;
}

