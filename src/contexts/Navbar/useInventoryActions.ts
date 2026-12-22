import {
  useCallback,
  useMemo,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";

import type {
  AddItemOptions,
  InventoryItem,
} from "@/utils/types/player/inventory";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useToast } from "@/contexts/ToastContext";
import { useQueuedSounds } from "@/hooks/audio/useQueuedSounds";
import { InventoryService } from "@/services/inventory";
import {
  buildGiveItemToast,
  buildNpcGiveItemToast,
  buildPickupToast,
} from "./inventoryHelpers";

type Params = {
  items: InventoryItem[];
  setItems: Dispatch<SetStateAction<InventoryItem[]>>;
  maxSlots: number;
};

/**
 * Ações da mochila. O ref carrega o array mais recente para que chamadas
 * encadeadas no mesmo tick enxerguem umas às outras e para a regra rodar
 * fora do updater (updater puro — StrictMode reexecuta em dev).
 */
export function useInventoryActions({ items, setItems, maxSlots }: Params) {
  const { playSound } = useSoundEffects();
  const { showToast } = useToast();

  const inventoryService = useMemo(
    () => new InventoryService(maxSlots),
    [maxSlots],
  );

  const latestItemsRef = useRef(items);
  latestItemsRef.current = items;

  const { pushIf } = useQueuedSounds(playSound, items);

  const commit = useCallback(
    (next: InventoryItem[], sound: SoundId | null) => {
      latestItemsRef.current = next;
      pushIf(sound);
      setItems(next);
    },
    [setItems, pushIf],
  );

  const addItem = useCallback(
    (item: InventoryItem, options?: AddItemOptions): boolean => {
      const result = inventoryService.addItem(latestItemsRef.current, item);
      commit(result.items, result.sound);

      // Toast fora do updater, só quando o item realmente entrou (mochila
      // cheia não notifica). Só coleta no explore liga a flag — ver
      // AddItemOptions.
      if (options?.showToast && result.added) {
        const toast = buildPickupToast(item.id, item.qty ?? 1);
        if (toast) showToast(toast);
      }

      return result.added;
    },
    [inventoryService, commit, showToast],
  );

  const removeItem = useCallback(
    (id: ItemId, qty = 1) => {
      const result = inventoryService.removeItem(
        latestItemsRef.current,
        id,
        qty,
      );
      commit(result.items, result.sound);
    },
    [inventoryService, commit],
  );

  /** Entrega item a NPC: remove do inventário e exibe toast. */
  const giveItem = useCallback(
    (id: ItemId, npcName = "um NPC", qty = 1) => {
      const result = inventoryService.removeItem(
        latestItemsRef.current,
        id,
        qty,
      );
      commit(result.items, result.sound);
      if (result.removed) {
        const toast = buildGiveItemToast(id, npcName);
        if (toast) showToast(toast);
      }
    },
    [inventoryService, commit, showToast],
  );

  /** NPC entrega item ao jogador: adiciona ao inventário e exibe toast. */
  const npcGiveItem = useCallback(
    (itemId: ItemId, npcName: string, npcImage?: string) => {
      const result = inventoryService.addItem(latestItemsRef.current, {
        id: itemId,
      });
      commit(result.items, result.sound);
      if (result.added) {
        const toast = buildNpcGiveItemToast(itemId, npcName, npcImage);
        if (toast) showToast(toast);
      }
    },
    [inventoryService, commit, showToast],
  );

  const hasItem = useCallback(
    (id: ItemId) => items.some((item) => item.id === id),
    [items],
  );

  const hasSpaceFor = useCallback(
    (incoming: InventoryItem[]) =>
      inventoryService.hasSpaceFor(items, incoming),
    [inventoryService, items],
  );

  return useMemo(
    () => ({
      addItem,
      removeItem,
      giveItem,
      npcGiveItem,
      hasItem,
      hasSpaceFor,
    }),
    [addItem, removeItem, giveItem, npcGiveItem, hasItem, hasSpaceFor],
  );
}
