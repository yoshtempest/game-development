import { NpcAttack, DefaultNpcAttack } from "@/services/npc/npcAttack";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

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
 * Fase 2 ainda é o ataque padrão: a fusão "Maria Maria" (batalha de
 * sobrevivência de 1 minuto, issue #298) fica para a próxima entrega. Manter
 * o fallback explícito evita que a fase 2 reaproveite os golpes da Marquesa
 * como se fossem da fusão.
 */
const PHASE_2_PLACEHOLDER = new DefaultNpcAttack("planetarySisters");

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
 * As fases vivem em `phases.ts`; aqui só fica o despacho por tick.
 */
export class PlanetarySistersAttack extends NpcAttack {
  constructor() {
    super("planetarySisters");
  }

  execute(ctx: BehaviorContext): BehaviorResult {
    if (ctx.npcPhase >= 2) return PHASE_2_PLACEHOLDER.execute(ctx);

    const { npc } = ctx;
    if (!npc.ai) npc.ai = {};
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
