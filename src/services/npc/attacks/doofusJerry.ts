import { getBehindPlayerX } from "@/gameRules/npc/movement";
import { DefaultNpcAttack } from "@/services/npc/npcAttack";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

const PORTAL_INTERVAL_MS = 4500;
/** Tempo dentro do portal: dá para virar antes de ele reaparecer. */
const INSIDE_PORTAL_MS = 650;
const BEHIND_OFFSET_PX = 90;

export type DoofusJerryAI = {
  nextPortalAt: number;
  /** Quando ele sai do portal; 0 = está na arena. */
  exitAt: number;
};

/**
 * Doofus Jerry persegue e bate como qualquer um, mas tem a Portal Gun: de
 * tempos em tempos entra num portal e sai atrás do jogador.
 */
export class DoofusJerryAttack extends DefaultNpcAttack {
  execute(ctx: BehaviorContext): BehaviorResult {
    const { npc, now, targetX, playerDirection, meleeWindup } = ctx;
    npc.ai ??= {};
    const ai = (npc.ai.doofusJerry ??= {
      nextPortalAt: now + PORTAL_INTERVAL_MS,
      exitAt: 0,
    });

    if (ai.exitAt > 0) {
      if (now < ai.exitAt) {
        return { x: npc.x, y: npc.y, state: "idle", hidden: true, trait: "untouchable" };
      }
      ai.exitAt = 0;
      ai.nextPortalAt = now + PORTAL_INTERVAL_MS;
      return {
        x: getBehindPlayerX(targetX, playerDirection, BEHIND_OFFSET_PX),
        y: npc.y,
        hidden: false,
      };
    }

    // Golpe armado sai antes: sumir no meio do aviso enganaria quem vai aparar.
    const isStriking = meleeWindup.isReady || meleeWindup.leftMs > 0;
    if (now >= ai.nextPortalAt && !isStriking) {
      ai.exitAt = now + INSIDE_PORTAL_MS;
      ctx.playSound?.("openPortal");
      return { x: npc.x, y: npc.y, state: "idle", hidden: true, trait: "untouchable" };
    }
    return { ...super.execute(ctx), hidden: false };
  }
}
