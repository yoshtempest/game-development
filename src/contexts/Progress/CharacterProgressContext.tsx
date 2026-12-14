import {
  createContext,
  useContext,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import type { Character } from "@/utils/types/player/player";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { CHARACTER_PROGRESS_KEY } from "@/data/storageKeys";
import type {
  CharacterStats,
  CharactersProgress,
} from "@/data/characters/defaultProgress";
import { defaultProgress } from "@/data/characters/defaultProgress";
import {
  normalizeProgress,
  applyLevelUpStats,
  getXPToNextLevel as getXPToNextLevelUtil,
} from "@/utils/character/progress";
import { getXpBuffMultiplier } from "@/utils/buffs/xpBuff";
import { DIFFICULTY_XP_MULTIPLIER } from "@/data/player/xp";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import { useSettings } from "@/hooks/settings/useSetting";
import { useQueuedSounds } from "@/hooks/audio/useQueuedSounds";
import { MAX_HUNGER } from "@/data/player/hunger";
import { MAX_SLEEP } from "@/data/player/sleep";

type ContextType = {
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

const CharacterProgressContext = createContext<ContextType | null>(null);
const STORAGE_KEY = CHARACTER_PROGRESS_KEY;

export function CharacterProgressProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [progress, setProgress] = useCompressedStorage(
    STORAGE_KEY,
    defaultProgress,
    normalizeProgress,
  );
  const { difficulty } = useSettings();
  const { playSound } = useSoundEffects();

  const { push, clear } = useQueuedSounds(playSound, progress);

  // ⭐ XP + LEVEL + POINTS
  const addXP = useCallback(
    (character: Character, amount: number) => {
      const isSunday = new Date().getDay() === 0;
      const xpBuff = getXpBuffMultiplier();
      const difficultyMultiplier = DIFFICULTY_XP_MULTIPLIER[difficulty] ?? 1;
      const finalAmount = Math.floor(
        amount * (isSunday ? 2 : 1) * xpBuff * difficultyMultiplier,
      );

      setProgress((prev) => {
        clear();

        const char = prev[character];

        let newXP = char.xp + finalAmount;
        let newLevel = char.level;
        let levelsGained = 0;

        let xpNeeded = getXPToNextLevelUtil(newLevel);

        let newHunger = char.hunger;
        let newSleep = char.sleep;

        while (newXP >= xpNeeded) {
          newXP -= xpNeeded;
          newLevel++;
          levelsGained++;
          newHunger = MAX_HUNGER; // level up → hunger reset to 100%
          newSleep = MAX_SLEEP; // level up → sleep reset to 100%
          push("levelUp");
          xpNeeded = getXPToNextLevelUtil(newLevel);
        }

        return {
          ...prev,
          [character]: {
            ...char,
            level: newLevel,
            xp: newXP,
            hunger: newHunger,
            sleep: newSleep,
            battleHP: levelsGained > 0 ? null : char.battleHP,
            battleMana: levelsGained > 0 ? null : char.battleMana,
            stats: applyLevelUpStats(char.stats, levelsGained),
          },
        };
      });
    },
    [difficulty, setProgress, clear, push],
  );

  // 🛠️ XP BRUTO (admin): sem multiplicadores/buffs e sem som de level up.
  const grantXP = useCallback(
    (character: Character, amount: number) => {
      if (!Number.isFinite(amount) || amount <= 0) return;

      setProgress((prev) => {
        const char = prev[character];
        if (!char) return prev;

        let newXP = char.xp + Math.floor(amount);
        let newLevel = char.level;
        let levelsGained = 0;
        let xpNeeded = getXPToNextLevelUtil(newLevel);
        let newHunger = char.hunger;
        let newSleep = char.sleep;

        while (newXP >= xpNeeded) {
          newXP -= xpNeeded;
          newLevel++;
          levelsGained++;
          newHunger = MAX_HUNGER;
          newSleep = MAX_SLEEP;
          xpNeeded = getXPToNextLevelUtil(newLevel);
        }

        return {
          ...prev,
          [character]: {
            ...char,
            level: newLevel,
            xp: newXP,
            hunger: newHunger,
            sleep: newSleep,
            battleHP: levelsGained > 0 ? null : char.battleHP,
            battleMana: levelsGained > 0 ? null : char.battleMana,
            stats: applyLevelUpStats(char.stats, levelsGained),
          },
        };
      });
    },
    [setProgress],
  );

  // 💀 INCREMENTAR KILLS
  const incrementKills = useCallback(
    (character: Character) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: {
            ...char,
            kills: (char.kills ?? 0) + 1,
          },
        };
      });
    },
    [setProgress],
  );

  // 🪙 MOEDAS
  const addCoins = useCallback(
    (character: Character, amount: number) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: {
            ...char,
            coins: (char.coins ?? 0) + amount,
          },
        };
      });
    },
    [setProgress],
  );

  const addHyperCoins = useCallback(
    (character: Character, amount: number) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: {
            ...char,
            hyperCoins: (char.hyperCoins ?? 0) + amount,
          },
        };
      });
    },
    [setProgress],
  );

  // 🍽️ FOME
  const reduceHunger = useCallback(
    (character: Character, amount: number) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: {
            ...char,
            hunger: Math.max(0, char.hunger - amount),
          },
        };
      });
    },
    [setProgress],
  );

  const restoreHunger = useCallback(
    (character: Character, amount: number) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: {
            ...char,
            hunger: Math.min(MAX_HUNGER, char.hunger + amount),
          },
        };
      });
    },
    [setProgress],
  );

  const resetHunger = useCallback(
    (character: Character) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: { ...char, hunger: MAX_HUNGER },
        };
      });
    },
    [setProgress],
  );

  const setHunger = useCallback(
    (character: Character, value: number) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: {
            ...char,
            hunger: Math.max(0, Math.min(MAX_HUNGER, value)),
          },
        };
      });
    },
    [setProgress],
  );

  // 😴 SONO
  const reduceSleep = useCallback(
    (character: Character, amount: number) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: {
            ...char,
            sleep: Math.max(0, char.sleep - amount),
          },
        };
      });
    },
    [setProgress],
  );

  const restoreSleep = useCallback(
    (character: Character, amount: number) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: {
            ...char,
            sleep: Math.min(MAX_SLEEP, char.sleep + amount),
          },
        };
      });
    },
    [setProgress],
  );

  const resetSleep = useCallback(
    (character: Character) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: { ...char, sleep: MAX_SLEEP },
        };
      });
    },
    [setProgress],
  );

  const setSleep = useCallback(
    (character: Character, value: number) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: {
            ...char,
            sleep: Math.max(0, Math.min(MAX_SLEEP, value)),
          },
        };
      });
    },
    [setProgress],
  );

  const setBattleHP = useCallback(
    (character: Character, hp: number | null) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: { ...char, battleHP: hp },
        };
      });
    },
    [setProgress],
  );

  const setBattleMana = useCallback(
    (character: Character, mana: number | null) => {
      setProgress((prev) => {
        const char = prev[character];
        return {
          ...prev,
          [character]: { ...char, battleMana: mana },
        };
      });
    },
    [setProgress],
  );

  // ➕ DISTRIBUIR PONTOS
  const addStat = useCallback(
    (character: Character, stat: keyof Omit<CharacterStats, "points">) => {
      setProgress((prev) => {
        const char = prev[character];

        if (char.stats.points <= 0) return prev;

        const updatedStats = {
          ...char.stats,
          [stat]: (char.stats[stat] || 0) + 1,
          points: char.stats.points - 1,
        };

        if (stat === "resistance") {
          updatedStats.tenacity = (char.stats.tenacity || 1) + 1;
        }

        return {
          ...prev,
          [character]: {
            ...char,
            stats: updatedStats,
          },
        };
      });
    },
    [setProgress],
  );

  const value = useMemo(
    () => ({
      progress,
      addXP,
      grantXP,
      addCoins,
      addHyperCoins,
      addStat,
      incrementKills,
      reduceHunger,
      restoreHunger,
      resetHunger,
      setHunger,
      reduceSleep,
      restoreSleep,
      resetSleep,
      setSleep,
      setBattleHP,
      setBattleMana,
      getXPToNextLevel: getXPToNextLevelUtil,
    }),
    [
      progress,
      addXP,
      grantXP,
      addCoins,
      addHyperCoins,
      addStat,
      incrementKills,
      reduceHunger,
      restoreHunger,
      resetHunger,
      setHunger,
      reduceSleep,
      restoreSleep,
      resetSleep,
      setSleep,
      setBattleHP,
      setBattleMana,
    ],
  );

  return (
    <CharacterProgressContext.Provider value={value}>
      {children}
    </CharacterProgressContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCharacterProgress() {
  const ctx = useContext(CharacterProgressContext);
  if (!ctx)
    throw new Error(
      "useCharacterProgress precisa do CharacterProgressProvider",
    );
  return ctx;
}
