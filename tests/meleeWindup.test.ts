import assert from "node:assert/strict";
import { test } from "node:test";

import {
  MELEE_WINDUP_MS,
  cancelMeleeWindup,
  createMeleeWindup,
  stepMeleeWindup,
  getStrikeTrait,
  tryStrike,
  windUpTo,
} from "@/gameRules/npc/meleeWindup";

const setup = () => {
  const windup = createMeleeWindup();
  const lastAttackRef = { current: 0 };
  const strike = (playerX: number) =>
    tryStrike({
      windup,
      npcX: 500,
      npcY: 400,
      playerX,
      playerY: 400,
      range: 40,
      cooldown: 800,
      lastAttackRef,
    });
  const wait = () => {
    let held = 0;
    while (stepMeleeWindup(windup, 20)) held += 20;
    return held + 20;
  };
  return { windup, lastAttackRef, strike, wait };
};

test("o golpe comum só sai depois do preparo", () => {
  const { strike, wait, lastAttackRef } = setup();
  assert.equal(strike(530), false);
  assert.equal(lastAttackRef.current, 0);
  assert.equal(wait(), MELEE_WINDUP_MS);
  assert.equal(strike(530), true);
  assert.ok(lastAttackRef.current > 0);
});

test("quem recua na janela do parry ainda é alcançado; quem foge cedo, não", () => {
  const late = setup();
  late.strike(530);
  late.wait();
  assert.equal(late.strike(575), true);

  const early = setup();
  early.strike(530);
  early.wait();
  assert.equal(early.strike(650), false);
  // Errou: gastou a recarga, não prepara outro na hora.
  assert.equal(early.strike(530), false);
  assert.equal(early.windup.leftMs, 0);
});

test("longe não prepara, e o preparo pode ser desarmado", () => {
  const { windup, strike, wait } = setup();
  strike(700);
  assert.equal(windup.leftMs, 0);
  strike(530);
  assert.ok(windup.leftMs > 0);
  cancelMeleeWindup(windup);
  wait();
  assert.equal(windup.isReady, false);
});

test("golpe com preparo próprio só brilha no fim dele", () => {
  assert.equal(getStrikeTrait(MELEE_WINDUP_MS + 1), undefined);
  assert.equal(getStrikeTrait(MELEE_WINDUP_MS), "strike");
});

test("investida prepara uma vez e sai mesmo com o alvo longe", () => {
  const windup = createMeleeWindup();
  assert.equal(windUpTo(windup, false), false);
  assert.equal(windup.leftMs, 0);
  assert.equal(windUpTo(windup, true), false);
  while (stepMeleeWindup(windup, 20));
  assert.equal(windUpTo(windup, false), true);
  assert.equal(windUpTo(windup, false), false);
});

test("agarrão não alcança além do ponto em que foi preparado", () => {
  const windup = createMeleeWindup();
  const grab = (playerX: number) =>
    tryStrike({
      windup,
      npcX: 500,
      npcY: 400,
      playerX,
      playerY: 400,
      range: 40,
      cooldown: 800,
      lastAttackRef: { current: 0 },
      isUnparryable: true,
    });
  grab(530);
  assert.equal(windup.isUnparryable, true);
  while (stepMeleeWindup(windup, 20));
  assert.equal(grab(560), false);
});
