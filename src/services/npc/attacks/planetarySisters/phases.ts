import { getStrikeTrait } from "@/gameRules/npc/meleeWindup";
import { NPC_MELEE_COOLDOWN } from "@/data/cooldowns";
import { chasePlayer } from "@/gameRules/npc/movement";
import { tryMeleeAttack } from "@/gameRules/npc/attack";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";
import type { NPCBattleState } from "@/utils/types/npc/npc";

import {
  MELEE_RANGE,
  JUMP_THRESHOLD,
  JUMP_COOLDOWN_MS,
  JUMP_DURATION_MS,
  JUMP_RISE_MS,
  JUMP_FLIGHT_MS,
  JUMP_HEIGHT,
  JUMP_HIT_RADIUS,
  JUMP_DAMAGE_MULTIPLIER,
  JUMP_RECOVERY_MS,
  SLAM_TRIGGER_RANGE,
  SLAM_AREA,
  SLAM_WIND_UP_MS,
  SLAM_IMPACT_MS,
  SLAM_COOLDOWN_MS,
  SLAM_DAMAGE_MULTIPLIER,
  PARRY_FALL_MS,
  SPIN_DURATION_MS,
  SPIN_START_MS,
  SPIN_FINISH_MS,
  SPIN_COOLDOWN_MS,
  SPIN_TRIGGER_RANGE,
  SPIN_HIT_RANGE,
  SPIN_TICK_MS,
  SPIN_SPEED,
  SPIN_DAMAGE_MULTIPLIER,
} from "./state";
import type { PlanetarySistersAI } from "./state";

function jumpSpriteState(elapsed: number): NPCBattleState["state"] {
  if (elapsed < JUMP_RISE_MS) return "jumping";
  if (elapsed < JUMP_RISE_MS + JUMP_FLIGHT_MS) return "inJump";
  return "jumpAttack";
}

function spinSpriteState(elapsed: number): NPCBattleState["state"] {
  if (elapsed < SPIN_START_MS) return "startSpin";
  if (elapsed < SPIN_DURATION_MS - SPIN_FINISH_MS) return "inSpin";
  return "finishSpin";
}

/**
 * Diz se o alvo está na área frontal da marretada. A área é só para o lado
 * em que ela estava virada no início da animação — trocar de lado durante o
 * `preAttack` é a forma de esquiva que a issue descreve ("acertam uma área
 * frontal").
 */
function isInFrontArea(
  npcX: number,
  targetX: number,
  direction: "left" | "right",
): boolean {
  const dx = targetX - npcX;
  const ahead = direction === "right" ? dx >= 0 : dx <= 0;
  return ahead && Math.abs(dx) <= SLAM_AREA;
}

/** Fim do arco de pulo, antes da recuperação (chamado pelo dispatcher). */
export function finishJumpRecovery(
  ctx: BehaviorContext,
  ai: PlanetarySistersAI,
  now: number,
): BehaviorResult | null {
  if (now - ai.actionStart >= JUMP_RECOVERY_MS) {
    ai.action = "idle";
    return null;
  }
  const { npc } = ctx;
  return { x: npc.x, y: npc.y, state: "jumpAttack" };
}

/** Fim da queda por parry, antes de voltar ao idle. */
export function finishParryFall(
  ctx: BehaviorContext,
  ai: PlanetarySistersAI,
  now: number,
): BehaviorResult | null {
  if (now - ai.actionStart >= PARRY_FALL_MS) {
    ai.action = "idle";
    return null;
  }
  const { npc } = ctx;
  return {
    x: npc.x,
    y: npc.y,
    state: "fall",
    direction: ai.slamDirection,
  };
}

/**
 * Escolhe o próximo golpe quando está livre. Ordem de prioridade: marretada
 * lenta (perto), giro (média distância), pulo (longe) e por fim a marreta
 * básica perseguindo o player.
 */
export function chooseSistersAction(
  ctx: BehaviorContext,
  ai: PlanetarySistersAI,
  now: number,
): BehaviorResult {
  const { npc, targetX, targetY, lastAttackRef, onMeleeHit } = ctx;
  const distance = Math.abs(npc.x - targetX);

  if (
    distance <= SLAM_TRIGGER_RANGE &&
    now - ai.lastSlam >= SLAM_COOLDOWN_MS
  ) {
    ai.action = "slamWindUp";
    ai.actionStart = now;
    ai.lastSlam = now;
    ai.slamDirection = targetX >= npc.x ? "right" : "left";
    return {
      x: npc.x,
      y: npc.y,
      state: "preAttack",
      direction: ai.slamDirection,
    };
  }

  if (
    distance <= SPIN_TRIGGER_RANGE &&
    now - ai.lastSpin >= SPIN_COOLDOWN_MS
  ) {
    ai.action = "spin";
    ai.actionStart = now;
    ai.lastSpin = now;
    ai.lastSpinTick = 0;
    return { x: npc.x, y: npc.y, state: "startSpin" };
  }

  if (distance > JUMP_THRESHOLD && now - ai.lastJump >= JUMP_COOLDOWN_MS) {
    ai.action = "jump";
    ai.actionStart = now;
    ai.lastJump = now;
    ai.jumpTargetX = targetX;
    npc.jumpLandingX = targetX;
    ctx.playSound?.("goatJump");
    return { x: npc.x, y: npc.y, state: "jumping" };
  }

  const { x } = chasePlayer(npc, targetX, targetY, 1, MELEE_RANGE);
  const hit = tryMeleeAttack({
    npcX: npc.x,
    npcY: npc.y,
    playerX: targetX,
    playerY: targetY,
    range: MELEE_RANGE,
    cooldown: NPC_MELEE_COOLDOWN,
    lastAttackRef,
    windup: ctx.meleeWindup,
    onHit: onMeleeHit,
  });
  if (hit) {
    ai.lastMeleeAttack = now;
    return { x: npc.x, y: npc.y, state: "meleeAttack" };
  }
  if (now - ai.lastMeleeAttack < NPC_MELEE_COOLDOWN / 2) {
    return { x: npc.x, y: npc.y, state: "meleeAttack" };
  }
  return { x, y: npc.y };
}

