import { HISTORY_QUESTS } from "./history";
import { SIDE_QUESTS } from "./sidequests";
import { BATTLE_QUESTS } from "./battle";
import { WORLD_QUESTS } from "./worlds";

export const QUESTS = {
  ...HISTORY_QUESTS,
  ...SIDE_QUESTS,
  ...BATTLE_QUESTS,
  ...WORLD_QUESTS,
} as const;

export { DAILY_QUEST_POOL } from "./daily";
export { WEEKLY_QUEST_POOL } from "./weekly";
