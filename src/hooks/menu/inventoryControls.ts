import type { RefObject } from "react";
import { gridMove } from "@/gameRules/menu/navigation";
import { INVENTORY_GRID_COLUMNS } from "@/data/inventory/tabs";
import type { FilterConfig } from "@/utils/types/inventory/filterConfig";
import type { GameControlLayer } from "@/utils/types/player/controls";
import { cycleInventoryFilter } from "./inventoryFilter";

type Params = {
  navLength: number;
  selectedIndexRef: RefObject<number>;
  filterFocusedRef: RefObject<boolean>;
  filterConfigRef: RefObject<FilterConfig | null>;
  chestReadyRef: RefObject<boolean>;
  onFocusChestRef: RefObject<() => void>;
  onFocusTabsRef: RefObject<() => void>;
  playMoveRef: RefObject<() => void>;
  playSelectRef: RefObject<() => void>;
  handleUseItemRef: RefObject<(index: number) => boolean>;
  setFilterFocused: (focused: boolean) => void;
  setSelectedIndex: (updater: (prev: number) => number) => void;
};

/** Monta a camada de controles de teclado/touch do menu de inventário. */
export function buildInventoryControls(params: Params): GameControlLayer {
  const {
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
  } = params;

  const cycleFilter = (dir: 1 | -1) =>
    cycleInventoryFilter(filterConfigRef.current, dir, () =>
      playMoveRef.current?.(),
    );

  return {
    onUp: () => {
      if (filterFocusedRef.current) {
        playMoveRef.current?.();
        onFocusTabsRef.current?.();
        return;
      }

      const row = Math.floor(
        (selectedIndexRef.current ?? 0) / INVENTORY_GRID_COLUMNS,
      );
      if ((row === 0 || navLength === 0) && filterConfigRef.current) {
        if (chestReadyRef.current) {
          playMoveRef.current?.();
          onFocusChestRef.current?.();
          return;
        }
        playMoveRef.current?.();
        setFilterFocused(true);
        return;
      }

      if (navLength === 0) return;
      playMoveRef.current?.();
      setSelectedIndex((prev) =>
        gridMove(prev, INVENTORY_GRID_COLUMNS, "up", navLength),
      );
    },

    onDown: () => {
      if (filterFocusedRef.current) {
        playMoveRef.current?.();
        setFilterFocused(false);
        setSelectedIndex(() => 0);
        return;
      }

      if (navLength === 0) return;
      playMoveRef.current?.();
      setSelectedIndex((prev) =>
        gridMove(prev, INVENTORY_GRID_COLUMNS, "down", navLength),
      );
    },

    onLeft: () => {
      if (filterFocusedRef.current) {
        cycleFilter(-1);
        return;
      }

      if (navLength === 0) {
        if (filterConfigRef.current) {
          playMoveRef.current?.();
          setFilterFocused(true);
        } else if (chestReadyRef.current) {
          playMoveRef.current?.();
          onFocusChestRef.current?.();
        }
        return;
      }

      playMoveRef.current?.();

      // Coluna esquerda devolve o foco para as abas superiores.
      if ((selectedIndexRef.current ?? 0) % INVENTORY_GRID_COLUMNS === 0) {
        onFocusTabsRef.current?.();
        return;
      }

      setSelectedIndex((prev) =>
        gridMove(prev, INVENTORY_GRID_COLUMNS, "left", navLength),
      );
    },

    onRight: () => {
      if (filterFocusedRef.current) {
        cycleFilter(1);
        return;
      }

      if (navLength === 0) return;
      playMoveRef.current?.();
      setSelectedIndex((prev) =>
        gridMove(prev, INVENTORY_GRID_COLUMNS, "right", navLength),
      );
    },

    onConfirm: () => {
      if (filterFocusedRef.current) {
        playSelectRef.current?.();
        return true;
      }

      playSelectRef.current?.();
      return handleUseItemRef.current?.(selectedIndexRef.current ?? 0) ?? false;
    },

    blockGlobalOpen: true,
  };
}
