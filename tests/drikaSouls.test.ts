import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DRIKA_HOLD_STEP_MS,
  getHoldSoulsToConsume,
  getSoulDamageMultiplier,
  getSoulGainChance,
  isSoulReinforced,
} from "@/gameRules/battle/characters/drika/souls";

test("Drika ganha almas com 20%/50% em golpes comuns e 2%/20% na ThrowScythe (#925)", () => {
  assert.equal(getSoulGainChance({ isCrit: false }), 0.2);
  assert.equal(getSoulGainChance({ isCrit: true }), 0.5);
  assert.equal(
    getSoulGainChance({ isCrit: false, isThrowScythe: true }),
    0.02,
  );
  assert.equal(getSoulGainChance({ isCrit: true, isThrowScythe: true }), 0.2);
});

test("Drika escala efetividade conforme almas consumidas (#925)", () => {
  assert.equal(getSoulDamageMultiplier(1), 1);
  assert.equal(getSoulDamageMultiplier(2), 1.2);
  assert.equal(getSoulDamageMultiplier(3), 1.4);
  assert.equal(getSoulDamageMultiplier(4), 1.75);
  assert.equal(getSoulDamageMultiplier(5), 2);
});

test("Segurar habilidade aumenta almas consumidas até o disponível e marca fortificada (#925, #926)", () => {
  assert.equal(getHoldSoulsToConsume(0, 0), 0);
  assert.equal(getHoldSoulsToConsume(0, 5), 1);
  assert.equal(getHoldSoulsToConsume(DRIKA_HOLD_STEP_MS * 2, 5), 3);
  assert.equal(getHoldSoulsToConsume(DRIKA_HOLD_STEP_MS * 10, 3), 3);
  assert.equal(isSoulReinforced(1), false);
  assert.equal(isSoulReinforced(2), true);
  assert.equal(isSoulReinforced(5), true);
});
