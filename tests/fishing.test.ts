import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getFishingPetChance,
  isFishingWeekend,
  rollFishing,
} from "@/gameRules/professions/fishing";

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
