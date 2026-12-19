import {
  CHEST_DROP_CHANCE,
  KEY_DROP_CHANCE,
} from "@/data/battle/drops";
import { ITEMS } from "@/data/items";
import {
  rollEquipmentDrops,
  rollMaterialDrops,
  rollChestDrop,
  rollKeyDrop,
  rollPetDrop,
  rollNpcCardDrop,
} from "./drops";
import { getMahoragaDharmaDrop } from "@/gameRules/battle/loot/mahoragaDrop";
import { rollMultiple, mergeItemDrop } from "./helpers";
import type { InventoryItem } from "@/utils/types/player/inventory";

/**
 * Coletores de drop da vitória. São funções puras sobre os parâmetros recebidos
 * (as concessões ao inventário passam por callbacks), para que o hook de
 * recompensas só coordene contexto e chame estas funções.
 */

type AddDrop = (
  character: CharacterId,
  id: EquipmentId,
  enhance?: number,
) => void;
type AddItem = (item: InventoryItem) => boolean;

type CollectorDeps = {
  npcClass: NPCClass;
  npcType: string;
  character: CharacterId;
  dropRolls: number;
  luckBonus: number;
  petDropBonus: number;
  inventoryItems: InventoryItem[];
};

export function collectEquipmentDrops(
  deps: CollectorDeps,
  grantAddDrop: AddDrop,
): EquipmentDropInfo[] {
  const { npcClass, character, dropRolls, luckBonus } = deps;
  const equipmentDrops: EquipmentDropInfo[] = rollMultiple(
    () => rollEquipmentDrops(npcClass, grantAddDrop, character, luckBonus),
    dropRolls,
  ).flat();

  if (Math.random() < luckBonus) {
    equipmentDrops.push(
      ...rollEquipmentDrops(npcClass, grantAddDrop, character, 0),
    );
  }

  return equipmentDrops;
}

export function collectMaterialDrops(
  deps: CollectorDeps,
  grantAddItem: AddItem,
): ItemDropInfo[] {
  const { npcClass, npcType, dropRolls } = deps;
  const itemDrops: ItemDropInfo[] = [];

  for (const drop of rollMultiple(
    () => rollMaterialDrops(npcClass, npcType, grantAddItem),
    dropRolls,
  ).flat()) {
    mergeItemDrop(itemDrops, drop);
  }

  return itemDrops;
}

export function collectChestAndKeyDrops(
  deps: CollectorDeps,
  grantAddItem: AddItem,
): { chestDrop: ChestKeyDropInfo | null; keyDrop: ChestKeyDropInfo | null } {
  const { npcClass, dropRolls } = deps;
  let chestDrop: ChestKeyDropInfo | null = null;
  let keyDrop: ChestKeyDropInfo | null = null;

  rollMultiple(() => {
    if (!chestDrop) {
      chestDrop = rollChestDrop(
        npcClass,
        grantAddItem,
        CHEST_DROP_CHANCE[npcClass],
      );
    }
    if (!keyDrop) {
      keyDrop = rollKeyDrop(
        npcClass,
        grantAddItem,
        KEY_DROP_CHANCE[npcClass],
      );
    }
    return null;
  }, dropRolls);

  return { chestDrop, keyDrop };
}

export function collectPetDrop(
  deps: CollectorDeps,
  grantAddDrop: AddDrop,
): EquipmentDropInfo | null {
  const { npcType, character, dropRolls, petDropBonus } = deps;
  let petDrop: EquipmentDropInfo | null = null;

  rollMultiple(() => {
    if (!petDrop)
      petDrop = rollPetDrop(npcType, grantAddDrop, character, petDropBonus);
    return petDrop;
  }, dropRolls);

  return petDrop;
}

export function collectCardDrop(
  deps: CollectorDeps,
  grantAddItem: AddItem,
): ItemDropInfo | null {
  const { npcType, dropRolls } = deps;
  let cardDrop: ItemDropInfo | null = null;

  rollMultiple(() => {
    if (!cardDrop) cardDrop = rollNpcCardDrop(npcType, grantAddItem);
    return cardDrop;
  }, dropRolls);

  return cardDrop;
}

/**
 * Drop garantido do Mahoraga (esfera do Dharma → leme). Fica fora do
 * `rollMultiple` de propósito: a issue pede **um** drop por vitória com 100%
 * de chance, então bônus de rolagem extra não pode duplicar a esfera.
 */
export function collectDharmaDrop(
  deps: CollectorDeps,
): ItemDropInfo | null {
  const { npcType, inventoryItems } = deps;
  if (npcType !== "mahoraga") return null;
  const id = getMahoragaDharmaDrop(inventoryItems);
  if (!id) return null;
  const def = ITEMS[id];
  return { id, name: def.name, image: def.image, qty: 1 };
}
