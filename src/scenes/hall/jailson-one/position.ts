import { GUARD_BATTLE_ROUTES } from "@/scenes/shared/routes";

export function getJailsonOneInitialPosition(
  lastPage?: LastPage,
): ExplorePosition {
  if (lastPage === "/hall/jailson-two") {
    return { x: 9, y: 2, direction: "up" };
  }

  if (lastPage === GUARD_BATTLE_ROUTES.JOAO) {
    return { x: 14, y: 8, direction: "up" };
  }

  if (lastPage === "/professorRoom/one") {
    return { x: 14, y: 8, direction: "left" };
  }

  return { x: 9, y: 11, direction: "up" };
}
