import { useEffect, type RefObject } from "react";

import { SAVE_TAB_COUNT, SAVE_TABS } from "@/data/saves/tabs";
import type { SaveTab } from "@/data/saves/tabs";
import type { ConfirmScreen } from "@/services/save/saveItem";
import type { GameControlLayer } from "@/utils/types/player/controls";

type Params = {
  pushControls: (controls: GameControlLayer) => () => void;
  activeTabRef: RefObject<SaveTab>;
  confirmDeleteRef: RefObject<ConfirmScreen>;
  isOnTabRef: RefObject<boolean>;
  itemsRef: RefObject<unknown[]>;
  playMoveRef: RefObject<() => void>;
  selectedIndexRef: RefObject<number>;
  setActiveTab: (updater: (prev: SaveTab) => SaveTab) => void;
  setConfirmDelete: (value: ConfirmScreen) => void;
  setIsOnTab: (value: boolean) => void;
  setSelectedIndex: (updater: number | ((prev: number) => number)) => void;
  confirmAtRef: RefObject<(index: number) => boolean>;
};

/** Bindings de teclado/touch do menu de saves (pilha de controles). */
export function useSaveControls({
  pushControls,
  activeTabRef,
  confirmDeleteRef,
  isOnTabRef,
  itemsRef,
  playMoveRef,
  selectedIndexRef,
  setActiveTab,
  setConfirmDelete,
  setIsOnTab,
  setSelectedIndex,
  confirmAtRef,
}: Params): void {
  useEffect(() => {
    const remove = pushControls({
      onUp: () => {
        playMoveRef.current?.();

        if (isOnTabRef.current) return;

        if (confirmDeleteRef.current !== "none") return;

        if (activeTabRef.current === "replays") {
          setIsOnTab(true);
          return;
        }

        if (selectedIndexRef.current === 0) {
          setIsOnTab(true);
          return;
        }

        setSelectedIndex((prev) => prev - 1);
      },
      onDown: () => {
        playMoveRef.current?.();

        if (isOnTabRef.current) {
          setIsOnTab(false);
          setSelectedIndex(0);
          return;
        }

        if (confirmDeleteRef.current !== "none") return;

        if (activeTabRef.current === "replays") return;

        const count = itemsRef.current?.length ?? 0;
        setSelectedIndex((prev) => (prev + 1) % count);
      },
      onLeft: () => {
        if (!isOnTabRef.current) return;
        playMoveRef.current?.();
        setActiveTab((prev) => {
          const currentIdx = SAVE_TABS.indexOf(prev);
          return SAVE_TABS[(currentIdx - 1 + SAVE_TAB_COUNT) % SAVE_TAB_COUNT]!;
        });
        setSelectedIndex(0);
      },
      onRight: () => {
        if (!isOnTabRef.current) return;
        playMoveRef.current?.();
        setActiveTab((prev) => {
          const currentIdx = SAVE_TABS.indexOf(prev);
          return SAVE_TABS[(currentIdx + 1) % SAVE_TAB_COUNT]!;
        });
        setSelectedIndex(0);
      },
      onConfirm: (): boolean => {
        if (isOnTabRef.current) return true;
        return confirmAtRef.current?.(selectedIndexRef.current) ?? false;
      },
      onCancel: (): boolean => {
        if (confirmDeleteRef.current !== "none") {
          setConfirmDelete("none");
          setSelectedIndex(0);
          return true;
        }
        // Let navbar layer handle — returns to menu, not closes everything
        return false;
      },
      blockGlobalOpen: true,
    });

    return remove;
  }, [
    pushControls,
    activeTabRef,
    confirmDeleteRef,
    isOnTabRef,
    itemsRef,
    playMoveRef,
    selectedIndexRef,
    setActiveTab,
    setConfirmDelete,
    setIsOnTab,
    setSelectedIndex,
    confirmAtRef,
  ]);
}
