import { createConditionalTile } from "@/scenes/shared/factories";

import {
  GUARD_BATTLE_ROUTES,
  HALL_ROUTES,
  PROFESSOR_ROOM_ROUTES,
} from "@/scenes/shared/routes";
import { hasAnyQuest, hasFlag } from "@/scenes/shared/helpers";

export const jailsonOneTiles = [
  createConditionalTile(
    9,
    12,

    (_player, quests) => {
      if (
        hasAnyQuest(quests, ["letter_delivery", "help_jailson", "x1_slimita"])
      ) {
        return HALL_ROUTES.AFTER_PCROOM_ONE;
      }

      return HALL_ROUTES.ONE;
    },
  ),

  createConditionalTile(
    8,
    12,

    (_player, quests) => {
      if (
        hasAnyQuest(quests, ["letter_delivery", "help_jailson", "x1_slimita"])
      ) {
        return HALL_ROUTES.AFTER_PCROOM_ONE;
      }

      return HALL_ROUTES.ONE;
    },
  ),
  createConditionalTile(15, 8, (_player, _quests, flags) =>
    hasFlag(flags, "vigiaJoao")
      ? PROFESSOR_ROOM_ROUTES.ONE
      : GUARD_BATTLE_ROUTES.JOAO,
  ),
];
