import assert from "node:assert/strict";
import { test } from "node:test";
import { withEquipmentCards } from "@/data/equipment/cards";
import { EQUIPMENT_LIST } from "@/data/equipment";
import { createEmptyEquipped } from "@/data/equipment/definitions";
import { NPC_CARDS } from "@/data/npc/cards";
import {
  getCardEnchantStats,
  getEquippedItemStats,
} from "@/gameRules/battle/equipment/enchantments/cardEnchant";
import {
  enchantWithCard,
  equipItem,
  unequipItem,
} from "@/gameRules/equipment/operations";

const BOOTS = EQUIPMENT_LIST.find(({ slot }) => slot === "boots")!.id;
const HELMET = EQUIPMENT_LIST.find(({ slot }) => slot === "helmet")!.id;

function wearing() {
  const equipped = {
    ...createEmptyEquipped(),
    boots: { id: BOOTS, enhance: 0 },
    helmet: { id: HELMET, enhance: 0 },
  };
  return { yvel: { equipped, collection: {} } };
}

test("carta passa um décimo dos pontos para a peça", () => {
  const plain = getEquippedItemStats({ id: BOOTS, enhance: 0 });
  const card = getEquippedItemStats({ id: BOOTS, enhance: 0, card: "piupiu" });
  assert.equal(card.strength, plain.strength + 1);
  for (const npcCard of Object.values(NPC_CARDS)) {
    for (const value of Object.values(getCardEnchantStats(npcCard))) {
      assert.ok(value >= 1 && value <= 5, `${npcCard.id}: ${value}`);
    }
  }
});

test("carta continua na peça depois de tirar e pôr de volta", () => {
  let all = enchantWithCard(wearing(), "yvel", BOOTS, "piupiu");
  all = all && unequipItem(all, "yvel", "boots");
  all = all && equipItem(all, "yvel", BOOTS);
  const data = all?.yvel;
  assert.ok(data);
  assert.equal(withEquipmentCards(data.equipped, data.cards).boots?.card, "piupiu");
});

test("a mesma carta não vale em duas peças", () => {
  const first = enchantWithCard(wearing(), "yvel", BOOTS, "piupiu");
  const second = first && enchantWithCard(first, "yvel", HELMET, "piupiu");
  assert.deepEqual(second?.yvel?.cards, { [HELMET]: "piupiu" });
});
