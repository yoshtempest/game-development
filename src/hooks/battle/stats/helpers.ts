import type { CharacterProgress } from "@/utils/types/characterProgress";
import type { ElementType } from "@/utils/types/element";
import type { Stats } from "@/utils/types/stats";

import {
  FRIENDLY_PVP_LEVEL,
  FRIENDLY_PVP_STATS,
} from "@/gameRules/battle/friendlyPvp";

export type EquipmentBonus = Partial<Stats> & { maxHpDamage?: number; trueDamage?: number };

export type TitleBonus = {
  hp: number;
  damage: number;
  mana: number;
  armor: number;
  shield: number;
  luck: number;
  elementDamage: Partial<Record<ElementType, number>>;
};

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
