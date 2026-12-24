import assert from "node:assert/strict";
import { test } from "node:test";
import { BAIT_EFFECTS, isBaitId } from "@/data/professions/baits";
import { ITEMS } from "@/data/items";
import { BAIT_PRICES } from "@/data/shops/baits";
import { getSellPrice } from "@/gameRules/shop/sellPrice";

test("isca de batalha melhor custa mais", () => {
  const battle = Object.keys(BAIT_PRICES)
    .filter(isBaitId)
    .filter((id) => BAIT_EFFECTS[id].kind === "battle")
    .sort((a, b) => BAIT_EFFECTS[a].quality - BAIT_EFFECTS[b].quality);
  for (let i = 1; i < battle.length; i++) {
    assert.ok(BAIT_PRICES[battle[i]!] > BAIT_PRICES[battle[i - 1]!]);
  }
});

test("comprar para revender nunca dá lucro", () => {
  for (const id of Object.keys(BAIT_PRICES).filter(isBaitId)) {
    assert.ok((getSellPrice(id) ?? 0) < BAIT_PRICES[id]);
  }
});

test("a loja não compra moeda nem item de história", () => {
  assert.equal(getSellPrice("kwanzas"), null);
  for (const [id, item] of Object.entries(ITEMS)) {
    if (["key", "map", "teleport"].includes(item.type)) {
      assert.equal(getSellPrice(id as ItemId), null);
    }
  }
  assert.ok((getSellPrice("rare_scale") ?? 0) > 0);
});
