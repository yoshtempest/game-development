import { PET_MAX_LEVEL } from "@/data/characters/pets/petProgress";
import type { PetProgress } from "@/data/characters/pets/petProgress";
import { getPetXPToNextLevel } from "@/utils/character/petProgress";

/**
 * Aplica XP ao progresso de um pet, subindo quantos níveis forem possíveis.
 * `onLevelUp` é chamado uma vez por nível conquistado (som de subida).
 */
export function applyPetXP(
  current: PetProgress,
  amount: number,
  petClass: NPCClass,
  onLevelUp: () => void,
): PetProgress {
  let newXP = current.xp + amount;
  let newLevel = current.level;

  while (newLevel < PET_MAX_LEVEL) {
    const xpNeeded = getPetXPToNextLevel(newLevel, petClass);
    if (newXP < xpNeeded) break;
    newXP -= xpNeeded;
    newLevel++;
    onLevelUp();
  }

  if (newLevel >= PET_MAX_LEVEL) newXP = 0;

  return { level: newLevel, xp: newXP };
}
