import {
  useCallback,
  useMemo,
  type Dispatch,
  type SetStateAction,
} from "react";

import type {
  Equipment,
  EquippedItemInfo,
} from "@/utils/types/player/equipment";
import { getEquipmentById } from "@/data/equipment";
import {
  getCharacterData,
  colKey,
  type CharacterEquipmentData,
} from "@/data/equipment/storage";
import {
  equipItem,
  unequipItem,
  unequipAccessoryAt,
  addDrop as addDropOp,
  enchantWithCard as enchantWithCardOp,
  fusePets as fusePetsOp,
  upgradeProfessionWeapon as upgradeProfessionWeaponOp,
} from "@/gameRules/equipment/operations";
import { withEquipmentCards } from "@/data/equipment/cards";
import type {
  ProfessionWeaponConfig,
  ProfessionWeaponTierId,
} from "@/data/professions/weapons";

import {
  computeTotalBonus,
  sumItemQuantity,
} from "./equipmentHelpers";

type AllDataMap = Record<string, CharacterEquipmentData>;
type SetAllData = Dispatch<SetStateAction<AllDataMap>>;

/** Seletores derivados do equipamento de todos os personagens. */
export function useEquipmentSelectors(allData: AllDataMap) {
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
      const { equipped, cards } = getCharacterData(allData, character);
      return withEquipmentCards(equipped, cards)[slot];
    },
    [allData],
  );

  const getEquippedAccessories = useCallback(
    (character: CharacterId): EquippedItemInfo[] => {
      const { equipped, cards } = getCharacterData(allData, character);
      return withEquipmentCards(equipped, cards).accessories;
    },
    [allData],
  );

  const getTotalBonus = useCallback(
    (character: CharacterId) =>
      computeTotalBonus(getCharacterData(allData, character)),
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

  const isPetOwned = useCallback(
    (character: CharacterId, id: EquipmentId): boolean => {
      const data = getCharacterData(allData, character);
      if (getQuantityTotal(character, id) > 0) return true;
      return data.equipped.pet?.id === id;
    },
    [allData, getQuantityTotal],
  );

  return useMemo(
    () => ({
      getEquippedItem,
      getEquippedInfo,
      getEquippedAccessories,
      getTotalBonus,
      getCollection,
      getQuantityTotal,
      getQuantity,
      isOwned,
      isPetOwned,
    }),
    [
      getEquippedItem,
      getEquippedInfo,
      getEquippedAccessories,
      getTotalBonus,
      getCollection,
      getQuantityTotal,
      getQuantity,
      isOwned,
      isPetOwned,
    ],
  );
}

type ActionParams = {
  allData: AllDataMap;
  setAllData: SetAllData;
  playSound: (sound: "equip" | "unequip") => void;
  isPetOwned: (character: CharacterId, id: EquipmentId) => boolean;
  setNewlyUnlockedPetIds: (
    updater: (prev: string[]) => string[],
  ) => void;
};

/** Mutações de equipamento, drops, fusão de pets e arma de profissão. */
export function useEquipmentActions({
  allData,
  setAllData,
  playSound,
  isPetOwned,
  setNewlyUnlockedPetIds,
}: ActionParams) {
  const equip = useCallback(
    (character: CharacterId, id: EquipmentId, enhance: number = 0) => {
      playSound("equip");
      setAllData((prev) => {
        const next = equipItem(prev, character, id, enhance);
        return next ?? prev;
      });
    },
    [playSound, setAllData],
  );

  const unequip = useCallback(
    (character: CharacterId, slot: EquipmentSlot) => {
      playSound("unequip");
      setAllData((prev) => {
        const next = unequipItem(prev, character, slot);
        return next ?? prev;
      });
    },
    [playSound, setAllData],
  );

  const unequipAccessoryAtIndex = useCallback(
    (character: CharacterId, index: number) => {
      playSound("unequip");
      setAllData((prev) => {
        const next = unequipAccessoryAt(prev, character, index);
        return next ?? prev;
      });
    },
    [playSound, setAllData],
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
    [isPetOwned, setAllData, setNewlyUnlockedPetIds],
  );

  const fusePets = useCallback(
    (character: CharacterId, petId: EquipmentId, stars: number): boolean => {
      const next = fusePetsOp(allData, character, petId, stars);
      if (!next) return false;
      setAllData(next);
      return true;
    },
    [allData, setAllData],
  );

  const enchantWithCard = useCallback(
    (character: CharacterId, id: EquipmentId, cardNpc: string): boolean => {
      const next = enchantWithCardOp(allData, character, id, cardNpc);
      if (!next) return false;
      setAllData(next);
      return true;
    },
    [allData, setAllData],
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
    [allData, setAllData],
  );

  return useMemo(
    () => ({
      equip,
      unequip,
      unequipAccessoryAtIndex,
      addDrop,
      fusePets,
      enchantWithCard,
      upgradeProfessionWeapon,
    }),
    [
      equip,
      unequip,
      unequipAccessoryAtIndex,
      addDrop,
      fusePets,
      enchantWithCard,
      upgradeProfessionWeapon,
    ],
  );
}
