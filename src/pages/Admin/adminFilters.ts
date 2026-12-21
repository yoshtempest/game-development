import type { InventoryItem } from "@/utils/types/player/inventory";

import { RANK_LABELS, SLOT_LABELS } from "@/data/equipment/definitions";
import { CHARACTERS } from "@/data/options/characters";
import {
  ALL_EQUIPMENT,
  ALL_ITEMS,
  ALL_PETS,
  normalize,
} from "./catalog";
import { NPC_LOCATIONS } from "./npcLocations";
import { ALL_ADMIN_QUESTS, type AdminQuestKind } from "./questCatalog";

/** Quantidade total de cada item na mochila, somando pilhas repetidas. */
export function buildOwnedItems(
  items: InventoryItem[],
): Map<ItemId, number> {
  const owned = new Map<ItemId, number>();
  for (const item of items) {
    owned.set(item.id, (owned.get(item.id) ?? 0) + (item.qty ?? 1));
  }
  return owned;
}

/**
 * Filtra os seis catálogos do painel pela mesma busca textual.
 * Mantido como função pura para o hook só memoizar o resultado do render.
 */
export function filterAdminCatalog(query: string, questKind: AdminQuestKind) {
  const term = normalize(query.trim());

  const filteredItems = !term
    ? ALL_ITEMS
    : ALL_ITEMS.filter(
        (item) =>
          normalize(item.name).includes(term) ||
          normalize(item.id).includes(term),
      );

  const filteredEquipment = !term
    ? ALL_EQUIPMENT
    : ALL_EQUIPMENT.filter(
        (equipment) =>
          normalize(equipment.name).includes(term) ||
          normalize(equipment.id).includes(term) ||
          normalize(SLOT_LABELS[equipment.slot]).includes(term),
      );

  const filteredPets = !term
    ? ALL_PETS
    : ALL_PETS.filter(
        (pet) =>
          normalize(pet.name).includes(term) ||
          normalize(pet.id).includes(term) ||
          normalize(pet.npcType).includes(term) ||
          normalize(RANK_LABELS[pet.rank]).includes(term),
      );

  const filteredNpcLocations = !term
    ? NPC_LOCATIONS
    : NPC_LOCATIONS.filter(
        (entry) =>
          normalize(entry.name).includes(term) ||
          normalize(entry.npcId).includes(term) ||
          normalize(entry.route).includes(term) ||
          normalize(entry.sceneId).includes(term),
      );

  const filteredQuests = ALL_ADMIN_QUESTS.filter((quest) => {
    if (questKind !== "all" && quest.kind !== questKind) return false;
    if (!term) return true;
    return (
      normalize(quest.name).includes(term) ||
      normalize(quest.id).includes(term) ||
      normalize(quest.description).includes(term) ||
      normalize(quest.progressType ?? "").includes(term)
    );
  });

  const filteredCharacters = !term
    ? CHARACTERS
    : CHARACTERS.filter(
        (c) =>
          normalize(c.name).includes(term) || normalize(c.image).includes(term),
      );

  return {
    filteredItems,
    filteredEquipment,
    filteredPets,
    filteredNpcLocations,
    filteredQuests,
    filteredCharacters,
  };
}
