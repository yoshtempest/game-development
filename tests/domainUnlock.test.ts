import assert from "node:assert/strict";
import { test } from "node:test";
import { CHARACTERS } from "@/data/characters/list";
import { isDomainExpansionUnlocked } from "@/gameRules/player/abilityUnlock";

test("Expansão de Domínio e Deliciômetro só a partir do nível 50", () => {
  for (const id of CHARACTERS) {
    assert.equal(isDomainExpansionUnlocked(id, 49), false, id);
    assert.equal(isDomainExpansionUnlocked(id, 50), true, id);
  }
});
