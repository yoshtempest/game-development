import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateBasicHitDamage } from "@/gameRules/battle/applyHit/calculateBasicHitDamage";
import { calculateSpecialHitDamage } from "@/gameRules/battle/applyHit/calculateSpecialHitDamage";
import { NO_ARMOR } from "@/gameRules/battle/damage/armor";
import type { CharacterProgress } from "@/data/characters/defaultProgress";

const natsukiChar: CharacterProgress = {
  level: 50,
  xp: 0,
  coins: 0,
  hyperCoins: 0,
  kills: 0,
  hunger: 100,
  sleep: 100,
  stats: {
    strength: 30,
    technique: 30,
    spirit: 30,
    resistance: 30,
    tenacity: 30,
    luck: 10,
    points: 0,
  },
};

const baseParams = {
  player: { character: "natsuki" } as Player,
  playerClass: "Guerreiro" as PlayerClass,
  char: natsukiChar,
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
