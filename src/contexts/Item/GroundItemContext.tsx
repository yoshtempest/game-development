import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { GROUND_ITEMS_KEY } from "@/data/storageKeys";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";

import type { GroundItemContextType } from "./groundItemTypes";
import {
  clearLocationLoot,
  decrementLootItem,
  lootKey,
  mergeLoot,
  omitLootKey,
  SPOIL_CHECK_INTERVAL_MS,
  spoilOldFood,
  stampOldFoodPlates,
  withFoodPlateTimestamps,
} from "./groundItemHelpers";

const GroundItemContext = createContext<GroundItemContextType | null>(null);

export function GroundItemProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useCompressedStorage<GroundItemsSaveData>(
    GROUND_ITEMS_KEY,
    {},
  );

  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    setData((prev) => stampOldFoodPlates(prev));
  }, [setData]);

  const [currentLocationId, setCurrentLocationId] = useState<string | null>(
    null,
  );

  // Spoilage check: converte foodPlate para spoiledFoodPlate após 1 minuto no chão
  useEffect(() => {
    const checkSpoilage = () => {
      setData((prev) => spoilOldFood(prev));
    };

    const interval = setInterval(checkSpoilage, SPOIL_CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [setData]);

  const addLoot = useCallback(
    (locationId: string, x: number, y: number, items: GroundItem[]) => {
      const key = lootKey(locationId, x, y);
      const itemsWithTimestamp = withFoodPlateTimestamps(items);

      setData((prev) =>
        mergeLoot(
          prev,
          key,
          locationId,
          x,
          y,
          itemsWithTimestamp,
        ),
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

  const value = useMemo(
    () => ({
      addLoot,
      removeItem,
      collectAll,
      getLootAt,
      clearAll,
      currentLocationId,
      setCurrentLocationId,
    }),
    [
      addLoot,
      removeItem,
      collectAll,
      getLootAt,
      clearAll,
      currentLocationId,
      setCurrentLocationId,
    ],
  );

  return (
    <GroundItemContext.Provider value={value}>
      {children}
    </GroundItemContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGroundItems() {
  const ctx = useContext(GroundItemContext);
  if (!ctx) throw new Error("useGroundItems precisa do GroundItemProvider");
  return ctx;
}
