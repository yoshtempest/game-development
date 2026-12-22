import type { SceneEventContext } from "./context";
import type { SceneSfxPool } from "./sfxPool";

type LeafEvent = Exclude<SceneEvent, { type: "conditional" }>;

/**
 * Executa um evento folha. Devolve `false` quando a sequência deve parar
 * (navegação), mantendo o `return` do loop original.
 */
export function runSceneEventLeaf(
  event: LeafEvent,
  ctx: SceneEventContext,
  pool: SceneSfxPool,
): boolean {
  switch (event.type) {
    case "openModal":
      if (event.modal === "class") {
        ctx.setShowClassModal?.(true);
      }
      break;

    case "playSound":
      pool.play(event.src, event.volume);
      break;

    case "navigate":
      handleNavigate(event, ctx, pool);
      // navegar encerra a sequência
      return false;

    case "setFlag":
      ctx.setFlag?.(event.flagId);
      break;

    case "progressQuest":
      ctx.progressQuest?.(event.id, event.value);
      break;

    case "giveQuest":
      ctx.giveQuest?.(event.questId);
      break;

    case "addItem":
      ctx.addItem?.(event.itemId);
      break;

    case "removeItem":
      ctx.removeItem?.(event.itemId);
      break;

    case "giveItem":
      ctx.giveItem?.(event.itemId, event.npcName);
      break;

    case "npcGiveItem":
      ctx.npcGiveItem?.(event.itemId, event.npcName, event.npcImage);
      break;

    case "prepareTombstone":
      ctx.prepareTombstoneSpawn?.(event.locationId);
      break;

    case "log":
      console.log(event.message);
      break;
  }

  return true;
}

function handleNavigate(
  event: Extract<SceneEvent, { type: "navigate" }>,
  ctx: SceneEventContext,
  pool: SceneSfxPool,
): void {
  const doNav = () =>
    ctx.navigate(event.to, {
      state: { from: ctx.location.pathname },
    });

  // Para rotas de batalha, adiciona delay extra para a transição (~1.5s).
  const isBattle = typeof event.to === "string" && event.to.includes("battle");
  const delay = event.delay ?? (isBattle ? 200 : 0);

  if (delay > 0) {
    pool.schedule(() => void doNav(), delay);
  } else {
    void doNav();
  }
}
