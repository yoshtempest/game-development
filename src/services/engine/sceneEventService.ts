import { evaluateSceneCondition } from "./sceneEvent/condition";
import type { SceneEventContext } from "./sceneEvent/context";
import { runSceneEventLeaf } from "./sceneEvent/dispatch";
import { SceneSfxPool } from "./sceneEvent/sfxPool";
import { readSfxVolume } from "./sceneEvent/volume";

export type { SceneEventContext } from "./sceneEvent/context";

/**
 * Motor de eventos de cena. `run` interpreta os eventos declarativos; o pool
 * concentra áudio e timers, e `dispose()` encerra tudo ao sair da cena.
 */
export class SceneEventService {
  private readonly ctx: SceneEventContext;
  private readonly pool: SceneSfxPool;

  constructor(
    ctx: SceneEventContext,
    getSfxVolume: () => number = readSfxVolume,
  ) {
    this.ctx = ctx;
    this.pool = new SceneSfxPool(getSfxVolume);
  }

  run(events: SceneEvent[] | undefined): void {
    if (!events) return;

    for (const event of events) {
      if (this.pool.isDisposed) return;

      if (event.type === "conditional") {
        this.run(
          evaluateSceneCondition(event.condition, this.ctx)
            ? event.then
            : event.else,
        );
        continue;
      }

      const keepGoing = runSceneEventLeaf(event, this.ctx, this.pool);
      if (!keepGoing) return;
    }
  }

  dispose(): void {
    this.pool.dispose();
  }
}
