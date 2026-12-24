import type {
  EquippedItems,
  EquippedItemInfo,
} from "@/utils/types/player/equipment";
import {
  createEmptyEquipped,
  EQUIPMENT_SLOTS,
} from "@/data/equipment/definitions";
import type { EquipmentCards } from "./cards";
import { isEquipmentId } from "@/data/equipment";
import { PET_CLASS } from "@/data/characters/pets/petProgress";

export type CharacterEquipmentData = {
  equipped: EquippedItems;
  collection: Record<string, number>;
  /** Carta gravada em cada peça (issue #56). Save antigo não tem. */
  cards?: EquipmentCards;
};

export function colKey(id: string, enhance: number): string {
  return `${id}+${enhance}`;
}

export function normalizePets(data: CharacterEquipmentData): CharacterEquipmentData {
  const collection: Record<string, number> = {};
  for (const [key, qty] of Object.entries(data.collection)) {
    const i = key.lastIndexOf("+");
    const id = i > 0 ? key.slice(0, i) : key;
    if (PET_CLASS[id]) {
      const baseKey = colKey(id, 0);
      collection[baseKey] = (collection[baseKey] ?? 0) + qty;
    } else {
      collection[key] = qty;
    }
  }

  const equipped = { ...data.equipped };
  if (equipped.pet && PET_CLASS[equipped.pet.id]) {
    equipped.pet = { id: equipped.pet.id, enhance: 0 };
  }

  return { ...data, equipped, collection };
}

export function migrateEquipped(slot: unknown): EquippedItemInfo | null {
  let rawId = "";
  let enhance = 0;
  if (typeof slot === "string") {
    rawId = slot;
  } else if (typeof slot === "object" && slot !== null) {
    const s = slot as Record<string, unknown>;
    const raw = s.id;
    rawId = typeof raw === "string" ? raw : "";
    enhance = typeof s.enhance === "number" ? s.enhance : 0;
  }
  // Fronteira localStorage: descarta ids que não existem mais no banco.
  if (!isEquipmentId(rawId)) return null;
  return { id: rawId, enhance };
}

export function createEmptyCharacterData(character?: string): CharacterEquipmentData {
  const equipped = createEmptyEquipped();
  const collection: Record<string, number> = {};

  if (character === "marshadow") {
    equipped.weapon = { id: "weapon_espada_ferro", enhance: 0 };
    collection[colKey("weapon_espada_ferro", 0)] = 1;
  }

  return { equipped, collection };
}

export function migrateAllData(
  raw: Record<string, unknown>,
): Record<string, CharacterEquipmentData> {
  const result: Record<string, CharacterEquipmentData> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (!val || typeof val !== "object") continue;
    const d = val as Record<string, unknown>;
    const equipped = createEmptyEquipped();
    const rawEquip = d.equipped as Record<string, unknown> | undefined;
    if (rawEquip) {
      for (const s of EQUIPMENT_SLOTS) {
        equipped[s] = migrateEquipped(rawEquip[s]);
      }
      if (Array.isArray(rawEquip.accessories)) {
        equipped.accessories = rawEquip.accessories
          .map((a: unknown) => migrateEquipped(a))
          .filter((a): a is EquippedItemInfo => a !== null);
      }
    }
    const collection: Record<string, number> = {};
    const rawCol = d.collection as Record<string, number> | undefined;
    if (rawCol) {
      for (const [k, qty] of Object.entries(rawCol)) {
        if (qty > 0) {
          if (k.includes("+")) {
            collection[k] = qty;
          } else {
            collection[colKey(k, 0)] = qty;
          }
        }
      }
    }
    result[key] = normalizePets({ equipped, collection });
  }
  return result;
}

export function createEmptyAllData(): Record<string, CharacterEquipmentData> {
  return {};
}

