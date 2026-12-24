import assert from "node:assert/strict";
import { test } from "node:test";
import { BAIT_EFFECTS, isBaitId } from "@/data/professions/baits";
import { BAIT_PRICES } from "@/data/shops/baits";

test("isca de batalha melhor custa mais", () => {
  const battle = Object.keys(BAIT_PRICES)
    .filter(isBaitId)
    .filter((id) => BAIT_EFFECTS[id].kind === "battle")
    .sort((a, b) => BAIT_EFFECTS[a].quality - BAIT_EFFECTS[b].quality);
  for (let i = 1; i < battle.length; i++) {
    assert.ok(BAIT_PRICES[battle[i]!] > BAIT_PRICES[battle[i - 1]!]);
  }
});
