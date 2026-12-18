import type { SceneCondition, SceneEventContext } from "./context";

/** Avalia todas as cláusulas de um evento `conditional` (AND lógico). */
export function evaluateSceneCondition(
  condition: SceneCondition,
  ctx: SceneEventContext,
): boolean {
  const {
    hasItem,
    notHasItem,
    hasQuest,
    notHasQuest,
    hasFlag,
    notHasFlag,
    lastPage,
    notLastPage,
  } = condition;

  const lastPageValue = ctx.location.state?.from;

  return (
    (!hasItem || !!ctx.hasItem?.(hasItem)) &&
    (!notHasItem || !ctx.hasItem?.(notHasItem)) &&
    (!hasQuest || !!ctx.hasQuest?.(hasQuest)) &&
    (!notHasQuest || !ctx.hasQuest?.(notHasQuest)) &&
    (!hasFlag || !!ctx.hasFlag?.(hasFlag)) &&
    (!notHasFlag || !ctx.hasFlag?.(notHasFlag)) &&
    (!lastPage || lastPageValue === lastPage) &&
    (!notLastPage || lastPageValue !== notLastPage)
  );
}
