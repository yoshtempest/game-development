import { PET_DROPS } from "@/data/characters/pets/petDrops";
import { EQUIPMENT_LIST, type EquipmentId } from "@/data/equipment";
import { PETS } from "@/data/equipment/pets";
import { ITEMS } from "@/data/items";
import { YVEL_WEAPONS } from "@/data/characters/yvel/yvelWeapons";
import { petFallbackImagePath } from "@/utils/character/petVisuals";
import { NPC_LOCATIONS } from "./npcLocations";
import { ALL_ADMIN_QUESTS } from "./questCatalog";
import { CHARACTERS } from "@/data/options/characters";

export type Tab = "items" | "equipment" | "pets" | "npcs" | "quests" | "characters" | "yvelWeapons";

export type AdminItem = {
  id: ItemId;
  name: string;
  description: string;
  image?: string;
  type: string;
};

export type AdminEquipment = {
  id: EquipmentId;
  name: string;
  slot: EquipmentSlot;
  rank: EquipmentRank;
};

export type AdminPet = {
  id: EquipmentId;
  name: string;
  rank: EquipmentRank;
  /** Pasta do sprite em `public/assets/npcs/pets/`. */
  npcType: string;
  image: string;
};

export type Feedback = {
  kind: "success" | "error";
  text: string;
};

/** Rótulos curtos para o tipo cru do item (usado só como pista visual). */
export const TYPE_LABELS: Record<string, string> = {
  none: "Diverso",
  chest: "Baú",
  key: "Chave",
  teleport: "Teleporte",
  map: "Mapa",
  consumable: "Consumível",
  food: "Comida",
  material: "Material",
  card: "Carta",
  equipable: "Equipável",
};

/**
 * Todos os itens de `ITEMS` já vêm com `id` resolvido e ordenados por nome.
 * A lista é montada uma vez no módulo: o catálogo é estático e não depende de
 * estado do jogador.
 */
export const ALL_ITEMS: AdminItem[] = (Object.keys(ITEMS) as ItemId[])
  .map((id) => {
    const item = ITEMS[id];
    return {
      id,
      name: item.name,
      description: item.description,
      image: item.image,
      type: item.type,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

/**
 * Equipamentos moram em outro registro (`EQUIPMENT_LIST`, chave própria de
 * storage), por isso não aparecem em `ITEMS`. Pets também são equipamentos no
 * storage, mas ganharam aba própria — aqui ficam só arma/armadura/acessório/
 * bolsa para as duas listas não se repetirem.
 */
export const ALL_EQUIPMENT: AdminEquipment[] = EQUIPMENT_LIST.filter(
  (entry) => entry.slot !== "pet",
)
  .map((entry) => ({
    id: entry.id,
    name: entry.name,
    slot: entry.slot,
    rank: entry.rank,
  }))
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

/**
 * Pets são `PETS` (slot `pet`), mas o sprite não fica no id do equipamento:
 * `PET_DROPS` resolve o nome da pasta em `public/assets/npcs/pets/` e o
 * fallback remove o prefixo `pet_` para os que ainda não têm entrada de drop.
 */
export const ALL_PETS: AdminPet[] = PETS.map((pet) => {
  const npcType = PET_DROPS[pet.id]?.npcType ?? pet.id.replace("pet_", "");
  return {
    id: pet.id,
    name: pet.name,
    rank: pet.rank,
    npcType,
    image: petFallbackImagePath(npcType),
  };
}).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

/** Tamanho de cada catálogo, usado nas abas e no toolbar. */
export const CATALOG_COUNTS: Record<Tab, number> = {
  items: ALL_ITEMS.length,
  equipment: ALL_EQUIPMENT.length,
  pets: ALL_PETS.length,
  npcs: NPC_LOCATIONS.length,
  quests: ALL_ADMIN_QUESTS.length,
  characters: CHARACTERS.length,
  yvelWeapons: YVEL_WEAPONS.length,
};

/** Rótulo do contador de resultados, singular e plural por aba. */
export const RESULT_LABELS: Record<Tab, readonly [string, string]> = {
  items: ["item", "itens"],
  equipment: ["equipamento", "equipamentos"],
  pets: ["pet", "pets"],
  npcs: ["NPC", "NPCs"],
  quests: ["missão", "missões"],
  characters: ["personagem", "personagens"],
  yvelWeapons: ["arma", "armas"],
};

/** Busca sem acento e sem caixa: "pocao" encontra "Poção". */
export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
