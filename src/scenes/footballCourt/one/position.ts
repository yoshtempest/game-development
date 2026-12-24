import { getTrailReturn } from "@/scenes/footballCourt/trail";

export function getFootballCourtOneInitialPosition(
  lastPage?: LastPage,
): ExplorePosition {
  return getTrailReturn(lastPage) ?? { x: 8, y: 10, direction: "up" };
}
