import type { Character } from "@/utils/types/player/player";
import type {
  CharacterStats,
  CharactersProgress,
} from "@/data/characters/defaultProgress";

export type CharacterProgressContextType = {
  progress: CharactersProgress;
  addXP: (character: Character, amount: number) => void;
  /** Concede XP bruto (sem multiplicadores/buffs), usado pelo painel admin. */
  grantXP: (character: Character, amount: number) => void;
  addCoins: (character: Character, amount: number) => void;
  addHyperCoins: (character: Character, amount: number) => void;
  addStat: (
    character: Character,
    stat: keyof Omit<CharacterStats, "points">,
  ) => void;
  /** Devolve todos os pontos de status gastos. */
  refundStats: (character: Character) => void;
  /** Bônus do lago do Pântano Tóxico, uma vez por personagem. */
  purify: (character: Character) => void;
  incrementKills: (character: Character) => void;
  reduceHunger: (character: Character, amount: number) => void;
  restoreHunger: (character: Character, amount: number) => void;
  resetHunger: (character: Character) => void;
  setHunger: (character: Character, value: number) => void;
  reduceSleep: (character: Character, amount: number) => void;
  restoreSleep: (character: Character, amount: number) => void;
  resetSleep: (character: Character) => void;
  setSleep: (character: Character, value: number) => void;
  setBattleHP: (character: Character, hp: number | null) => void;
  setBattleMana: (character: Character, mana: number | null) => void;
  getXPToNextLevel: (level: number) => number;
};
