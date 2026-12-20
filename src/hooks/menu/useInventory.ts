import { useEffect, useRef, useState } from "react";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useItemEffect } from "@/hooks/items/useItemEffect";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { useAudio } from "@/hooks/audio/useAudio";
import type { FilterConfig } from "@/utils/types/inventory/filterConfig";
import { playPooledSFX } from "./inventorySfx";
import { buildInventoryControls } from "./inventoryControls";

export function useInventoryMenu(
  isOpen: boolean,
  listRef?: React.RefObject<HTMLUListElement | null>,
  filterConfig: FilterConfig | null = null,
  chestReady = false,
  onFocusChest: () => void = () => {},
  onFocusTabs: () => void = () => {},
) {
  const { pushControls } = useGameControls();
  const { items: rawItems } = useInventory();
  const { sfxVolume } = useAudio();

  const items = filterConfig ? filterConfig.filteredItems : rawItems;
  const navLength = items.length;

  const sfxVolumeRef = useLatestRef(sfxVolume);

  const sfxPoolRef = useRef(new Map<string, HTMLAudioElement>());

  const playSFX = (src: string, volume = 1) => {
    playPooledSFX(sfxPoolRef.current, src, volume, () => sfxVolumeRef.current);
  };

  const { getEffect } = useItemEffect({ playSFX });
  const { playMove, playSelect } = useMenuSFX();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedIndexRef = useLatestRef(selectedIndex);

  const [filterFocused, setFilterFocused] = useState(false);
  const filterFocusedRef = useLatestRef(filterFocused);

  useEffect(() => {
    if (!listRef?.current) return;

    const container = listRef.current;
    const selectedElement = container.children[selectedIndex] as HTMLElement;

    if (!selectedElement) return;

    selectedElement.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [selectedIndex, listRef]);

  useEffect(() => {
    setSelectedIndex((prev) =>
      navLength === 0 ? 0 : Math.min(prev, navLength - 1),
    );
  }, [navLength]);

  const handleUseItemRef = useLatestRef((index: number): boolean => {
    const item = items[index];
    if (!item) return false;

    const effect = getEffect(item.id);
    if (!effect) return false;

    effect();
    return true;
  });

  const playMoveRef = useLatestRef(playMove);
  const playSelectRef = useLatestRef(playSelect);
  const pushControlsRef = useLatestRef(pushControls);
  const filterConfigRef = useLatestRef(filterConfig);
  const chestReadyRef = useLatestRef(chestReady);
  const onFocusChestRef = useLatestRef(onFocusChest);
  const onFocusTabsRef = useLatestRef(onFocusTabs);

  useEffect(() => {
    if (!isOpen) return;

    const controls = buildInventoryControls({
      navLength,
      selectedIndexRef,
      filterFocusedRef,
      filterConfigRef,
      chestReadyRef,
      onFocusChestRef,
      onFocusTabsRef,
      playMoveRef,
      playSelectRef,
      handleUseItemRef,
      setFilterFocused,
      setSelectedIndex,
    });

    const remove = pushControlsRef.current(controls);
    return () => remove();
  }, [
    isOpen,
    navLength,
    chestReadyRef,
    filterConfigRef,
    onFocusChestRef,
    onFocusTabsRef,
    playMoveRef,
    playSelectRef,
    pushControlsRef,
    filterFocusedRef,
    handleUseItemRef,
    selectedIndexRef,
  ]);

  return {
    selectedIndex,
    filterFocused,
    setFilterFocused,
    /** Seleção por clique/toque no grid (o confirmar continua via camada). */
    selectIndex: setSelectedIndex,
  };
}
