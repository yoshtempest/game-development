import { GUARD_BATTLE_ROUTES } from "@/scenes/shared/routes";

export function getSecretPassageInitialPosition(
  lastPage?: LastPage,
): ExplorePosition {
  if (lastPage === GUARD_BATTLE_ROUTES.LANDO) {
    return { x: 8, y: 3, direction: "up" };
  }

  if (lastPage?.startsWith("/footballcourt")) {
    return { x: 8, y: 3, direction: "down" };
  }

  return { x: 8, y: 10, direction: "up" };
}
