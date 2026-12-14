import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { usePlayerActions } from "@/contexts/PlayerContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import {
  getActiveSlot,
  setActiveSlot,
  isSlotUsed,
  clearSlot,
  getUsedSlots,
  getAvailableSlots,
  type SlotIndex,
} from "@/services/save/slotManager";
import type { SaveItem, ConfirmScreen } from "@/services/save/saveItem";
import { loadGameForSlot, requestManualSave } from "@/services/save/saveService";
import { getSceneLabel } from "@/utils/sceneImages";
import type { SaveTab } from "@/data/saves/tabs";
import { SAVE_TABS, SAVE_TAB_COUNT } from "@/data/saves/tabs";

/**
 * Route to resume after activating `slot`, mirroring the guards from
 * Home's continue flow. Returns null when the slot has no valid scene to
 * resume into (the boot flow falls back to /home).
 */
function resumeRouteForSlot(slot: SlotIndex): string | null {
  const lastRoute = loadGameForSlot(slot)?.lastRoute;
  if (
    !lastRoute ||
    lastRoute === "/home" ||
    lastRoute === "/combatTutorial" ||
    lastRoute.startsWith("/replay") ||
    lastRoute.includes("battle")
  ) {
    return null;
  }
  return lastRoute;
}

/**
 * Controls for the save menu: slot list, slot switching, deletion and replays.
 *
 * Every action that changes the active slot must be followed by a full page
 * load. The game state lives in React contexts backed by `useCompressedStorage`,
 * which resolves `slotKey()` at write time — so a running app whose active slot
 * changed underneath it keeps the previous slot's data in memory and writes it
 * into the new slot on the next state change, silently overwriting the save the
 * player just switched to. Deleting the active slot has the same failure mode,
 * which is why it reloads instead of only refreshing the list.
 */
