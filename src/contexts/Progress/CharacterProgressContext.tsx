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
import type { CharacterStats } from "@/data/characters/defaultProgress";
import { defaultProgress } from "@/data/characters/defaultProgress";
import {
  normalizeProgress,
  getXPToNextLevel as getXPToNextLevelUtil,
} from "@/utils/character/progress";
import { getXpBuffMultiplier } from "@/utils/buffs/xpBuff";
import { DIFFICULTY_XP_MULTIPLIER } from "@/data/player/xp";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import { useSettings } from "@/hooks/settings/useSetting";
import { useQueuedSounds } from "@/hooks/audio/useQueuedSounds";
import { MAX_HUNGER } from "@/data/player/hunger";
import { MAX_SLEEP } from "@/data/player/sleep";

import type { CharacterProgressContextType } from "./types";
import {
  applyStatPoint,
  applyXpGain,
  patchCharacter,
  toCharacterProgress,
} from "./characterProgressHelpers";

const CharacterProgressContext = createContext<CharacterProgressContextType | null>(
  null,
);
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
        const gain = applyXpGain(char, finalAmount);
        for (let level = 0; level < gain.levelsGained; level++) {
          push("levelUp");
        }

        return {
          ...prev,
          [character]: toCharacterProgress(char, gain),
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

        return {
          ...prev,
          [character]: toCharacterProgress(char, applyXpGain(char, Math.floor(amount))),
        };
      });
    },
    [setProgress],
  );

  // 💀 INCREMENTAR KILLS
  const incrementKills = useCallback(
    (character: Character) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({
          ...char,
          kills: (char.kills ?? 0) + 1,
        })),
      );
    },
    [setProgress],
  );

  // 🪙 MOEDAS
  const addCoins = useCallback(
    (character: Character, amount: number) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({
          ...char,
          coins: (char.coins ?? 0) + amount,
        })),
      );
    },
    [setProgress],
  );

  const addHyperCoins = useCallback(
    (character: Character, amount: number) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({
          ...char,
          hyperCoins: (char.hyperCoins ?? 0) + amount,
        })),
      );
    },
    [setProgress],
  );

  // 🍽️ FOME
  const reduceHunger = useCallback(
    (character: Character, amount: number) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({
          ...char,
          hunger: Math.max(0, char.hunger - amount),
        })),
      );
    },
    [setProgress],
  );

  const restoreHunger = useCallback(
    (character: Character, amount: number) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({
          ...char,
          hunger: Math.min(MAX_HUNGER, char.hunger + amount),
        })),
      );
    },
    [setProgress],
  );

  const resetHunger = useCallback(
    (character: Character) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({
          ...char,
          hunger: MAX_HUNGER,
        })),
      );
    },
    [setProgress],
  );

  const setHunger = useCallback(
    (character: Character, value: number) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({
          ...char,
          hunger: Math.max(0, Math.min(MAX_HUNGER, value)),
        })),
      );
    },
    [setProgress],
  );

  // 😴 SONO
  const reduceSleep = useCallback(
    (character: Character, amount: number) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({
          ...char,
          sleep: Math.max(0, char.sleep - amount),
        })),
      );
    },
    [setProgress],
  );

  const restoreSleep = useCallback(
    (character: Character, amount: number) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({
          ...char,
          sleep: Math.min(MAX_SLEEP, char.sleep + amount),
        })),
      );
    },
    [setProgress],
  );

  const resetSleep = useCallback(
    (character: Character) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({
          ...char,
          sleep: MAX_SLEEP,
        })),
      );
    },
    [setProgress],
  );

  const setSleep = useCallback(
    (character: Character, value: number) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({
          ...char,
          sleep: Math.max(0, Math.min(MAX_SLEEP, value)),
        })),
      );
    },
    [setProgress],
  );

  const setBattleHP = useCallback(
    (character: Character, hp: number | null) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({ ...char, battleHP: hp })),
      );
    },
    [setProgress],
  );

  const setBattleMana = useCallback(
    (character: Character, mana: number | null) => {
      setProgress((prev) =>
        patchCharacter(prev, character, (char) => ({ ...char, battleMana: mana })),
      );
    },
    [setProgress],
  );

  // ➕ DISTRIBUIR PONTOS
  const addStat = useCallback(
    (character: Character, stat: keyof Omit<CharacterStats, "points">) => {
      setProgress((prev) => {
        const char = prev[character];
        if (char.stats.points <= 0) return prev;
        return { ...prev, [character]: applyStatPoint(char, stat) };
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
