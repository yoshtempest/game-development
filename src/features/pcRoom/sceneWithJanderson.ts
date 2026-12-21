import { JANDERSON_IDLE_SPRITE } from "./useJandersonExit";

type JandersonState = {
  id: string;
  src: string;
  gridX: number;
  gridY: number;
  direction: Direction;
  moveMs: number;
};

/** Troca o sprite do Janderson pelo estado corrente da saída dele. */
export function buildPcRoomSceneWithJanderson(
  scene: SceneConfig | undefined,
  isClassScene: boolean,
  janderson: JandersonState,
): SceneConfig | null {
  if (!scene) return null;
  if (!isClassScene) return scene;

  return {
    ...scene,
    npcs: (scene.npcs ?? []).map((npc) =>
      npc.src === JANDERSON_IDLE_SPRITE
        ? {
            ...npc,
            id: janderson.id,
            src: janderson.src,
            gridX: janderson.gridX,
            gridY: janderson.gridY,
            direction: janderson.direction,
            moveMs: janderson.moveMs,
          }
        : npc,
    ),
  };
}
