import { NpcAttack } from "@/services/npc/npcAttack";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

import { NUKE_TRIGGER_MS, initManimAi } from "./state";
import {
  runAtom,
  runChase,
  runNuke,
  runPotion,
  runProblem,
  runTaBom,
  startManimMove,
} from "./phases";

/**
 * Manim, o professor de química (issue #292).
 *
 * Persegue e dá melee entre os golpes; a cada `MANIM_MOVE_COOLDOWN` entra no
 * próximo golpe da rotação. Independente da rotação, ao completar
 * `NUKE_TRIGGER_MS` de batalha ele interrompe o que estiver fazendo e solta
 * as bombas, que matam o jogador.
 *
 * Todo dano passa pelos funis do `useNpcAI` (`onMeleeHit`, `onFixedHit`,
 * `onExecutePlayer`) e todo status por `onApplyDebuff` → `applyPlayerStatus`,
 * para co-op e armadura enxergarem os golpes como qualquer outro.
 *
 * As fases vivem em `phases.ts`; aqui só fica o despacho por tick.
 */
export class ManimAttack extends NpcAttack {
  constructor() {
    super("manim");
  }

  execute(ctx: BehaviorContext): BehaviorResult {
    const { npc } = ctx;
    const now = Date.now();

    if (!npc.ai) npc.ai = {};
    if (!npc.ai.manim) npc.ai.manim = initManimAi(now);
    const ai = npc.ai.manim;

    if (ai.move !== "nuke" && now - ai.battleStart >= NUKE_TRIGGER_MS) {
      startManimMove(ai, "nuke", now);
    }

    switch (ai.move) {
      case "nuke":
        return runNuke(ai, ctx, now);
      case "atom":
        return runAtom(ai, ctx, now);
      case "potion":
        return runPotion(ai, ctx, now);
      case "problem":
        return runProblem(ai, ctx, now);
      case "taBom":
        return runTaBom(ai, ctx, now);
      case "chase":
        return runChase(ai, ctx, now);
    }
  }
}

export { endManimMove, startManimMove } from "./phases";
