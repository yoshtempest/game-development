import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getFormArmor,
  getFormDamage,
  getFormKiCost,
  getFormSpeed,
} from "@/gameRules/battle/characters/ematron/forms";
import { getStep } from "@/gameRules/movement/battle/move/getStep";

const SSJ = { ssj: true, kaioken: false };
const KAIOKEN = { ssj: false, kaioken: true };

test("Super Saiyajin: 1,25x de dano e 1,5x de velocidade", () => {
  assert.equal(getFormDamage(SSJ), 1.25);
  assert.equal(getFormArmor(SSJ), 1);
  const player = { state: "walk", movementSpeed: 1 } as Player;
  const fast = { ...player, formSpeed: getFormSpeed(SSJ) };
  assert.equal(getStep(fast), getStep(player) * 1.5);
});

test("Kaioken: dobro do dano, metade da armadura, e soma com o Saiyajin", () => {
  assert.equal(getFormDamage(KAIOKEN), 2);
  assert.equal(getFormArmor(KAIOKEN), 0.5);
  assert.equal(getFormDamage({ ssj: true, kaioken: true }), 2.5);
});

test("Ki pela metade, sem perder a fração do dreno de 1 em 1", () => {
  let spent = 0;
  let carry = 0;
  for (let i = 0; i < 9; i++) {
    const next = getFormKiCost(1, SSJ, carry);
    spent += next.cost;
    carry = next.carry;
  }
  assert.equal(spent, 4);
  assert.equal(carry, 0.5);
  assert.deepEqual(getFormKiCost(10, KAIOKEN, 0), { cost: 10, carry: 0 });
});
