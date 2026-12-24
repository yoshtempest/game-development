import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getFishingPetChance,
  isFishingWeekend,
  rollFishing,
} from "@/gameRules/professions/fishing";

import { barragem, BARRAGEM_WATER_TILES } from "@/maps/barragem";
import { getNextBait, rollBaitDig } from "@/gameRules/professions/bait";
import { getBestFishes } from "@/data/professions/fishLevels";
import { FISHING_BATTLE_ROUTES } from "@/data/battle/fishing";
import { ROUTE_TO_BATTLE_KEY, BATTLE_CONFIGS } from "@/data/battle/config";

const SATURDAY = new Date(2026, 11, 26, 12);
const MONDAY = new Date(2026, 11, 28, 12);

test("fim de semana dobra a chance de pet", () => {
  assert.equal(isFishingWeekend(SATURDAY), true);
  assert.equal(isFishingWeekend(MONDAY), false);
  assert.equal(
    getFishingPetChance(null, SATURDAY),
    2 * getFishingPetChance(null, MONDAY),
  );
});

test("isca de recurso nunca traz monstro; a de batalha sempre traz", () => {
  for (const value of [0, 0.3, 0.7, 0.999]) {
    const roll = (baitId: "bait_bread" | "bait_worm") =>
      rollFishing({ baitId, rodId: null, now: MONDAY, random: () => value });
    assert.equal(roll("bait_bread").outcome.kind, "resource");
    assert.equal(roll("bait_worm").outcome.kind, "monster");
    const { durationMs } = roll("bait_worm");
    assert.ok(durationMs >= 2000 && durationMs <= 7000);
  }
});

test("balde percorre as iscas da mochila e volta ao anzol vazio", () => {
  const owned = ["bait_shrimp", "bait_worm"] as const;
  assert.equal(getNextBait(null, owned), "bait_shrimp");
  assert.equal(getNextBait("bait_shrimp", owned), "bait_worm");
  assert.equal(getNextBait("bait_worm", owned), null);
  assert.equal(getNextBait(null, []), null);
  assert.equal(rollBaitDig(() => 0), "bait_worm");
  assert.equal(rollBaitDig(() => 0.9999), "bait_abyssal");
});

test("todo monstro da pesca tem luta, e o iniciante já pesca", () => {
  for (const [npcType, route] of Object.entries(FISHING_BATTLE_ROUTES)) {
    const key = ROUTE_TO_BATTLE_KEY[route];
    assert.equal(key && BATTLE_CONFIGS[key]?.npcType, npcType);
  }
  assert.ok(getBestFishes(1).length > 0);
  assert.equal(getBestFishes(121).length, 2);
});

test("água alcançável cerca a margem e o píer", () => {
  assert.ok(BARRAGEM_WATER_TILES.length > 14);
  assert.ok(BARRAGEM_WATER_TILES.every(({ x, y }) => barragem[y]?.[x] === 1));
});
