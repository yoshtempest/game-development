import assert from "node:assert/strict";
import { test } from "node:test";
import { createMeleeWindup, stepMeleeWindup } from "@/gameRules/npc/meleeWindup";
import { JhowsimarAttack } from "@/services/npc/attacks/jhowsimar";
import { getSpritePath } from "@/utils/npc/getSpritePath";
import type { NPCBattleState } from "@/utils/types/npc/npc";

test("jhowsimar em batalha nunca cai em default.webp (sentado) e preserva meleeAttack/get/throw", () => {
  assert.ok(getSpritePath("jhowsimar", "idle").endsWith("/jhowsimar/walk.webp"));
  assert.ok(getSpritePath("jhowsimar", "block").endsWith("/jhowsimar/walk.webp"));
  assert.ok(getSpritePath("jhowsimar", "walk").endsWith("/jhowsimar/walk.webp"));
  assert.ok(
    getSpritePath("jhowsimar", "meleeAttack").endsWith(
      "/jhowsimar/meleeAttack.webp",
    ),
  );
  assert.ok(getSpritePath("jhowsimar", "get").endsWith("/jhowsimar/get.webp"));
  assert.ok(
    getSpritePath("jhowsimar", "throw").endsWith("/jhowsimar/throw.webp"),
  );
});

test("jhowsimar mantém o sprite meleeAttack após acertar, mesmo se o alvo recuar", () => {
  const attack = new JhowsimarAttack();
  const npc: NPCBattleState = {
    x: 500,
    y: 400,
    state: "walk",
    direction: "left",
  };
  const windup = createMeleeWindup();
  const lastAttackRef = { current: 0 };
  let hits = 0;

  const tick = (targetX: number) =>
    attack.execute({
      npc,
      playerX: targetX,
      playerY: 400,
      playerState: "idle",
      playerDirection: "right",
      playerCharacter: "marshadow",
      targetX,
      targetY: 400,
      npcPhase: 1,
      projectile: null,
      setProjectile: () => {},
      lastAttackRef,
      meleeWindup: windup,
      now: Date.now(),
      onProjectileHit: () => {},
      onMeleeHit: () => {
        hits++;
      },
      setForceIdle: () => {},
    });

  // Inicia o preparo do golpe dentro de MELEE_RANGE (50px)
  tick(460);
  assert.ok(windup.leftMs > 0);
  while (stepMeleeWindup(windup, 20));

  // Jogador recua para 80px (dentro do STRIKE_EXTRA_REACH): o golpe acerta e entra em meleeAttack
  const strikeResult = tick(420);
  assert.equal(hits, 1);
  assert.equal(strikeResult.state, "meleeAttack");

  // No tick seguinte, ainda fora de MELEE_RANGE (80px), a pose meleeAttack continua ativa
  const holdResult = tick(420);
  assert.equal(holdResult.state, "meleeAttack");
});
