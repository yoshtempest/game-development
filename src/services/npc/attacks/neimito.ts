import { NpcAttack } from "@/services/npc/npcAttack";

import { NPC_MELEE_COOLDOWN } from "@/data/cooldowns";
import { chasePlayer } from "@/gameRules/npc/movement";
import { tryMeleeAttack } from "@/gameRules/npc/attack";
import { tryThrowProjectile } from "@/gameRules/npc/projectile";
import { createCommonProjectile } from "@/gameRules/npc/projectile/directionalProjectile";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

export type { NeimitoAI } from "./neimito/state";
import {
  CLT_COOLDOWN,
  CLT_RANGE,
  GRAVITY_COOLDOWN,
  MELEE_RANGE,
  ROCK_COOLDOWN,
  ROCK_HEIGHT_OFFSET,
  ROCK_HP,
  ROCK_IDLE_DURATION,
  ROCK_SPRITE,
  getNeimitoAi,
  startNeimitoAction,
} from "./neimito/state";

/**
 * Neimito, o mestre do calor (issue #289). Primeira fatia da luta: os três
 * golpes de controle da fase 1 (gravidade, pedra e CLT) mais o melee padrão.
 * Molas, pedras flutuantes, pisão e o kaioken da fase 2 ficam para depois.
 *
 * Prioridade a cada tick: termina a animação do especial em curso → CLT
 * (perto) → gravidade → melee → pedra → persegue. Os debuffs vêm antes do
 * dano porque é deles que a luta tira identidade.
 */
export class NeimitoAttack extends NpcAttack {
  constructor() {
    super("neimito");
  }

  execute(ctx: BehaviorContext): BehaviorResult {
    const {
      npc,
      targetX,
      targetY,
      playerX,
      playerY,
      projectile,
      setProjectile,
      lastAttackRef,
      setForceIdle,
      onMeleeHit,
      onApplyDebuff,
    } = ctx;

    const now = Date.now();
    const ai = getNeimitoAi(npc, now);

    if (now < ai.actionUntil) {
      return { x: npc.x, y: npc.y, state: ai.actionState };
    }

    const distanceX = Math.abs(npc.x - targetX);

    if (distanceX <= CLT_RANGE && now - ai.lastClt >= CLT_COOLDOWN) {
      ai.lastClt = now;
      onApplyDebuff?.("freeze");
      return startNeimitoAction(npc, ai, now, "invoking");
    }

    if (now - ai.lastGravity >= GRAVITY_COOLDOWN) {
      ai.lastGravity = now;
      onApplyDebuff?.("paralyze");
      return startNeimitoAction(npc, ai, now, "debuff");
    }

    if (distanceX <= MELEE_RANGE) {
      const hit = tryMeleeAttack({
        npcX: npc.x,
        npcY: npc.y,
        playerX: targetX,
        playerY: targetY,
        range: MELEE_RANGE,
        cooldown: NPC_MELEE_COOLDOWN,
        lastAttackRef,
        onHit: onMeleeHit,
      });
      if (hit) return { x: npc.x, y: npc.y, state: "meleeAttack" };
      return { x: npc.x, y: npc.y };
    }

    const threw = tryThrowProjectile({
      projectile,
      cooldown: ROCK_COOLDOWN,
      lastAttackRef,
      setProjectile,
      projectileData: createCommonProjectile({
        startX: npc.x,
        startY: npc.y - ROCK_HEIGHT_OFFSET,
        targetX: playerX,
        targetY: playerY - ROCK_HEIGHT_OFFSET,
        sprite: ROCK_SPRITE,
        state: "walk",
        canCrouchDodge: false,
        hp: ROCK_HP,
        damageType: "physical",
      }),
      setForceIdle,
      idleDuration: ROCK_IDLE_DURATION,
    });

    if (threw || projectile) {
      return { x: npc.x, y: npc.y, state: "rangedAttack" };
    }

    const { x } = chasePlayer(npc, targetX, targetY, 1, MELEE_RANGE);
    return { x, y: npc.y, state: "walk" };
  }
}
