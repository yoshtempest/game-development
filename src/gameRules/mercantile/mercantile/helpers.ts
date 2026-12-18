import { ITEMS } from "@/data/items";
import type { InventoryItem } from "@/utils/types/player/inventory";

import type { MercantileResource } from "./types";

/** Item do inventário com valor unitário e quantidade máxima negociável. */
type ItemValue = { id: ItemId; value: number; maxQty: number };

const TYPE_VALUE: Record<string, number> = {
  food: 12,
  potion: 35,
  material: 20,
  none: 15,
};

export function getItemUnitValue(itemId: ItemId): number {
  const item = ITEMS[itemId];
  if (!item) return 10;
  if (itemId === "kwanzas") return 1;
  if (itemId === "hypercoin") return 60;
  return TYPE_VALUE[item.type] ?? 15;
}

export function clampQty(qty: number): number {
  return Math.max(1, Math.floor(qty));
}

export function pick<T>(arr: T[]): T | undefined {
  if (arr.length === 0) return undefined;
  return arr[Math.floor(Math.random() * arr.length)];
}

export function uid(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const BUY_WANT_POOL: ItemId[] = [
  "queijo_cabra",
  "porcao_arroz",
  "ovo_piupiu",
  "xp_potion_common",
  "xp_potion_rare",
  "goat_horn",
  "hungry_essence",
  "figurant_totem",
  "rare_scale",
];

export const SELL_WANT_POOL: ItemId[] = [
  "kwanzas",
  "queijo_cabra",
  "porcao_arroz",
  "ovo_piupiu",
];

/** Itens que o jogador pode oferecer (tem no inventário, qty > 0). */
export function getOfferable(items: InventoryItem[]): ItemValue[] {
  return items
    .filter((it) => (it.qty ?? 1) > 0 && Boolean(ITEMS[it.id]))
    .map((it) => ({
      id: it.id,
      value: getItemUnitValue(it.id),
      maxQty: it.qty ?? 1,
    }));
}

export function getResourceName(itemId: ItemId): string {
  return ITEMS[itemId]?.name ?? itemId;
}

export function getResourceImage(itemId: ItemId): string | undefined {
  const item = ITEMS[itemId];
  return item?.image;
}

export function getResourceValue(itemId: ItemId, quantity: number): number {
  return getItemUnitValue(itemId) * clampQty(quantity);
}

/** Validação simples de "troca justa" para troca personalizada. */
export function isFairCustomTrade(
  give: MercantileResource,
  want: MercantileResource,
): boolean {
  const giveValue = getResourceValue(give.itemId, give.quantity);
  const wantValue = getResourceValue(want.itemId, want.quantity);
  if (giveValue <= 0 || wantValue <= 0) return false;
  // quer algo muito mais valioso que o oferecido
  return wantValue <= giveValue * 1.15;
}
