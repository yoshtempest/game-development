import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { GROUND_ITEMS_KEY } from "@/data/storageKeys";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";

import type { GroundItemContextType } from "./groundItemTypes";
import { SPOIL_CHECK_INTERVAL_MS } from "./groundItemHelpers";
import { useGroundItemActions } from "./useGroundItemActions";

const GroundItemContext = createContext<GroundItemContextType | null>(null);

export function GroundItemProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useCompressedStorage<GroundItemsSaveData>(
    GROUND_ITEMS_KEY,
    {},
  );

  const {
    addLoot,
    removeItem,
    collectAll,
    getLootAt,
    clearAll,
    stampPlates,
    spoilFood,
  } = useGroundItemActions({ data, setData });

  useEffect(() => {
    stampPlates();
  }, [stampPlates]);

  const [currentLocationId, setCurrentLocationId] = useState<string | null>(
    null,
  );

  // Spoilage check: converte foodPlate para spoiledFoodPlate após 1 minuto no chão
  useEffect(() => {
    const interval = setInterval(spoilFood, SPOIL_CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [spoilFood]);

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
