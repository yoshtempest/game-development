import { GUARD_BATTLE_ROUTES } from "@/scenes/shared/routes";

export function getThirdClassInitialPosition(
  lastPage?: LastPage,
): ExplorePosition {
  if (lastPage === GUARD_BATTLE_ROUTES.JOAQUIM) {
    return { x: 10, y: 3, direction: "up" };
  }

  if (lastPage?.startsWith("/library")) {
    return { x: 10, y: 3, direction: "down" };
  }

  if (lastPage === "/brodiclass/one") {
    return { x: 4, y: 7, direction: "right" };
  }

  return { x: 9, y: 11, direction: "up" };
}
