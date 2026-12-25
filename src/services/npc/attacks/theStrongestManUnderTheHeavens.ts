import { NpcAttack } from "@/services/npc/npcAttack";
import { chasePlayer } from "@/gameRules/npc/movement";
import { tryMeleeAttack } from "@/gameRules/npc/attack";
import type { NPCBattleState } from "@/utils/types/npc/npc";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

const MELEE_RANGE = 55;
const CHASE_SPEED = 1.8;
const STRIKE_COOLDOWN_MS = 420;
/** Curto: o aviso cheio comeria a sequência rápida, que é a luta dele. */
const STRIKE_WINDUP_MS = 200;
const STRIKE_POSE_MS = 220;

/** Só socos e chutes, sempre em sequência; o último dedo no olho cega. */
const STRIKES: readonly {
  state: NPCBattleState["state"];
  multiplier: number;
  blinds?: boolean;
}[] = [
  { state: "punch", multiplier: 0.7 },
  { state: "kick", multiplier: 0.9 },
  { state: "punch", multiplier: 0.7 },
  { state: "kick", multiplier: 1.1 },
  { state: "punch", multiplier: 0.5, blinds: true },
];

/**
 * O Homem mais forte abaixo dos céus (#70): cola no jogador e não para de
 * bater. A esquiva e a resistência dele ficam em `gameRules/battle/npc/npcGuard`.
 */
export class TheStrongestManUnderTheHeavensAttack extends NpcAttack {
  execute(ctx: BehaviorContext): BehaviorResult {
    const { npc, targetX, targetY, lastAttackRef, onMeleeHit } = ctx;
    npc.ai ??= {};
    npc.ai.strongestMan ??= { strikes: 0 };
    const ai = npc.ai.strongestMan;
    const strike = STRIKES[ai.strikes % STRIKES.length];
    if (!strike) return { x: npc.x, y: npc.y };

    const hit = tryMeleeAttack({
      npcX: npc.x,
      npcY: npc.y,
      playerX: targetX,
      playerY: targetY,
      range: MELEE_RANGE,
      cooldown: STRIKE_COOLDOWN_MS,
      lastAttackRef,
      windup: ctx.meleeWindup,
      windupMs: STRIKE_WINDUP_MS,
      onHit: onMeleeHit,
      multiplier: strike.multiplier,
    });
    if (hit) {
      ai.strikes += 1;
      if (strike.blinds) ctx.onApplyDebuff?.("blind");
      return { x: npc.x, y: npc.y, state: strike.state };
    }
    if (Date.now() - lastAttackRef.current < STRIKE_POSE_MS) {
      return { x: npc.x, y: npc.y, state: npc.state };
    }

    const { x } = chasePlayer(npc, targetX, targetY, CHASE_SPEED, MELEE_RANGE);
    return { x, y: npc.y, state: x === npc.x ? "idle" : "run" };
  }
}
