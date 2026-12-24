import { NpcAttack } from "@/services/npc/npcAttack";
import { createCommonProjectile } from "@/gameRules/npc/projectile/directionalProjectile";
import { rangedChaseBehavior } from "@/gameRules/npc/rangedChaseBehavior";
import { NPC_MELEE_COOLDOWN, NPC_PROJECTILE_COOLDOWN } from "@/data/cooldowns";
import { FOUR_HUNDRED_MS } from "@/data/ms";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

const MELEE_RANGE = 60;
/** Altura da mão: a chama sai do peito dele e mira o peito do jogador. */
const CAST_HEIGHT = 110;
/** Uma chama em cada três deixa o jogador queimando. */
const BURN_CHANCE = 0.35;

/**
 * Baal (issue #73): a "Chama Negra" do bestiário. Atira fogo que pode queimar
 * e bate de perto com a mesma magia, então quem veste armadura mágica sofre
 * menos dos dois.
 */
export class BaalAttack extends NpcAttack {
  execute(ctx: BehaviorContext): BehaviorResult {
    return rangedChaseBehavior(ctx, {
      projectileCooldown: NPC_PROJECTILE_COOLDOWN,
      idleDuration: FOUR_HUNDRED_MS,
      projectileDamageKind: "magical",
      melee: {
        range: MELEE_RANGE,
        cooldown: NPC_MELEE_COOLDOWN,
        damageKind: "magical",
      },
      createProjectile: ({ npc, playerX, playerY }) =>
        createCommonProjectile({
          startX: npc.x,
          startY: npc.y - CAST_HEIGHT,
          targetX: playerX,
          targetY: playerY - CAST_HEIGHT,
          sprite: "fireball",
          onHitStatus: { status: "burn", chance: BURN_CHANCE },
        }),
    });
  }
}
