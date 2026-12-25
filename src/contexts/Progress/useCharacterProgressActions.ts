import {
  useCallback,
  useMemo,
  type Dispatch,
  type SetStateAction,
} from "react";

import type { Character } from "@/utils/types/player/player";
import type {
  CharacterStats,
  CharactersProgress,
} from "@/data/characters/defaultProgress";
import { MAX_HUNGER } from "@/data/player/hunger";
import { MAX_SLEEP } from "@/data/player/sleep";
import { getXpBuffMultiplier } from "@/utils/buffs/xpBuff";
import { purifyStats, refundStatPoints } from "@/gameRules/player/statPoints";
import { DIFFICULTY_XP_MULTIPLIER } from "@/data/player/xp";

import {
  applyStatPoint,
  applyXpGain,
  patchCharacter,
  toCharacterProgress,
} from "./characterProgressHelpers";

type Params = {
  setProgress: Dispatch<SetStateAction<CharactersProgress>>;
  difficulty: NpcDifficulty;
  clear: () => void;
  push: (sound: "levelUp") => void;
};

/**
 * Callbacks de mutação do progresso. Ficam fora do provider para o contexto
 * cuidar só do storage e da composição do valor.
 */
export function useCharacterProgressActions({
  setProgress,
  difficulty,
  clear,
  push,
}: Params) {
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

  // XP bruto (admin): sem multiplicadores/buffs e sem som de level up.
  const grantXP = useCallback(
    (character: Character, amount: number) => {
      if (!Number.isFinite(amount) || amount <= 0) return;

      setProgress((prev) => {
        const char = prev[character];
        if (!char) return prev;

        return {
          ...prev,
          [character]: toCharacterProgress(
            char,
            applyXpGain(char, Math.floor(amount)),
          ),
        };
      });
    },
    [setProgress],
  );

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
        patchCharacter(prev, character, (char) => ({
          ...char,
          battleMana: mana,
        })),
      );
    },
    [setProgress],
  );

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

  const refundStats = useCallback(
    (character: Character) => {
      setProgress((prev) => patchCharacter(prev, character, refundStatPoints));
    },
    [setProgress],
  );

  const purify = useCallback(
    (character: Character) => {
      setProgress((prev) => patchCharacter(prev, character, purifyStats));
    },
    [setProgress],
  );

  return useMemo(
    () => ({
      addXP,
      grantXP,
      addCoins,
      addHyperCoins,
      addStat,
      refundStats,
      purify,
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
    }),
    [
      addXP,
      grantXP,
      addCoins,
      addHyperCoins,
      addStat,
      refundStats,
      purify,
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
}
