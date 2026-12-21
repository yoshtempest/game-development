import { ITEMS } from "@/data/items";
import { isProfessionItem } from "@/data/inventory/itemInfo";
import type { InventoryItem } from "@/utils/types/player/inventory";

/** Linhas fixas de moeda que abrem o grid de inventário. */
export const CURRENCY_IDS = ["kwanzas", "hypercoin"] as const;

export function buildCurrencyItems(
  totalCoins: number,
  totalHyperCoins: number,
): InventoryItem[] {
  return [
    { id: "kwanzas", qty: totalCoins },
    { id: "hypercoin", qty: totalHyperCoins },
  ];
}

export function filterInventoryItems(
  itemsWithCurrency: InventoryItem[],
  filterType: string,
): InventoryItem[] {
  if (filterType === "all") return itemsWithCurrency;
  if (filterType === "profession") {
    return itemsWithCurrency.filter((item) => isProfessionItem(item.id));
  }
  return itemsWithCurrency.filter((item) => {
    const itemData = item ? ITEMS[item.id] : null;
    return itemData?.type === filterType;
  });
}

/**
 * No filtro "all" o grid mostra `maxSlots` células (2 de moeda + mochila).
 * Nos demais filtros mostra só os itens filtrados.
 */
export function buildListItems(
  filterType: string,
  items: InventoryItem[],
  currencyItems: InventoryItem[],
  filteredItems: InventoryItem[],
  maxSlots: number,
): (InventoryItem | undefined)[] {
  if (filterType !== "all") return filteredItems;

  const slots = Array.from({ length: maxSlots }, (_, i) => {
    if (i < CURRENCY_IDS.length) return currencyItems[i];
    return items[i - CURRENCY_IDS.length];
  });
  // O cast mantém o formato antigo `(typeof items)[number][]` para o grid,
  // que só renderiza células quando `item` existe.
  return slots;
}

export function getInventorySlotsLabel(
  itemsCount: number,
  currencyCount: number,
  maxSlots: number,
): string {
  const totalUsed = itemsCount + currencyCount;
  return maxSlots === Infinity
    ? `${totalUsed} / ∞`
    : `${totalUsed} / ${maxSlots}`;
}
