import { createConditionalTile } from "@/scenes/shared/factories";

import { HALL_ROUTES } from "@/scenes/shared/routes";
import { hasQuest } from "@/scenes/shared/helpers";

export const professorRoomOneTiles = [
  createConditionalTile(
    10,
    2,

    (_player, quests) => {
      if (hasQuest(quests, "help_jailson") && !hasQuest(quests, "x1_slimita")) {
        return HALL_ROUTES.JAILSON_TWO;
      }

      return HALL_ROUTES.JAILSON_ONE;
    },
  ),
];
