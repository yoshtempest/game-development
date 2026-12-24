import { FOODS } from "@/data/items/consumable/food";
import { CROP_LEVELS } from "@/data/professions/cropLevels";
import { FISH_LEVELS } from "@/data/professions/fishLevels";
import type { InventoryItem } from "@/utils/types/player/inventory";

/**
 * Alimentar pets (issue #74). A comida vira XP do pet, que é o que já define o
 * dano dele. Não há limite diário: o freio é gastar o item. Valores são decisão
 * para revisar, porque a issue não os define.
 */
const COOKED_FOOD_XP = 30;
/** A forma rara vale mais, para não ser desperdício dá-la ao pet. */
const RARE_FOOD_FACTOR = 4;

const PET_FOOD_XP: ReadonlyMap<string, number> = new Map([
  ...Object.keys(FOODS).map((id) => [id, COOKED_FOOD_XP] as const),
  ...[...CROP_LEVELS, ...FISH_LEVELS].flatMap(({ commonId, rareId, xp }) => [
    [commonId as string, xp] as const,
    [rareId as string, xp * RARE_FOOD_FACTOR] as const,
  ]),
]);

/** XP que um item dá ao pet; 0 quando não é comida. */
export function getPetFoodXP(itemId: string): number {
  return PET_FOOD_XP.get(itemId) ?? 0;
}

export type PetFood = { id: ItemId; qty: number; xp: number };

/** Comidas da mochila, da mais fraca à mais forte. */
export function listPetFoods(items: readonly InventoryItem[]): PetFood[] {
  const byId = new Map<ItemId, PetFood>();
  for (const { id, qty } of items) {
    const xp = getPetFoodXP(id);
    if (xp <= 0) continue;
    byId.set(id, { id, xp, qty: (byId.get(id)?.qty ?? 0) + (qty ?? 1) });
  }
  return [...byId.values()].sort((a, b) => a.xp - b.xp);
}
