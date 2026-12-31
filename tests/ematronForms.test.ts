import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getFormArmor,
  getFormDamage,
  getFormKiCost,
  getFormSpeed,
  getMaxSsjStage,
  getNextSsjStage,
  type EmatronForms,
} from "@/gameRules/battle/characters/ematron/forms";
import { getStep } from "@/gameRules/movement/battle/move/getStep";

const SSJ1: EmatronForms = { ssj: true, ssjStage: 1, kaioken: false };
const SSJ2: EmatronForms = { ssj: true, ssjStage: 2, kaioken: false };
const UI: EmatronForms = { ssj: true, ssjStage: 5, kaioken: false };
const KAIOKEN: EmatronForms = { ssj: false, ssjStage: 0, kaioken: true };

test("Super Saiyajin progride por nível: Nv 15/30/50/70/100 (#936)", () => {
  assert.equal(getMaxSsjStage(14), 0);
  assert.equal(getMaxSsjStage(15), 1);
  assert.equal(getMaxSsjStage(30), 2);
  assert.equal(getMaxSsjStage(50), 3);
  assert.equal(getMaxSsjStage(70), 4);
  assert.equal(getMaxSsjStage(100), 5);

  assert.equal(getNextSsjStage(0, 100), 1);
  assert.equal(getNextSsjStage(1, 100), 2);
  assert.equal(getNextSsjStage(4, 100), 5);
  assert.equal(getNextSsjStage(5, 100), null);
  assert.equal(getNextSsjStage(1, 20), null);
});

test("Super Saiyajin multiplica todos os status em 1,5x por forma (#936)", () => {
  assert.equal(getFormDamage(SSJ1), 1.5);
  assert.equal(getFormArmor(SSJ1), 1.5);
  assert.equal(getFormDamage(SSJ2), 2.25);
  assert.equal(getFormArmor(SSJ2), 2.25);
  assert.equal(getFormDamage(UI), Math.pow(1.5, 5));

  const player = { state: "walk", movementSpeed: 1 } as Player;
  const fast = { ...player, formSpeed: getFormSpeed(SSJ1) };
  assert.equal(getStep(fast), getStep(player) * 1.5);
});

test("Kaioken: dobro do dano, metade da defesa, e soma com SSJ (#937)", () => {
  assert.equal(getFormDamage(KAIOKEN), 2);
  assert.equal(getFormArmor(KAIOKEN), 0.5);
  assert.equal(getFormDamage({ ssj: true, ssjStage: 1, kaioken: true }), 3);
  assert.equal(getFormArmor({ ssj: true, ssjStage: 1, kaioken: true }), 0.75);
});

test("Ki pela metade no SSJ, sem perder a fração do dreno de 1 em 1", () => {
  let spent = 0;
  let carry = 0;
  for (let i = 0; i < 9; i++) {
    const next = getFormKiCost(1, SSJ1, carry);
    spent += next.cost;
    carry = next.carry;
  }
  assert.equal(spent, 4);
  assert.equal(carry, 0.5);
  assert.deepEqual(getFormKiCost(10, KAIOKEN, 0), { cost: 10, carry: 0 });
});
