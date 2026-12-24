import assert from "node:assert/strict";
import { test } from "node:test";
import { capHitDamage } from "@/gameRules/battle/damage/hitCap";
import { getDefeatCoinLoss } from "@/gameRules/battle/defeatCost";
import { getDomainExecute } from "@/gameRules/battle/domainExecute";
import { createBattleFeats, getSkillBonus } from "@/gameRules/battle/skillBonus";
import { getNpcStats, getSummonMaxHp } from "@/gameRules/npc/npcStats";
import {
  getRematchLevel,
  raiseEncounterRange,
} from "@/gameRules/npc/scaledLevel";
import { combatService } from "@/services/combat";

const DIFFICULTIES = ["easy", "medium", "hard", "insano"] as const;
const CLASSES = [
  "common",
  "rare",
  "epic",
  "boss",
  "legendary",
  "supreme",
  "omega",
] as const;

test("vida e dano do NPC sobem com a classe e com a dificuldade", () => {
  for (const level of [1, 30, 100]) {
    DIFFICULTIES.forEach((difficulty, d) => {
      CLASSES.forEach((npcClass, c) => {
        const here = getNpcStats(level, npcClass, difficulty);
        const weakerClass = CLASSES[c - 1];
        if (weakerClass) {
          const weaker = getNpcStats(level, weakerClass, difficulty);
          assert.ok(here.hp >= weaker.hp, `${difficulty} ${npcClass} hp`);
          assert.ok(here.damage >= weaker.damage, `${difficulty} ${npcClass} dano`);
        }
        const easierMode = DIFFICULTIES[d - 1];
        if (easierMode) {
          const easier = getNpcStats(level, npcClass, easierMode);
          assert.ok(here.hp > easier.hp, `${difficulty} ${npcClass} hp`);
          assert.ok(here.damage >= easier.damage, `${difficulty} ${npcClass} dano`);
        }
      });
    });
  }
});

test("invocado comum tem metade da vida; chefe companheiro, a vida toda", () => {
  assert.equal(getSummonMaxHp(200, "common"), 100);
  assert.equal(getSummonMaxHp(200, "boss"), 200);
});

test("domínio mata até épico e tira 35% de chefe para cima", () => {
  assert.deepEqual(getDomainExecute("epic", 500, 500), {
    damage: 500,
    isLethal: true,
  });
  assert.deepEqual(getDomainExecute("boss", 1000, 1000), {
    damage: 350,
    isLethal: false,
  });
  assert.equal(getDomainExecute("omega", 350, 1000).isLethal, true);
});

test("nenhum golpe passa de 35% da vida, e golpe fraco não muda", () => {
  assert.equal(capHitDamage(9999, 200), 70);
  assert.equal(capHitDamage(12, 200), 12);
  assert.equal(capHitDamage(5, 1), 1);
});

test("armadura reduz só a coluna do golpe; dano verdadeiro ignora as duas", () => {
  const armor = { physical: 50, magical: 0 };
  assert.ok(combatService.applyArmor(100, "physical", armor) < 100);
  assert.equal(combatService.applyArmor(100, "magical", armor), 100);
  assert.equal(combatService.applyArmor(100, "true", armor), 100);
});

test("nível: piso de 70% no encontro e revanche de chefe a 90%", () => {
  assert.deepEqual(raiseEncounterRange([4, 8], 1), [4, 8]);
  assert.deepEqual(raiseEncounterRange([4, 8], 10), [7, 8]);
  assert.deepEqual(raiseEncounterRange([4, 8], 50), [35, 35]);

  const base = { storyLevel: 9, playerLevel: 50, kills: 1 } as const;
  assert.equal(getRematchLevel({ ...base, npcClass: "boss" }), 45);
  assert.equal(getRematchLevel({ ...base, npcClass: "boss", kills: 0 }), 9);
  assert.equal(getRematchLevel({ ...base, npcClass: "common" }), 9);
  assert.equal(getRematchLevel({ ...base, npcClass: "boss", playerLevel: 3 }), 9);
});

test("derrota custa 5% das moedas, no máximo 200 e nunca negativo", () => {
  assert.equal(getDefeatCoinLoss(1000), 50);
  assert.equal(getDefeatCoinLoss(1_000_000), 200);
  assert.equal(getDefeatCoinLoss(0), 0);
  assert.equal(getDefeatCoinLoss(-10), 0);
});

test("bônus de XP: sem levar golpe vale mais que os parries", () => {
  assert.equal(getSkillBonus(createBattleFeats())?.ratio, 0.5);
  assert.equal(getSkillBonus({ hitsTaken: 2, parries: 3 })?.ratio, 0.25);
  assert.equal(getSkillBonus({ hitsTaken: 2, parries: 2 }), null);
});
