import {
  EQUIPPED_COUNT,
  FILTER_TABS,
  FILTER_TAB_COUNT,
} from "@/utils/equipment/equipmentMenu";
import type { EquipmentFilter } from "@/utils/equipment/equipmentMenu";
import type {
  CollectedEntry,
  EquippedEntry,
} from "@/utils/types/equipment/entrys";
import type { EquipmentContextType } from "@/contexts/Navbar/equipmentTypes";

export type EquipmentNavigateDirection = "up" | "down" | "left" | "right";

type NavigateParams = {
  equippedItems: EquippedEntry[];
  filteredItems: CollectedEntry[];
  totalItems: number;
  isLockedIndex: (index: number) => boolean;
  lastNonLockedInEquipped: () => number;
  onFocusTabs: () => void;
};

/** Próximo índice do menu de equipamento para a direção pressionada. */
export function navigateEquipment(
  prev: number,
  direction: EquipmentNavigateDirection,
  params: NavigateParams,
): number {
  const { totalItems, filteredItems, isLockedIndex } = params;
  const lastNonLockedInEquipped = params.lastNonLockedInEquipped;
  const firstTab = EQUIPPED_COUNT;
  const lastTab = EQUIPPED_COUNT + FILTER_TAB_COUNT - 1;
  const firstItem = EQUIPPED_COUNT + FILTER_TAB_COUNT;

  if (prev < EQUIPPED_COUNT) {
    const cols = 4;

    if (direction === "up") {
      if (prev < cols) {
        if (totalItems > EQUIPPED_COUNT) return firstTab;
        return prev;
      }
      let next = prev - cols;
      while (next >= 0 && isLockedIndex(next)) {
        next--;
      }
      return next < 0 ? prev : next;
    }

    if (direction === "down") {
      let next = prev + cols;
      if (next >= EQUIPPED_COUNT) return prev;
      while (next < EQUIPPED_COUNT && isLockedIndex(next)) {
        next++;
      }
      return next >= EQUIPPED_COUNT ? prev : next;
    }

    if (direction === "left") {
      const rowStart = Math.floor(prev / cols) * cols;
      let next = prev - 1;
      if (next < rowStart) {
        // Primeira coluna dos slots: volta para as abas da Mochila.
        params.onFocusTabs();
        return prev;
      }
      while (next >= rowStart && isLockedIndex(next)) {
        next--;
      }
      return next < rowStart ? prev : next;
    }

    if (direction === "right") {
      const rowEnd = Math.min(
        Math.floor(prev / cols) * cols + cols - 1,
        EQUIPPED_COUNT - 1,
      );
      let next = prev + 1;
      if (next > rowEnd) return prev;
      while (next <= rowEnd && isLockedIndex(next)) {
        next++;
      }
      return next > rowEnd ? prev : next;
    }

    return prev;
  }

  if (prev <= lastTab) {
    if (direction === "right") return prev < lastTab ? prev + 1 : prev;
    if (direction === "left")
      return prev > firstTab ? prev - 1 : lastNonLockedInEquipped();
    if (direction === "down") {
      if (filteredItems.length > 0) return firstItem;
      return lastNonLockedInEquipped();
    }
    if (direction === "up") return lastNonLockedInEquipped();
    return prev;
  }

  if (direction === "up") return prev > firstItem ? prev - 1 : firstTab;
  if (direction === "down") return prev < totalItems - 1 ? prev + 1 : prev;
  if (direction === "left") return firstTab;
  return prev;
}

type UseItemParams = {
  character: CharacterId;
  index: number;
  equippedItems: EquippedEntry[];
  filteredItems: CollectedEntry[];
  filter: EquipmentFilter;
  setFilter: (filter: EquipmentFilter) => void;
  isLockedIndex: (index: number) => boolean;
  equip: EquipmentContextType["equip"];
  unequip: EquipmentContextType["unequip"];
  unequipAccessoryAtIndex: EquipmentContextType["unequipAccessoryAtIndex"];
};

/**
 * Executa o item/aba sob o índice: slots desequipam, abas trocam o filtro e
 * itens da coleção equipam. Retorna se houve ação de item.
 */
export function activateEquipmentEntry(params: UseItemParams): boolean {
  const {
    character,
    index,
    equippedItems,
    filteredItems,
    filter,
    setFilter,
    isLockedIndex,
    equip,
    unequip,
    unequipAccessoryAtIndex,
  } = params;

  if (index < EQUIPPED_COUNT) {
    const entry = equippedItems[index];
    if (!entry || !entry.item || isLockedIndex(index)) return false;
    if (entry.type === "accessory-slot") {
      if (entry.index === 0) {
        unequip(character, "accessory");
      } else {
        unequipAccessoryAtIndex(character, entry.index - 1);
      }
    } else {
      unequip(character, entry.slot);
    }
    return true;
  }

  const rightIndex = index - EQUIPPED_COUNT;

  if (rightIndex < FILTER_TAB_COUNT) {
    const newFilter = FILTER_TABS[rightIndex]!;
    if (newFilter !== filter) {
      setFilter(newFilter);
    }
    return false;
  }

  const entry = filteredItems[rightIndex - FILTER_TAB_COUNT];
  if (!entry) return false;
  equip(character, entry.item.id, entry.enhance);
  return true;
}