export function useSaveMenu(listRef?: React.RefObject<HTMLDivElement | null>) {
  const { pushControls } = useGameControls();
  const { closeNavbar } = useNavbar();
  const { setMode } = usePlayerActions();
  const { playMove, playSelect } = useMenuSFX();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedIndexRef = useLatestRef(selectedIndex);
  const [confirmDelete, setConfirmDelete] = useState<ConfirmScreen>("none");
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState<SaveTab>("saves");
  const [isOnTab, setIsOnTab] = useState(true);

  const activeSlot = getActiveSlot();
  const availableSlots = getAvailableSlots();

  const playMoveRef = useLatestRef(playMove);
  const playSelectRef = useLatestRef(playSelect);
  const closeNavbarRef = useLatestRef(closeNavbar);
  const setModeRef = useLatestRef(setMode);

  const refreshRef = useRef(() => setRefreshKey((k) => k + 1));

  const items = useMemo((): SaveItem[] => {
    if (activeTab !== "saves") return [];

    const list: SaveItem[] = [];

    for (const slot of [0, 1] as SlotIndex[]) {
      if (isSlotUsed(slot)) {
        const save = loadGameForSlot(slot);
        const sceneLabel = save?.lastRoute
          ? getSceneLabel(save.lastRoute)
          : "Sem progresso";
        const isActive = slot === activeSlot;
        list.push({
          key: `slot-${slot}`,
          label: `Save ${slot + 1}: ${sceneLabel}${isActive ? " (Ativo)" : ""}`,
          slot,
        });

      } else {
        list.push({
          key: `slot-${slot}`,
          label: `Save ${slot + 1}: Vazio`,
          slot,
        });
      }
    }

    if (availableSlots.length > 0) {
      list.push({ key: "newGame", label: "Novo Jogo" });
    }

    list.push({ key: "saveNow", label: "Salvar agora" });

    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey, activeSlot, activeTab]);

  const isOnTabRef = useLatestRef(isOnTab);
  const activeTabRef = useLatestRef(activeTab);
  const confirmDeleteRef = useLatestRef(confirmDelete);
  const itemsRef = useLatestRef(items);

  /**
   * Confirma pelo índice. O teclado lê o índice do ref; o clique entrega o
   * índice do alvo direto — as duas entradas compartilham esta função para
   * não divergirem em troca de slot/exclusão.
   */
  function confirmAt(idx: number): boolean {
    if (confirmDelete !== "none") {
      if (idx === 0) {
        playSelectRef.current();
        const deletedSlot = confirmDelete.slot;
        const deletedWasActive = deletedSlot === getActiveSlot();
        clearSlot(deletedSlot);
        const remaining = getUsedSlots();

        if (remaining.length === 0) {
          closeNavbarRef.current();
          setModeRef.current("explore");
          sessionStorage.setItem("saveSwitchTarget", "/tutorial");
          window.location.replace(import.meta.env.BASE_URL);
          return false;
        }

        if (deletedWasActive) {
          setActiveSlot(remaining[0]!);
          const target = resumeRouteForSlot(remaining[0]!);
          if (target) sessionStorage.setItem("saveSwitchTarget", target);
          closeNavbarRef.current();
          setModeRef.current("explore");
          window.location.replace(import.meta.env.BASE_URL);
          return false;
        }

        setConfirmDelete("none");
        refreshRef.current();
      } else {
        playMoveRef.current();
        setConfirmDelete("none");
        setSelectedIndex(0);
      }
      return false;
    }

    const item = items[idx];
    if (!item) return false;

    playSelectRef.current();

    if (activeTab === "replays") return true;

    if (item.key.startsWith("slot-") && item.slot !== undefined) {
      const slot = item.slot;
      if (!isSlotUsed(slot)) return false;
      if (slot === getActiveSlot()) return false;
      setActiveSlot(slot);
      const target = resumeRouteForSlot(slot);
      if (target) sessionStorage.setItem("saveSwitchTarget", target);
      closeNavbarRef.current();
      setModeRef.current("explore");
      window.location.replace(import.meta.env.BASE_URL);
    } else if (item.key.startsWith("delete-") && item.slot !== undefined) {
      if (!isSlotUsed(item.slot)) return false;
      setConfirmDelete({ slot: item.slot });
      setSelectedIndex(0);
    } else if (item.key === "newGame") {
      const free = getAvailableSlots()[0];
      if (free === undefined) return false;
      setActiveSlot(free);
      clearSlot(free);
      sessionStorage.setItem("saveSwitchTarget", "/firstCutscene");
      window.location.replace(import.meta.env.BASE_URL);
    } else if (item.key === "saveNow") {
      requestManualSave();
      return false;
    } else if (item.key === "back") {
      closeNavbarRef.current();
      setModeRef.current("explore");
    }
    return false;
  }

  const confirmAtRef = useRef<(index: number) => boolean>(() => false);
  confirmAtRef.current = confirmAt;

  /** Clique/toque num slot/ação: seleciona e executa no mesmo frame. */
  const activateIndex = useCallback((index: number) => {
    setIsOnTab(false);
    setSelectedIndex(index);
    confirmAtRef.current(index);
  }, []);

  /** Exclusão só pela hitbox do ícone de lixeira (evita clique acidental). */
  const requestDeleteSlot = useCallback((slot: SlotIndex) => {
    if (!isSlotUsed(slot)) return;
    playSelectRef.current();
    setConfirmDelete({ slot });
    setSelectedIndex(0);
  }, [playSelectRef]);

  /** Clique/toque numa aba do topo. */
  const selectTab = useCallback(
    (tab: SaveTab) => {
      playMoveRef.current();
      setActiveTab(tab);
      setSelectedIndex(0);
      setIsOnTab(true);
    },
    [playMoveRef],
  );

  useEffect(() => {
    if (selectedIndex >= items.length) setSelectedIndex(0);
  }, [items, selectedIndex]);

  useEffect(() => {
    const remove = pushControls({
      onUp: () => {
        playMoveRef.current();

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
        playMoveRef.current();

        if (isOnTabRef.current) {
          setIsOnTab(false);
          setSelectedIndex(0);
          return;
        }

        if (confirmDeleteRef.current !== "none") return;

        if (activeTabRef.current === "replays") return;

        const count = itemsRef.current.length;
        setSelectedIndex((prev) => (prev + 1) % count);
      },
      onLeft: () => {
        if (!isOnTabRef.current) return;
        playMoveRef.current();
        setActiveTab((prev) => {
          const currentIdx = SAVE_TABS.indexOf(prev);
          return SAVE_TABS[(currentIdx - 1 + SAVE_TAB_COUNT) % SAVE_TAB_COUNT]!;
        });
        setSelectedIndex(0);
      },
      onRight: () => {
        if (!isOnTabRef.current) return;
        playMoveRef.current();
        setActiveTab((prev) => {
          const currentIdx = SAVE_TABS.indexOf(prev);
          return SAVE_TABS[(currentIdx + 1) % SAVE_TAB_COUNT]!;
        });
        setSelectedIndex(0);
      },
      onConfirm: (): boolean => {
        if (isOnTabRef.current) return true;
        return confirmAtRef.current(selectedIndexRef.current);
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
    closeNavbarRef,
    confirmDeleteRef,
    isOnTabRef,
    itemsRef,
    playMoveRef,
    playSelectRef,
    selectedIndexRef,
    setModeRef,
  ]);

  useEffect(() => {
    if (!listRef?.current) return;
    const container = listRef.current;
    const selectedElement = container.children[selectedIndex] as HTMLElement;
    if (!selectedElement) return;
    selectedElement.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedIndex, listRef]);

  return {
    confirmDelete,
    selectedIndex,
    items,
    activeSlot,
    activeTab,
    isOnTab,
    activateIndex,
    requestDeleteSlot,
    selectTab,
  };
}
