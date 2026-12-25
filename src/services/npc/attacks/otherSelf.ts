import { NpcAttack } from "@/services/npc/npcAttack";
import { getActiveAbility } from "@/data/characters/abilities";
import { MIRROR_MOVES, type MirrorMove } from "@/data/npc/mirrorMoves";
import { chasePlayer, getBehindPlayerX } from "@/gameRules/npc/movement";
import { tryMeleeAttack } from "@/gameRules/npc/attack";
import { createCommonProjectile } from "@/gameRules/npc/projectile/directionalProjectile";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

const MELEE_RANGE = 60;
const MELEE_COOLDOWN_MS = 1100;
const CHASE_SPEED = 1.5;
/** Quanto tempo o corpo fica na pose de ataque depois de bater. */
const STRIKE_POSE_MS = 260;

const FIRST_MOVE_MS = 3000;
const MOVE_EVERY_MS = 5200;
/** Aviso vermelho antes da habilidade sair. */
const CAST_MS = 750;
const SHOT_EVERY_MS = 280;
const BEHIND_OFFSET = 50;
/** Altura das mãos: o disparo não sai dos pés. */
const SHOT_HEIGHT = 90;

export type OtherSelfAI = {
  moveIndex: number;
  nextMoveAt: number;
  /** Habilidade em curso: quando sai e quantos disparos já foram. */
  cast: { move: MirrorMove; firesAt: number; shots: number } | null;
};

function getAi(ctx: BehaviorContext): OtherSelfAI {
  ctx.npc.ai ??= {};
  ctx.npc.ai.otherSelf ??= {
    moveIndex: 0,
    nextMoveAt: ctx.now + FIRST_MOVE_MS,
    cast: null,
  };
  return ctx.npc.ai.otherSelf;
}

/**
 * O "Eu" de outro universo (#669): luta como o personagem do jogador e alterna
 * as habilidades dele (`MIRROR_MOVES`), sempre anunciando o nome antes.
 */
export class OtherSelfAttack extends NpcAttack {
  execute(ctx: BehaviorContext): BehaviorResult {
    const { npc, now, targetX, targetY, lastAttackRef, onMeleeHit } = ctx;
    const ai = getAi(ctx);

    if (ai.cast) return this.castMove(ctx, ai, ai.cast);
    if (now >= ai.nextMoveAt) {
      const moves = MIRROR_MOVES[ctx.playerCharacter];
      const move = moves[ai.moveIndex % moves.length];
      if (move) {
        ai.moveIndex += 1;
        ai.cast = { move, firesAt: now + CAST_MS, shots: 0 };
        const name = getActiveAbility(ctx.playerCharacter, move.abilityId)?.name;
        if (name) ctx.onSystemMessage?.(`Eu: ${name}!`);
        return { x: npc.x, y: npc.y, state: "preAttack", trait: "windup" };
      }
    }

    tryMeleeAttack({
      npcX: npc.x,
      npcY: npc.y,
      playerX: targetX,
      playerY: targetY,
      range: MELEE_RANGE,
      cooldown: MELEE_COOLDOWN_MS,
      lastAttackRef,
      windup: ctx.meleeWindup,
      onHit: onMeleeHit,
    });
    if (Date.now() - lastAttackRef.current < STRIKE_POSE_MS) {
      return { x: npc.x, y: npc.y, state: "attack" };
    }
    const { x } = chasePlayer(npc, targetX, targetY, CHASE_SPEED, MELEE_RANGE);
    return { x, y: npc.y, state: x === npc.x ? "idle" : "walk" };
  }

  private castMove(
    ctx: BehaviorContext,
    ai: OtherSelfAI,
    cast: NonNullable<OtherSelfAI["cast"]>,
  ): BehaviorResult {
    const { npc, now, targetX } = ctx;
    const { move } = cast;
    if (now < cast.firesAt) {
      return { x: npc.x, y: npc.y, state: "preAttack", trait: "windup" };
    }

    const isNear = (radius: number) => Math.abs(targetX - npc.x) <= radius;
    let x = npc.x;
    switch (move.kind) {
      case "shots": {
        const sprite = move.sprites[cast.shots];
        if (sprite && now >= cast.firesAt + cast.shots * SHOT_EVERY_MS) {
          cast.shots += 1;
          this.shoot(ctx, sprite, move.damageType);
        }
        if (cast.shots < move.sprites.length) {
          return { x, y: npc.y, state: "attack" };
        }
        break;
      }
      case "behind":
        x = getBehindPlayerX(targetX, ctx.playerDirection, BEHIND_OFFSET);
        ctx.onMeleeHit(move.multiplier, move.damageType);
        break;
      case "blast":
        ctx.playSound?.("explosion");
        if (isNear(move.radius)) ctx.onMeleeHit(move.multiplier, move.damageType);
        break;
      case "curse":
        if (isNear(move.radius)) ctx.onApplyDebuff?.(move.status);
        break;
    }

    ai.cast = null;
    ai.nextMoveAt = now + MOVE_EVERY_MS;
    ctx.lastAttackRef.current = Date.now();
    return { x, y: npc.y, state: "attack" };
  }

  private shoot(
    ctx: BehaviorContext,
    sprite: string,
    damageType: MirrorMove["damageType"],
  ): void {
    const { npc, targetX, targetY } = ctx;
    ctx.setProjectile(
      createCommonProjectile({
        startX: npc.x,
        startY: npc.y - SHOT_HEIGHT,
        targetX,
        targetY: targetY - SHOT_HEIGHT,
        sprite,
        damageType,
      }),
    );
  }
}
