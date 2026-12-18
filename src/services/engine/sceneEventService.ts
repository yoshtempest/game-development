import { SFX_KEY } from "@/data/storageKeys";

import { evaluateSceneCondition } from "./sceneEvent/condition";
import type { SceneEventContext } from "./sceneEvent/context";
import { SceneSfxPool } from "./sceneEvent/sfxPool";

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
    getSfxVolume: () => number = () => {
      try {
        const raw = localStorage.getItem(SFX_KEY);
        return raw !== null ? Number(raw) : 50;
      } catch {
        return 50;
      }
    },
  ) {
    this.ctx = ctx;
    this.pool = new SceneSfxPool(getSfxVolume);
  }

  run(events: SceneEvent[] | undefined): void {
    if (!events) return;

    for (const event of events) {
      if (this.pool.isDisposed) return;

      switch (event.type) {
        case "conditional":
          this.run(
            evaluateSceneCondition(event.condition, this.ctx)
              ? event.then
              : event.else,
          );
          break;

        case "openModal":
          if (event.modal === "class") {
            this.ctx.setShowClassModal?.(true);
          }
          break;

        case "playSound":
          this.pool.play(event.src, event.volume);
          break;

        case "navigate":
          this.handleNavigate(event);
          // navegar encerra a sequência
          return;

        case "setFlag":
          this.ctx.setFlag?.(event.flagId);
          break;

        case "progressQuest":
          this.ctx.progressQuest?.(event.id, event.value);
          break;

        case "giveQuest":
          this.ctx.giveQuest?.(event.questId);
          break;

        case "addItem":
          this.ctx.addItem?.(event.itemId);
          break;

        case "removeItem":
          this.ctx.removeItem?.(event.itemId);
          break;

        case "giveItem":
          this.ctx.giveItem?.(event.itemId, event.npcName);
          break;

        case "npcGiveItem":
          this.ctx.npcGiveItem?.(event.itemId, event.npcName, event.npcImage);
          break;

        case "prepareTombstone":
          this.ctx.prepareTombstoneSpawn?.(event.locationId);
          break;

        case "log":
          console.log(event.message);
          break;
      }
    }
  }

  dispose(): void {
    this.pool.dispose();
  }

  private handleNavigate(
    event: Extract<SceneEvent, { type: "navigate" }>,
  ): void {
    const doNav = () =>
      this.ctx.navigate(event.to, {
        state: { from: this.ctx.location.pathname },
      });

    // Para rotas de batalha, adiciona delay extra para a transição (~1.5s).
    const isBattle =
      typeof event.to === "string" && event.to.includes("battle");
    const delay = event.delay ?? (isBattle ? 200 : 0);

    if (delay > 0) {
      this.pool.schedule(() => void doNav(), delay);
    } else {
      void doNav();
    }
  }
}
