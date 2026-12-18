import { createQuests } from "@/utils/quest/createQuest";
import { battleQuests1 } from "./battleGroups/quests1";
import { battleQuests2 } from "./battleGroups/quests2";

/** Quests de batalha divididas por arco e remontadas aqui. */
export const BATTLE_QUESTS = createQuests({
  ...battleQuests1,
  ...battleQuests2,
});
