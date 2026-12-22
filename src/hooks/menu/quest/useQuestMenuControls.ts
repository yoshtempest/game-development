import { useEffect, type RefObject } from "react";

import { gridMove } from "@/gameRules/menu/navigation";
import { QUEST_TABS, TAB_COUNT } from "@/data/quests/tabs";
import type { QuestTab } from "@/utils/types/player/quest";
import type { GameControlLayer } from "@/utils/types/player/controls";

type Params = {
  isOpen: boolean;
  activeTab: QuestTab;
  totalItems: number;
  totalCards: number;
  playMoveRef: RefObject<() => void>;
  pushControlsRef: RefObject<(controls: GameControlLayer) => () => void>;
  handleUseItemRef: RefObject<(index: number) => boolean>;
  selectedIndexRef: RefObject<number>;
  setSelectedIndex: (updater: (prev: number) => number) => void;
};

const COLS = 3;

/** Navegação (teclado/touch) do menu de quests enquanto ele está aberto. */
export function useQuestMenuControls({
  isOpen,
  activeTab,
  totalItems,
  totalCards,
  playMoveRef,
  pushControlsRef,
  handleUseItemRef,
  selectedIndexRef,
  setSelectedIndex,
}: Params): void {
  useEffect(() => {
    if (!isOpen) return;

    const controls = {
      onRight: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => {
          if (prev < TAB_COUNT) {
            return (prev + 1) % TAB_COUNT;
          }
          return gridMove(prev, COLS, "right", totalItems);
        });
      },

      onLeft: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => {
          if (prev < TAB_COUNT) {
            return (prev - 1 + TAB_COUNT) % TAB_COUNT;
          }
          return gridMove(prev, COLS, "left", totalItems);
        });
      },

      onDown: () => {
        if (totalCards === 0) return;
        playMoveRef.current();
        setSelectedIndex((prev) => {
          if (prev < TAB_COUNT) {
            return TAB_COUNT;
          }
          return gridMove(prev, COLS, "down", totalItems);
        });
      },

      onUp: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => {
          if (prev < TAB_COUNT) return prev;
          const next = gridMove(prev, COLS, "up", totalItems);
          if (next < TAB_COUNT) {
            return QUEST_TABS.indexOf(activeTab);
          }
          return next;
        });
      },

      onConfirm: () => {
        return handleUseItemRef.current(selectedIndexRef.current);
      },

      blockGlobalOpen: true,
    };

    const remove = pushControlsRef.current(controls);
    return () => remove();
  }, [
    isOpen,
    totalItems,
    totalCards,
    activeTab,
    playMoveRef,
    pushControlsRef,
    handleUseItemRef,
    selectedIndexRef,
    setSelectedIndex,
  ]);
}
