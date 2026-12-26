import {
  GUARD_STEP_MS,
  type GuardConfig,
  type GuardPose,
} from "@/data/scene/guards";
import type { SceneNPCData } from "@/utils/types/maps/exploreScene";

export type GuardSceneOverride = {
  /** O vigia já foi embora e não aparece mais na cena. */
  hasLeft: boolean;
  /** Pose corrente da animação de saída, quando o vigia está indo embora. */
  leavingPose: GuardPose | null;
  /** Interação ao falar diretamente com o vigia antes de derrotá-lo. */
  onTalk?: () => void;
};

/**
 * Aplica o estado atual do vigia sobre os NPCs da cena:
 * - se já foi embora (`hasLeft`), remove o NPC;
 * - se está indo embora (`leavingPose`), substitui sprite/posição/moveMs;
 * - enquanto guarda a porta, conecta a interação direta de conversa.
 */
export function applyGuardToScene(
  scene: SceneConfig | undefined,
  guard: GuardConfig | undefined,
  state: GuardSceneOverride,
): SceneConfig | undefined {
  if (!scene || !guard) return scene;

  const npcs = scene.npcs ?? [];
  const nextNpcs: SceneNPCData[] = [];

  for (const npc of npcs) {
    if (npc.id !== guard.id) {
      nextNpcs.push(npc);
      continue;
    }

    if (state.hasLeft) continue;

    if (state.leavingPose) {
      nextNpcs.push({
        ...npc,
        src: state.leavingPose.src,
        gridX: state.leavingPose.gridX,
        gridY: state.leavingPose.gridY,
        direction: state.leavingPose.direction,
        flipX: state.leavingPose.flipX,
        moveMs: GUARD_STEP_MS,
        interaction: undefined,
      });
      continue;
    }

    nextNpcs.push(
      state.onTalk
        ? {
            ...npc,
            interaction: () => state.onTalk?.(),
          }
        : npc,
    );
  }

  return {
    ...scene,
    npcs: nextNpcs,
  };
}
