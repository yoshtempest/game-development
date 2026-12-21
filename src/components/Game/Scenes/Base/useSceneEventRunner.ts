import { useCallback, useEffect, useRef } from "react";
import { useLocation } from "react-router";

import { usePlayer } from "@/contexts/PlayerContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";
import { useFlags } from "@/contexts/FlagContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { useQuestActions } from "@/hooks/quest/useQuestActions";
import { useTombstones } from "@/contexts/Item/TombstoneContext";
import { SceneEventService } from "@/services/engine/sceneEventService";
import { QUESTS } from "@/data/quests";
import { ITEMS } from "@/data/items";
import type { SceneBaseProps } from "./types";

/**
 * Cria, executa e descarta o `SceneEventService` do `onFinish` da cena.
 * O serviço é recriado a cada execução e descartado no unmount para não deixar
 * timers/áudio presos ao sair da cena.
 */
export function useSceneEventRunner() {
  const { navigateWithFade } = useTransitionCtx();
  const location = useLocation();
  const { player } = usePlayer();
  const { quests } = useQuests();
  const { hasFlag } = useFlags();
  const { hasItem, addItem, removeItem, giveItem, npcGiveItem } =
    useInventory();
  const { giveQuest, progressQuest } = useQuestActions();
  const { prepareTombstoneSpawn } = useTombstones();

  const sceneEventServiceRef = useRef<SceneEventService | null>(null);

  useEffect(() => {
    return () => {
      sceneEventServiceRef.current?.dispose();
      sceneEventServiceRef.current = null;
    };
  }, []);

  return useCallback(
    (
      scene: SceneConfig,
      onFinishExtra?: SceneBaseProps["onFinishExtra"],
    ) => {
      const extra = onFinishExtra?.({
        navigate: navigateWithFade,
        location,
      });

      sceneEventServiceRef.current?.dispose();
      sceneEventServiceRef.current = new SceneEventService({
        ...extra,
        navigate: navigateWithFade,
        location,
        hasQuest: (questId) => quests.some((q) => q.id === questId),
        hasFlag,
        hasItem,
        addItem: (itemId) => {
          const item = ITEMS[itemId];
          if (item) addItem(item);
        },
        removeItem: (itemId) => {
          removeItem(itemId);
        },
        giveQuest: (questId) => {
          const quest = QUESTS[questId];
          if (!quest) return;

          giveQuest(quest);
        },
        giveItem: (itemId, npcName) => {
          const item = ITEMS[itemId];
          if (item) giveItem(itemId, npcName);
        },
        npcGiveItem: (itemId, npcName, npcImage) => {
          const item = ITEMS[itemId];
          if (item) npcGiveItem(itemId, npcName, npcImage);
        },
        progressQuest,
        prepareTombstoneSpawn: (locationId: string) => {
          prepareTombstoneSpawn({
            gridX: player.gridX,
            gridY: player.gridY,
            direction: player.direction,
            locationId,
          });
        },
      });
      sceneEventServiceRef.current.run(scene.events);
    },
    [
      navigateWithFade,
      location,
      quests,
      hasFlag,
      hasItem,
      addItem,
      removeItem,
      giveQuest,
      giveItem,
      npcGiveItem,
      progressQuest,
      prepareTombstoneSpawn,
      player.gridX,
      player.gridY,
      player.direction,
    ],
  );
}
