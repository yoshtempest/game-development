import assert from "node:assert/strict";
import { test } from "node:test";
import { SR_GUAXINIM_ACTIVE_ABILITIES } from "@/data/characters/srGuaxinim/abilities";
import { getEnergyName } from "@/gameRules/battle/mana";

test("SrGuaxinim chama o pool de mana de Energia espiritual", () => {
  assert.equal(getEnergyName("srGuaxinim"), "Energia espiritual");
});

test("toda habilidade ativa do SrGuaxinim cobra Energia espiritual", () => {
  assert.ok(SR_GUAXINIM_ACTIVE_ABILITIES.length > 0);
  for (const ability of SR_GUAXINIM_ACTIVE_ABILITIES) {
    assert.ok((ability.cost ?? 0) > 0, ability.id);
  }
});
