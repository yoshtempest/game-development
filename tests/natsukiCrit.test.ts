import assert from "node:assert/strict";
import { test } from "node:test";
import {
  calculateBasicHitDamage,
  calculateSpecialHitDamage,
} from "@/gameRules/battle/applyHit";
import { NO_ARMOR } from "@/gameRules/battle/damage/armor";

const baseParams = {
  player: { character: "natsuki" } as Player,
  playerClass: "Guerreiro" as PlayerClass,
  char: {
    level: 50,
    xp: 0,
    coins: 0,
    skillPoints: 0,
    stats: {
      strength: 30,
      technique: 30,
      spirit: 30,
      vitality: 30,
      defense: 10,
      speed: 10,
      luck: 10,
      critRate: 100,
      cooldownReduction: 0,
      vampirism: 0,
    },
  },
  titleDamageBonus: 0,
  elementDamageBonus: 1,
  critRate: 100,
  npcArmor: NO_ARMOR,
  npcElementTypes: ["Normalis"] as const,
  playerHP: 500,
  playerMaxHp: 500,
  totalMaxHpDamage: 0,
  totalTrueDamage: 0,
  damageMultiplier: 1,
  damageKind: "magical" as const,
};

test("Natsuki nunca faz crítico em habilidade especial (#920)", () => {
  const res = calculateSpecialHitDamage({ ...baseParams, stacks: 0 });
  assert.equal(res.isCrit, false);
  assert.notEqual(res.type, "crit");
});

test("Natsuki continua realizando crítico em ataque básico (#920)", () => {
  const res = calculateBasicHitDamage({
    ...baseParams,
    damageKind: "physical",
  });
  assert.equal(res.isCrit, true);
  assert.equal(res.type, "crit");
});
