import type { Character } from "@/utils/types/player/player";
import type {
  CharacterProgress,
  CharacterStats,
  CharactersProgress,
} from "@/data/characters/defaultProgress";
import { MAX_HUNGER } from "@/data/player/hunger";
import { MAX_SLEEP } from "@/data/player/sleep";
import {
  applyLevelUpStats,
  getXPToNextLevel,
} from "@/utils/character/progress";

export type XpGainResult = {
  level: number;
  xp: number;
  hunger: number;
  sleep: number;
  battleHP: number | null | undefined;
  battleMana: number | null | undefined;
  stats: CharacterStats;
  levelsGained: number;
};

/**
 * Resolve o ganho de XP de um personagem: consome XP até esgotar os degraus
 * de nível, zera fome/sono e libera battleHP/battleMana em cada level up.
 * Os efeitos sonoros ficam no provider, fora do updater do storage.
 */
export function applyXpGain(
  char: CharacterProgress,
  amount: number,
): XpGainResult {
  let newXP = char.xp + amount;
  let newLevel = char.level;
  let levelsGained = 0;

  let xpNeeded = getXPToNextLevel(newLevel);

  let newHunger = char.hunger;
  let newSleep = char.sleep;

  while (newXP >= xpNeeded) {
    newXP -= xpNeeded;
    newLevel++;
    levelsGained++;
    newHunger = MAX_HUNGER;
    newSleep = MAX_SLEEP;
    xpNeeded = getXPToNextLevel(newLevel);
  }

  return {
    level: newLevel,
    xp: newXP,
    hunger: newHunger,
    sleep: newSleep,
    battleHP: levelsGained > 0 ? null : char.battleHP,
    battleMana: levelsGained > 0 ? null : char.battleMana,
    stats: applyLevelUpStats(char.stats, levelsGained),
    levelsGained,
  };
}

/** Aplica o campo resultante de um level up ao progresso do personagem. */
export function toCharacterProgress(
  char: CharacterProgress,
  gain: XpGainResult,
): CharacterProgress {
  return {
    ...char,
    level: gain.level,
    xp: gain.xp,
    hunger: gain.hunger,
    sleep: gain.sleep,
    battleHP: gain.battleHP,
    battleMana: gain.battleMana,
    stats: gain.stats,
  };
}

/** Atalho para os updaters que só trocam campos do personagem. */
export function patchCharacter(
  prev: CharactersProgress,
  character: Character,
  patch: (char: CharacterProgress) => CharacterProgress,
): CharactersProgress {
  return { ...prev, [character]: patch(prev[character]) };
}

/** Distribui um ponto de status, com o efeito colateral de tenacity em resistência. */
export function applyStatPoint(
  char: CharacterProgress,
  stat: keyof Omit<CharacterStats, "points">,
): CharacterProgress {
  const updatedStats = {
    ...char.stats,
    [stat]: (char.stats[stat] || 0) + 1,
    points: char.stats.points - 1,
  };

  if (stat === "resistance") {
    updatedStats.tenacity = (char.stats.tenacity || 1) + 1;
  }

  return { ...char, stats: updatedStats };
}
