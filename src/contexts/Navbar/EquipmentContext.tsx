import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import type {
  Equipment,
  EquippedItemInfo,
} from "@/utils/types/player/equipment";
import { getEquipmentById } from "@/data/equipment";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import {
  loadAllData,
  saveAllData,
  getCharacterData,
  colKey,
  type CharacterEquipmentData,
} from "@/data/equipment/storage";
import {
  equipItem,
  unequipItem,
  unequipAccessoryAt,
  addDrop as addDropOp,
  fusePets as fusePetsOp,
  upgradeProfessionWeapon as upgradeProfessionWeaponOp,
} from "@/gameRules/equipment/operations";
import type {
  ProfessionWeaponConfig,
  ProfessionWeaponTierId,
} from "@/data/professions/weapons";

import type { EquipmentContextType } from "./equipmentTypes";
import {
  computeTotalBonus,
  sumItemQuantity,
} from "./equipmentHelpers";

/* eslint-disable react-refresh/only-export-components */

const EquipmentContext = createContext<EquipmentContextType | null>(null);

export function EquipmentProvider({ children }: { children: ReactNode }) {
  const [allData, setAllData] = useState<
    Record<CharacterId, CharacterEquipmentData>
  >(() => loadAllData());

  useEffect(() => {
    saveAllData(allData);
  }, [allData]);

  const { playSound } = useSoundEffects();

  const [newlyUnlockedPetIds, setNewlyUnlockedPetIds] = useState<string[]>([]);

  const acknowledgePets = useCallback((ids: string[]) => {
    setNewlyUnlockedPetIds((prev) => prev.filter((id) => !ids.includes(id)));
  }, []);

  const getEquippedItem = useCallback(
    (character: CharacterId, slot: EquipmentSlot): Equipment | null => {
      const data = getCharacterData(allData, character);
      const info = data.equipped[slot];
      if (!info) return null;
      return getEquipmentById(info.id) ?? null;
    },
    [allData],
  );

  const getEquippedInfo = useCallback(
    (character: CharacterId, slot: EquipmentSlot): EquippedItemInfo | null => {
      return getCharacterData(allData, character).equipped[slot];
    },
    [allData],
  );

  const getEquippedAccessories = useCallback(
    (character: CharacterId): EquippedItemInfo[] => {
      return getCharacterData(allData, character).equipped.accessories;
    },
    [allData],
  );

  const getTotalBonus = useCallback(
    (character: CharacterId) => computeTotalBonus(getCharacterData(allData, character)),
    [allData],
  );

  const getCollection = useCallback(
    (character: CharacterId): Record<string, number> => {
      return getCharacterData(allData, character).collection;
    },
    [allData],
  );

  const getQuantityTotal = useCallback(
    (character: CharacterId, id: EquipmentId): number =>
      sumItemQuantity(getCharacterData(allData, character).collection, id),
    [allData],
  );

  const getQuantity = useCallback(
    (character: CharacterId, id: EquipmentId, enhance: number): number => {
      return (
        getCharacterData(allData, character).collection[colKey(id, enhance)] ??
        0
      );
    },
    [allData],
  );

  const isOwned = useCallback(
    (character: CharacterId, id: EquipmentId): boolean => {
      return getQuantityTotal(character, id) > 0;
    },
    [getQuantityTotal],
  );

  const equip = useCallback(
    (character: CharacterId, id: EquipmentId, enhance: number = 0) => {
      playSound("equip");
      setAllData((prev) => {
        const next = equipItem(prev, character, id, enhance);
        return next ?? prev;
      });
    },
    [playSound],
  );

  const unequip = useCallback(
    (character: CharacterId, slot: EquipmentSlot) => {
      playSound("unequip");
      setAllData((prev) => {
        const next = unequipItem(prev, character, slot);
        return next ?? prev;
      });
    },
    [playSound],
  );

  const unequipAccessoryAtIndex = useCallback(
    (character: CharacterId, index: number) => {
      playSound("unequip");
      setAllData((prev) => {
        const next = unequipAccessoryAt(prev, character, index);
        return next ?? prev;
      });
    },
    [playSound],
  );

  const isPetOwned = useCallback(
    (character: CharacterId, id: EquipmentId): boolean => {
      const data = getCharacterData(allData, character);
      if (getQuantityTotal(character, id) > 0) return true;
      return data.equipped.pet?.id === id;
    },
    [allData, getQuantityTotal],
  );

  const addDrop = useCallback(
    (character: CharacterId, id: EquipmentId, enhance: number = 0) => {
      const item = getEquipmentById(id);
      const wasOwnedAlready = isPetOwned(character, id);
      setAllData((prev) => addDropOp(prev, character, id, enhance));
      if (item?.slot === "pet" && !wasOwnedAlready) {
        setNewlyUnlockedPetIds((prev) =>
          prev.includes(id) ? prev : [...prev, id],
        );
      }
    },
    [isPetOwned],
  );

  const fusePets = useCallback(
    (character: CharacterId, petId: EquipmentId, stars: number): boolean => {
      const next = fusePetsOp(allData, character, petId, stars);
      if (!next) return false;
      setAllData(next);
      return true;
    },
    [allData],
  );

  const upgradeProfessionWeapon = useCallback(
    (
      character: CharacterId,
      config: ProfessionWeaponConfig,
      fromTier: ProfessionWeaponTierId,
      toTier: ProfessionWeaponTierId,
    ): boolean => {
      const next = upgradeProfessionWeaponOp(
        allData,
        character,
        config,
        fromTier,
        toTier,
      );
      if (!next) return false;
      setAllData(next);
      return true;
    },
    [allData],
  );

  const value = useMemo(
    () => ({
      equipmentRevision: allData,
      getEquippedItem,
      getEquippedInfo,
      getEquippedAccessories,
      getTotalBonus,
      getCollection,
      getQuantityTotal,
      getQuantity,
      isOwned,
      equip,
      unequip,
      unequipAccessoryAtIndex,
      addDrop,
      fusePets,
      upgradeProfessionWeapon,
      newlyUnlockedPetIds,
      acknowledgePets,
    }),
    [
      allData,
      getEquippedItem,
      getEquippedInfo,
      getEquippedAccessories,
      getTotalBonus,
      getCollection,
      getQuantityTotal,
      getQuantity,
      isOwned,
      equip,
      unequip,
      unequipAccessoryAtIndex,
      addDrop,
      fusePets,
      upgradeProfessionWeapon,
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
