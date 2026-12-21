import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import {
  loadAllData,
  saveAllData,
  type CharacterEquipmentData,
} from "@/data/equipment/storage";

import type { EquipmentContextType } from "./equipmentTypes";
import {
  useEquipmentActions,
  useEquipmentSelectors,
} from "./useEquipmentActions";

/* eslint-disable react-refresh/only-export-components */

const EquipmentContext = createContext<EquipmentContextType | null>(null);

export function EquipmentProvider({ children }: { children: ReactNode }) {
  const [allData, setAllData] = useState<
    Record<string, CharacterEquipmentData>
  >(() => loadAllData());

  useEffect(() => {
    saveAllData(allData);
  }, [allData]);

  const { playSound } = useSoundEffects();

  const [newlyUnlockedPetIds, setNewlyUnlockedPetIds] = useState<string[]>([]);

  const acknowledgePets = useCallback((ids: string[]) => {
    setNewlyUnlockedPetIds((prev) => prev.filter((id) => !ids.includes(id)));
  }, []);

  const selectors = useEquipmentSelectors(allData);

  const actions = useEquipmentActions({
    allData,
    setAllData,
    playSound,
    isPetOwned: selectors.isPetOwned,
    setNewlyUnlockedPetIds,
  });

  const value = useMemo(
    () => ({
      equipmentRevision: allData,
      ...selectors,
      ...actions,
      newlyUnlockedPetIds,
      acknowledgePets,
    }),
    [
      allData,
      selectors,
      actions,
      newlyUnlockedPetIds,
      acknowledgePets,
    ],
  );

  return (
    <EquipmentContext.Provider value={value}>
      {children}
    </EquipmentContext.Provider>
  );
}

export function useEquipment() {
  const ctx = useContext(EquipmentContext);
  if (!ctx) throw new Error("useEquipment precisa do EquipmentProvider");
  return ctx;
}
