import { NpcAttack } from "@/services/npc/npcAttack";
import { NPC_MELEE_COOLDOWN, STATE_ATTACK_COOLDOWN } from "@/data/cooldowns";
import { REI_PIU } from "@/data/npc/reiPiu";
import { chasePlayer } from "@/gameRules/npc/movement";
import { clampX } from "@/gameRules/movement/clampX";
import { tryMeleeAttack } from "@/gameRules/npc/attack";
import { createCommonProjectile } from "@/gameRules/npc/projectile/directionalProjectile";
import { canAttack, isNear } from "@/gameRules/npc/behavior";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

const MELEE_RANGE = 40;

export type ReiPiuAI = {
  phase: "throne" | "dive" | "fight" | "flight";
  phaseStartedAt: number;
  /** Altura do chão: o `y` com que ele entrou na arena. */
  groundY: number;
  fromX: number;
  targetX: number;
  lastFeatherAt: number;
};

function fight(ctx: BehaviorContext): BehaviorResult {
  const { npc, targetX, targetY, lastAttackRef, onMeleeHit } = ctx;

  const { x } = chasePlayer(npc, targetX, targetY, 1, MELEE_RANGE);

  tryMeleeAttack({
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

  if (!canAttack(lastAttackRef, STATE_ATTACK_COOLDOWN)) {
    return { x: npc.x, y: npc.y, state: "idle" as const };
  }

  return { x, y: npc.y };
}

/**
 * Piu Piu e, no alfa, o Rei Piu (#693): assiste do trono enquanto os pius
 * imperiais lutam por ele, desce num chute quando eles caem e, na luta, levanta
 * voo de tempos em tempos para arremessar penas. O ovo de fênix fica no
 * `useNpcVitality`.
 */
export class PiupiuAttack extends NpcAttack {
  constructor() {
    super("piupiu");
  }

  execute(ctx: BehaviorContext): BehaviorResult {
    return ctx.isAlfa ? this.executeKing(ctx) : fight(ctx);
  }

  private executeKing(ctx: BehaviorContext): BehaviorResult {
    const { npc } = ctx;
    const now = Date.now();
    npc.ai ??= {};
    npc.ai.reiPiu ??= {
      phase: "throne",
      phaseStartedAt: now,
      groundY: npc.y,
      fromX: npc.x,
      targetX: npc.x,
      lastFeatherAt: 0,
    };
    const ai = npc.ai.reiPiu;
    const elapsed = now - ai.phaseStartedAt;
    const enter = (phase: ReiPiuAI["phase"]) => {
      ai.phase = phase;
      ai.phaseStartedAt = now;
      ai.fromX = npc.x;
      ai.targetX = ctx.targetX;
    };

    switch (ai.phase) {
      case "throne": {
        // A espera mínima dá tempo de os pius imperiais entrarem em cena.
        if (elapsed >= REI_PIU.THRONE_MIN_MS && !ctx.hasMinions) enter("dive");
        return {
          x: clampX(REI_PIU.THRONE_X),
          y: ai.groundY - REI_PIU.THRONE_HEIGHT_PX,
          state: "idle",
          trait: "untouchable",
        };
      }
      case "dive": {
        const t = Math.min(1, elapsed / REI_PIU.DIVE_MS);
        const y = ai.groundY - REI_PIU.THRONE_HEIGHT_PX * (1 - t * t);
        const x = clampX(ai.fromX + (ai.targetX - ai.fromX) * t);
        if (t >= 1) {
          if (
            isNear(x, y, ctx.targetX, ctx.targetY, REI_PIU.DIVE_HIT_RANGE_PX)
          ) {
            ctx.onMeleeHit(REI_PIU.DIVE_DAMAGE);
          }
          ctx.playSound?.("explosion");
          enter("fight");
        }
        return { x, y, state: "kick" };
      }
      case "fight": {
        if (elapsed < REI_PIU.FLIGHT_COOLDOWN_MS) {
          return { ...fight(ctx), y: ai.groundY };
        }
        enter("flight");
        ai.lastFeatherAt = now;
        return { x: npc.x, y: ai.groundY, state: "preKick" };
      }
      case "flight": {
        if (elapsed >= REI_PIU.FLIGHT_MS) {
          enter("fight");
          return { x: npc.x, y: ai.groundY, state: "idle" };
        }
        if (now - ai.lastFeatherAt >= REI_PIU.FEATHER_EVERY_MS) {
          ai.lastFeatherAt = now;
          ctx.setProjectile(
            createCommonProjectile({
              startX: npc.x,
              startY: npc.y - REI_PIU.FEATHER_HAND_PX,
              targetX: ctx.targetX,
              targetY: ctx.targetY - REI_PIU.FEATHER_HAND_PX,
              sprite: "feather",
            }),
          );
        }
        return {
          x: npc.x,
          y: ai.groundY - getFlightHeight(elapsed),
          state: "walk",
        };
      }
    }
  }
}

/** Sobe, paira batendo asas e pousa. */
function getFlightHeight(elapsed: number): number {
  const rise = Math.min(1, elapsed / REI_PIU.TAKEOFF_MS);
  const land = Math.min(1, (REI_PIU.FLIGHT_MS - elapsed) / REI_PIU.TAKEOFF_MS);
  const hover = Math.sin(elapsed / 160) * REI_PIU.HOVER_PX;
  return Math.max(0, REI_PIU.FLIGHT_HEIGHT_PX * Math.min(rise, land) + hover);
}