/** Pulo com marreta: arco até onde o player estava e impacto na queda. */
export function tickSistersJump(
  ctx: BehaviorContext,
  ai: PlanetarySistersAI,
  now: number,
): BehaviorResult {
  const { npc, targetX, targetY, onMeleeHit } = ctx;
  const elapsed = now - ai.actionStart;

  if (elapsed < JUMP_DURATION_MS) {
    const progress = elapsed / JUMP_DURATION_MS;
    const height = Math.sin(progress * Math.PI) * JUMP_HEIGHT;
    const newX = npc.x + (ai.jumpTargetX - npc.x) * 0.07;
    return {
      x: newX,
      y: BATTLE_SPAWN.npc.y - height,
      state: jumpSpriteState(elapsed),
      trait: getStrikeTrait(JUMP_DURATION_MS - elapsed),
    };
  }

  ai.action = "jumpLanding";
  ai.actionStart = now;
  npc.jumpLandingX = undefined;
  ctx.playSound?.("boom");
  if (
    Math.hypot(ai.jumpTargetX - targetX, BATTLE_SPAWN.npc.y - targetY) <
    JUMP_HIT_RADIUS
  ) {
    onMeleeHit(JUMP_DAMAGE_MULTIPLIER);
  }
  return { x: ai.jumpTargetX, y: BATTLE_SPAWN.npc.y, state: "jumpAttack" };
}

/**
 * Marretada lenta no chão. O golpe é resolvido uma vez, na virada do
 * `preAttack` para o `attack`: parry nesse instante derruba a irmã para
 * frente (e não causa dano); sem parry, acerta quem está na área frontal.
 */
export function tickSistersSlam(
  ctx: BehaviorContext,
  ai: PlanetarySistersAI,
  now: number,
): BehaviorResult {
  const { npc, targetX, onMeleeHit, isPlayerParrying } = ctx;
  const elapsed = now - ai.actionStart;
  const direction = ai.slamDirection;

  if (ai.action === "slamWindUp") {
    if (elapsed < SLAM_WIND_UP_MS) {
      return {
        x: npc.x,
        y: npc.y,
        state: "preAttack",
        direction,
        trait: getStrikeTrait(SLAM_WIND_UP_MS - elapsed),
      };
    }
    ai.action = "slamImpact";
    ai.actionStart = now;
    ctx.playSound?.("boom");

    if (isInFrontArea(npc.x, targetX, direction)) {
      if (isPlayerParrying?.() ?? false) {
        ai.action = "fallen";
        return { x: npc.x, y: npc.y, state: "fall", direction };
      }
      onMeleeHit(SLAM_DAMAGE_MULTIPLIER);
    }
    return { x: npc.x, y: npc.y, state: "attack", direction };
  }

  if (elapsed < SLAM_IMPACT_MS) {
    return { x: npc.x, y: npc.y, state: "attack", direction };
  }
  ai.action = "idle";
  return { x: npc.x, y: npc.y, state: "idle", direction };
}

/** Giro de 2s com a marreta: avança no player e bate a cada tick. */
export function tickSistersSpin(
  ctx: BehaviorContext,
  ai: PlanetarySistersAI,
  now: number,
): BehaviorResult {
  const { npc, targetX, targetY, onMeleeHit } = ctx;
  const elapsed = now - ai.actionStart;

  if (elapsed >= SPIN_DURATION_MS) {
    ai.action = "idle";
    return { x: npc.x, y: npc.y, state: "idle" };
  }

  const { x } = chasePlayer(npc, targetX, targetY, SPIN_SPEED, 0);
  if (
    Math.abs(npc.x - targetX) <= SPIN_HIT_RANGE &&
    now - ai.lastSpinTick >= SPIN_TICK_MS
  ) {
    ai.lastSpinTick = now;
    onMeleeHit(SPIN_DAMAGE_MULTIPLIER);
  }
  return { x, y: npc.y, state: spinSpriteState(elapsed) };
}
