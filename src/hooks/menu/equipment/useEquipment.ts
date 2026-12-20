import { useCallback, useEffect, useRef, useState } from "react";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import {
  EQUIPPED_COUNT,
  FILTER_TAB_COUNT,
  FILTER_TABS,
} from "@/utils/equipment/equipmentMenu";
import type { EquipmentFilter } from "@/utils/equipment/equipmentMenu";
import { useEquipmentItems } from "./useEquipmentItems";
import { activateEquipmentEntry, navigateEquipment } from "./equipmentNavigation";

export function useEquipmentMenu(
  isOpen: boolean,
  character: CharacterId,
  rightItemsRef?: React.RefObject<HTMLDivElement | null>,
  onFocusTabs: () => void = () => {},
) {
  const { pushControls } = useGameControls();
  const { equip, unequip, unequipAccessoryAtIndex } = useEquipment();
  const { playMove } = useMenuSFX();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedIndexRef = useRef(selectedIndex);
  const onFocusTabsRef = useLatestRef(onFocusTabs);
  const [filter, setFilter] = useState<EquipmentFilter>("all");

  const { equippedItems, allCollected, filteredItems } = useEquipmentItems(
    character,
    filter,
  );

  const rightPanelCount = FILTER_TAB_COUNT + filteredItems.length;
  const totalItems = EQUIPPED_COUNT + rightPanelCount;

  const isLockedIndex = useCallback(
    (index: number): boolean => {
      const entry = equippedItems[index];
      return entry?.type === "accessory-slot" && entry.locked;
    },
    [equippedItems],
  );

  const lastNonLockedInEquipped = useCallback((): number => {
    let i = EQUIPPED_COUNT - 1;
    while (i >= 0 && isLockedIndex(i)) i--;
    return Math.max(i, 0);
  }, [isLockedIndex]);

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    setSelectedIndex((prev) => {
      if (totalItems === 0) return 0;
      const clamped = Math.min(prev, totalItems - 1);
      if (clamped < EQUIPPED_COUNT && isLockedIndex(clamped)) {
        return lastNonLockedInEquipped();
      }
      return clamped;
    });
  }, [totalItems, equippedItems, isLockedIndex, lastNonLockedInEquipped]);

  // Auto-activate filter tab when navigating over it
  useEffect(() => {
    if (selectedIndex < EQUIPPED_COUNT) return;
    const tabIndex = selectedIndex - EQUIPPED_COUNT;
    if (tabIndex < FILTER_TAB_COUNT) {
      const newFilter = FILTER_TABS[tabIndex]!;
      if (newFilter !== filter) {
        setFilter(newFilter);
      }
    }
  }, [selectedIndex, filter]);

  useEffect(() => {
    if (!rightItemsRef?.current) return;

    const relativeIndex = selectedIndex - EQUIPPED_COUNT - FILTER_TAB_COUNT;
    if (relativeIndex < 0) return;

    const selectedElement = rightItemsRef.current.children[relativeIndex] as
      HTMLElement | undefined;
    if (!selectedElement) return;

    selectedElement.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedIndex, rightItemsRef]);

  const handleUseItem = (index: number) =>
    activateEquipmentEntry({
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
    });

  function navigate(
    prev: number,
    direction: "up" | "down" | "left" | "right",
  ): number {
    return navigateEquipment(prev, direction, {
      equippedItems,
      filteredItems,
      totalItems,
      isLockedIndex,
      lastNonLockedInEquipped,
      onFocusTabs: () => onFocusTabsRef.current(),
    });
  }

  const playMoveRef = useLatestRef(playMove);
  const pushControlsRef = useLatestRef(pushControls);
  const handleUseItemRef = useRef<(index: number) => boolean>(() => false);
  handleUseItemRef.current = handleUseItem;
  const navigateRef = useLatestRef(navigate);

  /**
   * Clique/toque: seleciona o índice clicado e executa a ação na hora. A ação
   * já recebe o índice, então não depende do `selectedIndexRef` defasado.
   */
  const activateIndex = useCallback(
    (index: number) => {
      playMoveRef.current();
      setSelectedIndex(index);
      handleUseItemRef.current(index);
    },
    [playMoveRef],
  );

  useEffect(() => {
    if (!isOpen) return;

    const controls = {
      onRight: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => navigateRef.current(prev, "right"));
      },

      onLeft: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => navigateRef.current(prev, "left"));
      },

      onDown: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => navigateRef.current(prev, "down"));
      },

      onUp: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => navigateRef.current(prev, "up"));
      },

      onConfirm: () => {
        return handleUseItemRef.current(selectedIndexRef.current);
      },

      blockGlobalOpen: true,
    };

    const remove = pushControlsRef.current(controls);
    return () => remove();
  }, [isOpen, totalItems, navigateRef, playMoveRef, pushControlsRef]);

  return {
    selectedIndex,
    equippedItems,
    filteredItems,
    filter,
    allCollected,
    activateIndex,
  };
}
