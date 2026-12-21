import {
  useCallback,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";

import {
  clearLocationLoot,
  decrementLootItem,
  lootKey,
  mergeLoot,
  omitLootKey,
  spoilOldFood,
  stampOldFoodPlates,
  withFoodPlateTimestamps,
} from "./groundItemHelpers";

type Params = {
  data: GroundItemsSaveData;
  setData: Dispatch<SetStateAction<GroundItemsSaveData>>;
};

/**
 * Ações do chão (adicionar/remover/coletar/limpar) e higienização dos pratos.
 * O ref guarda o estado mais recente para `collectAll` ler sem depender do
 * render e para o tick de estrago rodar fora do updater.
 */
export function useGroundItemActions({ data, setData }: Params) {
  const dataRef = useRef(data);
  dataRef.current = data;

  const addLoot = useCallback(
    (locationId: string, x: number, y: number, items: GroundItem[]) => {
      const key = lootKey(locationId, x, y);
      const itemsWithTimestamp = withFoodPlateTimestamps(items);

      setData((prev) =>
        mergeLoot(prev, key, locationId, x, y, itemsWithTimestamp),
      );
    },
    [setData],
  );

  const removeItem = useCallback(
    (locationId: string, x: number, y: number, itemId: ItemId) => {
      const key = lootKey(locationId, x, y);
      setData((prev) => decrementLootItem(prev, key, itemId));
    },
    [setData],
  );

  const collectAll = useCallback(
    (locationId: string, x: number, y: number): GroundItem[] => {
      const key = lootKey(locationId, x, y);
      const loot = dataRef.current[key];
      if (!loot) return [];
      setData((prev) => omitLootKey(prev, key));
      return loot.items.map((item) => ({ ...item }));
    },
    [setData],
  );

  const getLootAt = useCallback(
    (locationId: string): GroundLoot[] => {
      return Object.values(data).filter(
        (loot) => loot.locationId === locationId,
      );
    },
    [data],
  );

  const clearAll = useCallback(
    (locationId: string) => {
      setData((prev) => clearLocationLoot(prev, locationId));
    },
    [setData],
  );

  const stampPlates = useCallback(() => {
    setData((prev) => stampOldFoodPlates(prev));
  }, [setData]);

  const spoilFood = useCallback(() => {
    setData((prev) => spoilOldFood(prev));
  }, [setData]);

  return {
    addLoot,
    removeItem,
    collectAll,
    getLootAt,
    clearAll,
    stampPlates,
    spoilFood,
  };
}
