import assert from "node:assert/strict";
import { test } from "node:test";
import { applyStatPoint, applyXpGain, toCharacterProgress } from "@/contexts/Progress/characterProgressHelpers";
import { defaultProgress } from "@/data/characters/defaultProgress";
import { STATS } from "@/data/player/statList";
import {
  PURIFICATION_BONUS,
  getInvestedPoints,
  purifyStats,
  refundStatPoints,
} from "@/gameRules/player/statPoints";

const fresh = defaultProgress.babidi;
const leveled = toCharacterProgress(fresh, applyXpGain(fresh, 5000));

function spendAll(char: typeof fresh) {
  let next = char;
  for (let i = 0; next.stats.points > 0; i++) {
    next = applyStatPoint(next, STATS[i % STATS.length]!);
  }
  return next;
}

test("o reset devolve todo ponto gasto e volta os status ao do nível", () => {
  assert.ok(leveled.stats.points > 10);
  const spent = spendAll(leveled);
  assert.equal(getInvestedPoints(spent), leveled.stats.points);
  assert.deepEqual(refundStatPoints(spent), leveled);
  assert.equal(refundStatPoints(leveled), leveled);
});

test("a purificação soma 50 uma vez e não vira ponto no reset", () => {
  const spent = purifyStats(spendAll(leveled));
  assert.equal(purifyStats(spent), spent);
  const reset = refundStatPoints(spent);
  assert.equal(reset.stats.points, leveled.stats.points);
  for (const stat of [...STATS, "tenacity"] as const) {
    assert.equal(reset.stats[stat], leveled.stats[stat] + PURIFICATION_BONUS, stat);
  }
});

test("save com status abaixo da base não ganha nada no reset", () => {
  const low = { ...leveled, stats: { ...leveled.stats, strength: 2, luck: 6 } };
  const reset = refundStatPoints(low);
  assert.equal(reset.stats.strength, 2);
  assert.equal(reset.stats.luck, 1);
  assert.equal(reset.stats.points, leveled.stats.points + 5);
});
