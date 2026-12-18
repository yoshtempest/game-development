import type { CharacterProgress } from "@/data/characters/defaultProgress";

import {
  FRIENDLY_PVP_LEVEL,
  FRIENDLY_PVP_STATS,
} from "@/gameRules/battle/friendlyPvp";

export function getBaseCharForBattle(
  friendlyLevel100: boolean,
  savedChar: CharacterProgress,
): CharacterProgress {
  if (!friendlyLevel100) return savedChar;
  return {
    ...savedChar,
    level: FRIENDLY_PVP_LEVEL,
    hunger: 100,
    stats: FRIENDLY_PVP_STATS,
  };
}
