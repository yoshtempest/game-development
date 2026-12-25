import type { Character } from "@/utils/types/player/player";
import { CHARACTERS } from "@/data/characters/list";

export type CharacterStats = {
  strength: number;
  technique: number;
  spirit: number;
  resistance: number;
  tenacity: number;
  luck: number;
  points: number;
};

export type CharacterProgress = {
  level: number;
  xp: number;
  kills: number;
  hunger: number;
  sleep: number;
  coins: number;
  hyperCoins: number;
  stats: CharacterStats;
  /** Quanto a purificação somou a cada status; não conta como ponto gasto. */
  statBonus?: number;
  battleHP?: number | null;
  battleMana?: number | null;
};

export type CharactersProgress = Record<Character, CharacterProgress>;

function createDefaultProgress(): CharacterProgress {
  return {
    level: 1,
    xp: 0,
    kills: 0,
    hunger: 100,
    sleep: 100,
    coins: 0,
    hyperCoins: 0,
    stats: {
      strength: 1,
      technique: 1,
      spirit: 1,
      resistance: 1,
      tenacity: 1,
      luck: 1,
      points: 0,
    },
  };
}

export const defaultProgress: CharactersProgress = Object.fromEntries(
  CHARACTERS.map((c) => [c, createDefaultProgress()]),
) as CharactersProgress;
