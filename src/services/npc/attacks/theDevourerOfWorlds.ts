import { NpcAttack } from "@/services/npc/npcAttack";
import { NPC_MELEE_COOLDOWN } from "@/data/cooldowns";
import { chasePlayer } from "@/gameRules/npc/movement";
import { tryMeleeAttack } from "@/gameRules/npc/attack";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

const MELEE_RANGE = 70;
/** Tempo dormindo antes de acordar, como o Snorlax que fecha o caminho. */
const SLEEP_MS = 2500;
/** A cada intervalo acordado ele devora algo e cresce, até o teto. */
const GROWTH_EVERY_MS = 10_000;
const MAX_GROWTH = 6;
const DAMAGE_PER_GROWTH = 0.35;
const SCALE_PER_GROWTH = 0.12;
const SPEED_PER_GROWTH = 0.08;

/**
 * O Devorador de mundos (#71): quanto mais tempo passa vivo, mais forte, rápido
 * e maior fica.
 */
export class TheDevourerOfWorldsAttack extends NpcAttack {
  execute(ctx: BehaviorContext): BehaviorResult {
    const { npc, targetX, targetY, lastAttackRef, onMeleeHit } = ctx;
    npc.ai ??= {};
    npc.ai.devourer ??= { bornAt: Date.now(), growth: 0 };
    const ai = npc.ai.devourer;

    const awakeMs = Date.now() - ai.bornAt - SLEEP_MS;
    if (awakeMs < 0) return { x: npc.x, y: npc.y, state: "idle" };

    const growth = Math.min(MAX_GROWTH, Math.floor(awakeMs / GROWTH_EVERY_MS));
    if (growth > ai.growth) {
      ai.growth = growth;
      ctx.onSystemMessage?.("O Devorador de mundos devorou mais um pedaço.");
    }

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
      multiplier: 1 + growth * DAMAGE_PER_GROWTH,
    });

    const { x } = chasePlayer(
      npc,
      targetX,
      targetY,
      1 + growth * SPEED_PER_GROWTH,
      MELEE_RANGE,
    );
    return { x, y: npc.y, scale: 1 + growth * SCALE_PER_GROWTH };
  }
}
