import { NpcAttack } from "@/services/npc/npcAttack";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

import { initFusionAi, tickFusion } from "./fusion";
import { initPlanetarySistersAi } from "./state";
import {
  chooseSistersAction,
  finishJumpRecovery,
  finishParryFall,
  tickSistersJump,
  tickSistersSlam,
  tickSistersSpin,
} from "./phases";

/**
 * Marquesa — a irmã planetária que é o NPC principal da fase 1. A Netali
 * entra como companheira (summon com barra de vida própria, ver
 * `BATTLE_COMPANIONS`), então esta IA só cuida dos golpes da Marquesa:
 * marreta básica, pulo com marreta, marretada lenta no chão (área frontal,
 * cai para frente ao sofrer parry) e giro de 2s.
 *
 * Com HP 0 na fase 1 ela fica caída sem agir: o lifecycle segura a troca de
 * fase até a Netali também cair ("fase 2 no momento em que ambas morrem").
 *
 * Na fase 2 as duas viram a Maria Maria (`fusion.ts`). Os golpes da fase 1
 * vivem em `phases.ts`; aqui só fica o despacho por tick.
 */
export class PlanetarySistersAttack extends NpcAttack {
  constructor() {
    super("planetarySisters");
  }

  execute(ctx: BehaviorContext): BehaviorResult {
    const { npc } = ctx;
    if (!npc.ai) npc.ai = {};

    if (ctx.npcPhase >= 2) {
      npc.ai.sistersFusion ??= initFusionAi(ctx.now);
      return tickFusion(ctx, npc.ai.sistersFusion);
    }

    if (!npc.ai.planetarySisters) {
      npc.ai.planetarySisters = initPlanetarySistersAi();
    }
    const ai = npc.ai.planetarySisters;

    if ((ctx.npcHp ?? 1) <= 0) {
      return { x: npc.x, y: BATTLE_SPAWN.npc.y, state: "fall" };
    }

    const now = Date.now();
    switch (ai.action) {
      case "jump":
        return tickSistersJump(ctx, ai, now);
      case "jumpLanding": {
        const result = finishJumpRecovery(ctx, ai, now);
        if (result) return result;
        break;
      }
      case "slamWindUp":
      case "slamImpact":
        return tickSistersSlam(ctx, ai, now);
      case "fallen": {
        const result = finishParryFall(ctx, ai, now);
        if (result) return result;
        break;
      }
      case "spin":
        return tickSistersSpin(ctx, ai, now);
      case "idle":
        break;
    }

    return chooseSistersAction(ctx, ai, now);
  }
}
