import { DefaultNpcAttack } from "@/services/npc/defaultNpcAttack";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

const SHRINE_INTERVAL_MS = 5500;

/**
 * Sukuna (20 dedos) em Shibuya (#933): na Fase 2 abre o Santuário Malevolente
 * e dispara cortes de domínio periódicos, forçando uma luta de domínio contra
 * o Natsuki nível 50.
 */
export class SukunaAttack extends DefaultNpcAttack {
  private lastShrineAt = 0;
  private announcedDomain = false;

  override execute(ctx: BehaviorContext): BehaviorResult {
    if (ctx.npcPhase < 2) {
      this.announcedDomain = false;
      this.lastShrineAt = 0;
      return super.execute(ctx);
    }

    if (!this.announcedDomain) {
      this.announcedDomain = true;
      this.lastShrineAt = ctx.now;
      ctx.playSound?.("domainInitiate");
      ctx.onSystemMessage?.(
        "Sukuna expandiu o Santuário Malevolente! Use a Expansão de Domínio do Natsuki!",
      );
    } else if (ctx.now - this.lastShrineAt >= SHRINE_INTERVAL_MS) {
      this.lastShrineAt = ctx.now;
      ctx.playSound?.("knifeCut");
      ctx.onMeleeHit(1.2, "magical", true);
    }

    return super.execute(ctx);
  }
}
