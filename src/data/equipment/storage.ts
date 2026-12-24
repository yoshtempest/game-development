import type { EquippedItems } from "@/utils/types/player/equipment";
import { saveCompressed, loadCompressed } from "@/services/save/storageService";
import { slotKey } from "@/services/save/slotManager";
import { createEmptyEquipped } from "@/data/equipment/definitions";
import { withEquipmentCards } from "./cards";
import {
  migrateAllData,
  createEmptyAllData,
  normalizePets,
  createEmptyCharacterData,
} from "./storageMigration";
import type { CharacterEquipmentData } from "./storageMigration";

export type { CharacterEquipmentData } from "./storageMigration";
export { colKey } from "./storageMigration";

const EQUIP_KEY = "jomasio_equipment";

export function loadAllData(): Record<string, CharacterEquipmentData> {
  try {
    const parsed = loadCompressed<Record<string, unknown>>(slotKey(EQUIP_KEY));
    if (!parsed) return createEmptyAllData();
    if (typeof parsed !== "object") return createEmptyAllData();
    const firstVal = Object.values(parsed)[0];
    if (firstVal && typeof firstVal === "object" && "equipped" in firstVal) {
      const equipped = (firstVal as Record<string, unknown>).equipped;
      if (equipped && typeof equipped === "object") {
        const sample = Object.values(equipped as Record<string, unknown>)[0];
        if (typeof sample === "string" || sample === null) {
          return migrateAllData(parsed);
        }
      }
    }
    const data = parsed as Record<string, CharacterEquipmentData>;
    for (const charData of Object.values(data)) {
      if (charData?.equipped && !Array.isArray(charData.equipped.accessories)) {
        charData.equipped.accessories = [];
      }
    }
    for (const key of Object.keys(data)) {
      const charData = data[key];
      if (charData) data[key] = normalizePets(charData);
    }
    return data;
  } catch {
    return createEmptyAllData();
  }
}

export function saveAllData(
  allData: Record<string, CharacterEquipmentData>,
): void {
  saveCompressed(slotKey(EQUIP_KEY), allData);
  // Quem escreve é este módulo; invalidar aqui cobre toda troca de equipamento.
  equippedCache = null;
}

/**
 * Cache de leitura do equipamento.
 *
 * `loadEquipped` roda em hot path de batalha (`getHalfHealReduction`,
 * `getEquippedResistances` no corpo do `useSystem`, `getManaBonusFromEquipment`
 * por item no loop da mana) e cada chamada pagava LZString + `JSON.parse` +
 * migração. O cache vale enquanto ninguém grava — equipamento não muda no
 * meio de uma luta — e é invalidado por chave de slot para não sobreviver a
 * troca de save.
 */

/**
 * Cache de leitura do equipamento.
 *
 * `loadEquipped` roda em hot path de batalha (`getHalfHealReduction`,
 * `getEquippedResistances` no corpo do `useSystem`, `getManaBonusFromEquipment`
 * por item no loop da mana) e cada chamada pagava LZString + `JSON.parse` +
 * migração. O cache vale enquanto ninguém grava — equipamento não muda no
 * meio de uma luta — e é invalidado por chave de slot para não sobreviver a
 * troca de save.
 */
let equippedCache: Record<string, CharacterEquipmentData> | null = null;

let equippedCacheKey: string | null = null;

function loadAllDataCached(): Record<string, CharacterEquipmentData> {
  const key = slotKey(EQUIP_KEY);
  if (equippedCache === null || equippedCacheKey !== key) {
    equippedCache = loadAllData();
    equippedCacheKey = key;
  }
  return equippedCache;
}

export function loadEquipped(character: CharacterId): EquippedItems {
  try {
    const data = loadAllDataCached()[character];
    if (!data) return createEmptyEquipped();
    return withEquipmentCards(
      { ...data.equipped, accessories: [...data.equipped.accessories] },
      data.cards,
    );
  } catch {
    return createEmptyEquipped();
  }
}

export function getCharacterData(
  all: Record<string, CharacterEquipmentData>,
  character: CharacterId,
): CharacterEquipmentData {
  if (!all[character]) {
    all[character] = createEmptyCharacterData(character);
  }
  return all[character];
}

