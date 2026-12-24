import assert from "node:assert/strict";
import { test } from "node:test";
import { getAlmanaxXp } from "@/gameRules/events/almanax";
import { getXPToNextLevel } from "@/utils/character/progress";

test("Almanax dá um décimo da barra em qualquer nível", () => {
  for (const level of [1, 10, 50, 99]) {
    const ratio = getAlmanaxXp(level) / getXPToNextLevel(level);
    assert.ok(ratio >= 0.1 && ratio < 0.12, `nível ${level}: ${ratio}`);
  }
});
