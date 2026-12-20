import { useCallback, useEffect, useRef } from "react";
import type { Dispatch, SetStateAction } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import { isCharacter } from "@/data/characters/list";
import {
  loadGame,
  loadGameFromCloud,
  saveGame,
  saveGameToCloud,
  subscribeManualSave,
} from "@/services/save/saveService";
import type { InventoryItem } from "@/utils/types/player/inventory";

type CloudSyncParams = {
  isAuthenticated: boolean;
  setItems: Dispatch<SetStateAction<InventoryItem[]>>;
  setQuests: Dispatch<SetStateAction<Quest[]>>;
  chooseClass: (cls: PlayerClass) => void;
  setCharacter: (character: Player["character"]) => void;
};

/** Sync inicial do save na nuvem ao montar (apenas autenticado, uma vez). */
export function useCloudSyncOnMount({
  isAuthenticated,
  setItems,
  setQuests,
  chooseClass,
  setCharacter,
}: CloudSyncParams): void {
  const didSyncRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || didSyncRef.current) return;
    didSyncRef.current = true;

    void loadGameFromCloud().then((cloud) => {
      if (!cloud) return;
      setItems(cloud.inventory);
      setQuests(cloud.quests);
      if (cloud.playerClass) chooseClass(cloud.playerClass);
      if (cloud.character && isCharacter(cloud.character)) {
        setCharacter(cloud.character);
      }
    });
  }, [isAuthenticated, setItems, setQuests, chooseClass, setCharacter]);
}

type SaveSyncParams = {
  pathname: string;
  items: InventoryItem[];
  quests: Quest[];
  playerClass: PlayerClass;
  character: Player["character"];
  isAuthenticated: boolean;
  setItems: Dispatch<SetStateAction<InventoryItem[]>>;
  setQuests: Dispatch<SetStateAction<Quest[]>>;
  chooseClass: (cls: PlayerClass) => void;
  setCharacter: (character: Player["character"]) => void;
  refreshDailyWeekly: () => void;
};

/**
 * Persistência do jogo: load inicial + save em troca de rota + save manual +
 * espelho opcional na nuvem.
 */
export function useGameSaveSync({
  pathname,
  items,
  quests,
  playerClass,
  character,
  isAuthenticated,
  setItems,
  setQuests,
  chooseClass,
  setCharacter,
  refreshDailyWeekly,
}: SaveSyncParams): void {
  const prevRouteRef = useRef(pathname);

  const itemsRefForSave = useLatestRef(items);
  const questsRefForSave = useLatestRef(quests);
  const playerClassRef = useLatestRef(playerClass);
  const characterRef = useLatestRef(character);
  const isAuthenticatedRef = useLatestRef(isAuthenticated);
  const locationPathRef = useLatestRef(pathname);

  const persistCurrentSave = useCallback(() => {
    const currentPath = locationPathRef.current;
    const skipRoutes = new Set(["/", "/home", "/tutorial", "/admin"]);
    const lastRoute =
      skipRoutes.has(currentPath) || currentPath.startsWith("/replay")
        ? (loadGame()?.lastRoute ?? "/jomasioEntrance")
        : currentPath;

    const data = {
      lastRoute,
      inventory: itemsRefForSave.current,
      quests: questsRefForSave.current,
      playerClass: playerClassRef.current,
      character: characterRef.current,
    };

    saveGame(data);
    if (isAuthenticatedRef.current) {
      void saveGameToCloud(data);
    }
  }, [
    locationPathRef,
    itemsRefForSave,
    questsRefForSave,
    playerClassRef,
    characterRef,
    isAuthenticatedRef,
  ]);

  // Save manual (menu de saves).
  useEffect(() => subscribeManualSave(persistCurrentSave), [persistCurrentSave]);

  // Save on route change (preserva comportamento anterior).
  useEffect(() => {
    if (prevRouteRef.current === pathname) return;
    prevRouteRef.current = pathname;
    persistCurrentSave();
  }, [
    pathname,
    items,
    quests,
    playerClass,
    character,
    isAuthenticated,
    persistCurrentSave,
  ]);

  const chooseClassRef = useLatestRef(chooseClass);
  const setCharacterRef = useLatestRef(setCharacter);
  const setItemsRef = useLatestRef(setItems);
  const setQuestsRef = useLatestRef(setQuests);
  const refreshDailyWeeklyRef = useLatestRef(refreshDailyWeekly);

  useEffect(() => {
    const save = loadGame();

    if (save) {
      setItemsRef.current(save.inventory);
      setQuestsRef.current(save.quests);
    }

    refreshDailyWeeklyRef.current();

    if (!save) return;

    if (save.playerClass) {
      chooseClassRef.current(save.playerClass);
    }

    if (save.character && isCharacter(save.character)) {
      setCharacterRef.current(save.character);
    }
  }, [
    chooseClassRef,
    refreshDailyWeeklyRef,
    setCharacterRef,
    setItemsRef,
    setQuestsRef,
  ]);
}
