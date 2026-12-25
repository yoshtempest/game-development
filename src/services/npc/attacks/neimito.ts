import { NpcAttack } from "@/services/npc/npcAttack";

import { NPC_MELEE_COOLDOWN } from "@/data/cooldowns";
import { chasePlayer } from "@/gameRules/npc/movement";
import { getNpcArena } from "@/gameRules/npc/arena";
import { tryMeleeAttack } from "@/gameRules/npc/attack";
import { tryThrowProjectile } from "@/gameRules/npc/projectile";
import { createCommonProjectile } from "@/gameRules/npc/projectile/directionalProjectile";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

export type { NeimitoAI } from "./neimito/state";
import {
  dropHeavyRock,
  getHeavyRockX,
  hasMissingStone,
  kickBall,
  raiseStones,
  tickNeimitoArena,
} from "./neimito/arena";
import {
  ACTION_IMPACT_MS,
  BERSERK_BURN_CHANCE,
  BERSERK_DAMAGE,
  BERSERK_SCALE,
  BERSERK_SPEED,
  CLT_COOLDOWN,
  CLT_RANGE,
  GRAVITY_COOLDOWN,
  KAIOKEN_CHARGE_MS,
  KICK_COOLDOWN,
  MELEE_RANGE,
  ROCK_COOLDOWN,
  ROCK_HEIGHT_OFFSET,
  ROCK_HP,
  ROCK_IDLE_DURATION,
  ROCK_SPRITE,
  STOMP_COOLDOWN,
  STOMP_DAMAGE,
  STOMP_RANGE,
  getNeimitoAi,
  startNeimitoAction,
  type NeimitoAI,
} from "./neimito/state";

/**
 * Neimito, o mestre do calor (issue #289).
 *
 * O campo tem molas e pedras flutuantes, que ele também usa: a física de
 * plataforma da IA sobe atrás do jogador. Na fase 1 ele controla a luta com
 * gravidade, CLT, pedra e a bola que cai como meteoro. Na fase 2 larga uma
 * pedra pesada no caminho, carrega o kaioken e luta como berserker, refazendo
 * com o pisão as pedras que o jogador quebrou.
 *
 * O cenário (`neimito/arena.ts`) anda antes de tudo, inclusive no meio de uma
 * animação: a bola no ar não espera por ele.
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

    const { now } = ctx;
    const ai = getNeimitoAi(npc, now);
    tickNeimitoArena(ctx, ai.arena);

    const aura: Partial<BehaviorResult> = ai.isBerserk
      ? { trait: "frenzy", scale: BERSERK_SCALE }
      : {};

    if (ai.pending && now >= ai.pending.at) resolvePending(ctx, ai);
    if (now < ai.actionUntil) {
      return { x: npc.x, y: npc.y, state: ai.actionState, ...aura };
    }

    const special = startSpecial(ctx, ai, now);
    if (special) return { ...special, ...aura };

    const distanceX = Math.abs(npc.x - targetX);

    if (distanceX <= MELEE_RANGE) {
      const hit = tryMeleeAttack({
        npcX: npc.x,
        npcY: npc.y,
        playerX: targetX,
        playerY: targetY,
        range: MELEE_RANGE,
        cooldown: NPC_MELEE_COOLDOWN,
        lastAttackRef,
        windup: ctx.meleeWindup,
        onHit: () => onMeleeHit(ai.isBerserk ? BERSERK_DAMAGE : 1),
      });
      if (hit && ai.isBerserk && Math.random() < BERSERK_BURN_CHANCE) {
        onApplyDebuff?.("burn");
      }
      if (hit) return { x: npc.x, y: npc.y, state: "meleeAttack", ...aura };
      return { x: npc.x, y: npc.y, ...aura };
    }

    // Berserker não arremessa: ele vem para cima.
    if (ai.isBerserk) {
      const { x } = chasePlayer(npc, targetX, targetY, BERSERK_SPEED, MELEE_RANGE);
      return { x, y: npc.y, state: "walk", ...aura };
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

type Special = Pick<BehaviorResult, "x" | "y" | "state">;

/** Golpe especial que estiver pronto, por ordem de prioridade. */
function startSpecial(
  ctx: BehaviorContext,
  ai: NeimitoAI,
  now: number,
): Special | null {
  const { npc, targetX, onApplyDebuff, npcPhase } = ctx;
  const arena = getNpcArena(npc);

  if (npcPhase >= 2 && !ai.hasThrownRock) {
    ai.hasThrownRock = true;
    ai.pending = { kind: "heavyRock", at: now + ACTION_IMPACT_MS };
    return startNeimitoAction(npc, ai, now, "throwing");
  }
  if (npcPhase >= 2 && !ai.isBerserk) {
    ai.pending = { kind: "kaioken", at: now + KAIOKEN_CHARGE_MS };
    ctx.playSound?.("chargeAttack");
    return startNeimitoAction(npc, ai, now, "charging", KAIOKEN_CHARGE_MS);
  }
  if (
    npcPhase >= 2 &&
    hasMissingStone(arena) &&
    now - ai.lastStomp >= STOMP_COOLDOWN
  ) {
    ai.lastStomp = now;
    ai.pending = { kind: "stomp", at: now + ACTION_IMPACT_MS };
    return startNeimitoAction(npc, ai, now, "jumpAttack");
  }
  if (
    Math.abs(npc.x - targetX) <= CLT_RANGE &&
    now - ai.lastClt >= CLT_COOLDOWN
  ) {
    ai.lastClt = now;
    onApplyDebuff?.("freeze");
    return startNeimitoAction(npc, ai, now, "invoking");
  }
  if (now - ai.lastKick >= KICK_COOLDOWN && !ai.arena.meteor) {
    ai.lastKick = now;
    ai.pending = { kind: "kick", at: now + ACTION_IMPACT_MS };
    return startNeimitoAction(npc, ai, now, "kick");
  }
  if (now - ai.lastGravity >= GRAVITY_COOLDOWN) {
    ai.lastGravity = now;
    onApplyDebuff?.("paralyze");
    return startNeimitoAction(npc, ai, now, "debuff");
  }
  return null;
}

/** O golpe sai no meio da animação, quando o pé ou a pedra chega. */
function resolvePending(ctx: BehaviorContext, ai: NeimitoAI): void {
  const { npc, targetX, targetY } = ctx;
  const arena = getNpcArena(npc);
  const kind = ai.pending?.kind;
  ai.pending = null;

  if (kind === "kaioken") {
    ai.isBerserk = true;
  } else if (kind === "kick") {
    kickBall(ctx, ai.arena, arena);
    // A gravidade que derruba a bola também pesa no jogador.
    ai.lastGravity = ctx.now;
    ctx.onApplyDebuff?.("paralyze");
  } else if (kind === "heavyRock") {
    dropHeavyRock(arena, getHeavyRockX(npc.x, targetX));
    ctx.playSound?.("boom");
  } else if (kind === "stomp") {
    raiseStones(arena);
    ctx.playSound?.("boom");
    const isOnGround = targetY >= npc.y - 20;
    if (isOnGround && Math.abs(npc.x - targetX) <= STOMP_RANGE) {
      ctx.onMeleeHit(STOMP_DAMAGE);
    }
  }
}
