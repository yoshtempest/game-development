import { createPlate } from "@/scenes/shared/factories";
import { platePath } from "@/utils/paths";

/** Canto da quadra em que começa a trilha para a barragem. */
export const BARRAGEM_TRAIL = { x: 1, y: 8 } as const;

export const footballCourtPlates = [
  createPlate(platePath("common.webp"), 1, 7, "Trilha da Barragem: boa pesca!"),
];

/** Quem volta da barragem sai da trilha, e não da porta da biblioteca. */
export function getTrailReturn(
  lastPage?: LastPage,
): ExplorePosition | undefined {
  return lastPage?.startsWith("/barragem")
    ? { x: BARRAGEM_TRAIL.x + 1, y: BARRAGEM_TRAIL.y, direction: "right" }
    : undefined;
}
