import { useCallback, useMemo, useState } from "react";
import { useLocation } from "react-router";

import { createCafeteria } from "@/interactions/cafeteria";
import { CAFETERIA_FRIDGE, CAFETERIA_STOVE } from "@/data/containers";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useQuestActions } from "@/hooks/quest/useQuestActions";
import { useFlags } from "@/contexts/FlagContext";
import { useGroundItems } from "@/contexts/Item/GroundItemContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useContainer } from "@/hooks/container/useContainer";

/**
 * Contêineres (geladeira/fogão), drop do prato e mapa de interações da
 * cafeteria. Fica fora da feature para a cena cuidar só da composição.
 */
export function useCafeteriaInteractions() {
  const { addItem, hasItem, removeItem, giveItem, npcGiveItem } =
    useInventory();
  const { progressQuest } = useQuestActions();
  const { setFlag } = useFlags();
  const { addLoot } = useGroundItems();
  const { player } = usePlayer();
  const location = useLocation();

  const [popup, setPopup] = useState<string | null>(null);

  const fridge = useContainer({
    storageKey: CAFETERIA_FRIDGE.storageKey,
    defaultSlots: CAFETERIA_FRIDGE.defaultSlots,
    size: CAFETERIA_FRIDGE.size,
    cols: CAFETERIA_FRIDGE.cols,
    onPickup: (_index, slot) => {
      addItem(slot, { showToast: true });
      setFlag("picked_sausage");
      progressQuest("go_cafeteria", 1);
      return true;
    },
  });

  const stove = useContainer({
    storageKey: CAFETERIA_STOVE.storageKey,
    defaultSlots: CAFETERIA_STOVE.defaultSlots,
    size: CAFETERIA_STOVE.size,
    cols: CAFETERIA_STOVE.cols,
    respawn: CAFETERIA_STOVE.respawn,
    onPickup: (_index, slot) => {
      addItem(slot, { showToast: true });
      setFlag("picked_food_plate");
      progressQuest("go_cafeteria", 1);
      return true;
    },
  });

  // Interação para dropar foodPlate no chão
  const dropFoodPlate = useCallback(() => {
    if (!hasItem("foodPlate")) {
      setPopup("Você não tem prato de comida para deixar no chão.");
      return;
    }
    removeItem("foodPlate", 1);
    const locationId = location.pathname ?? "cafeteria";
    addLoot(locationId, Math.floor(player.gridX), Math.floor(player.gridY), [
      { id: "foodPlate", qty: 1, droppedAt: Date.now() },
    ]);
    setPopup(
      "Você deixou o prato de comida no chão. Cuidado para não estragar!",
    );
  }, [
    hasItem,
    removeItem,
    addLoot,
    player.gridX,
    player.gridY,
    location.pathname,
  ]);

  const interactions = useMemo(
    () =>
      createCafeteria({
        hasItem,
        addItem,
        removeItem,
        giveItem,
        npcGiveItem,
        setPopup,
        progressQuest,
        openContainer: (container?: string) => {
          if (container === "fridge") {
            fridge.open();
            return;
          }
          if (container === "stove") {
            stove.open();
            return;
          }
        },
        dropFoodPlate,
      }),
    [
      addItem,
      hasItem,
      removeItem,
      giveItem,
      npcGiveItem,
      progressQuest,
      fridge,
      stove,
      dropFoodPlate,
    ],
  );
  return { popup, setPopup, fridge, stove, interactions };
}
