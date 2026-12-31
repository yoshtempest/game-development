import type { CharacterProgress } from "@/data/characters/defaultProgress";

import {
  FRIENDLY_PVP_LEVEL,
  FRIENDLY_PVP_STATS,
} from "@/gameRules/battle/friendlyPvp";

export function getBaseCharForBattle(
  friendlyLevel100: boolean,
  savedChar: CharacterProgress,
  forcedLevel?: number,
): CharacterProgress {
  if (friendlyLevel100) {
    return {
      ...savedChar,
      level: FRIENDLY_PVP_LEVEL,
      hunger: 100,
      stats: FRIENDLY_PVP_STATS,
    };
  }
  if (forcedLevel != null) {
    return {
      ...savedChar,
      level: forcedLevel,
      hunger: 100,
      stats: {
        strength: forcedLevel,
        technique: Math.max(10, Math.floor(forcedLevel / 2)),
        spirit: forcedLevel,
        resistance: forcedLevel,
        tenacity: forcedLevel,
        luck: 1,
        points: 0,
      },
    };
  }
  return savedChar;
}
