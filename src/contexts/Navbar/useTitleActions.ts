import {
  useCallback,
  useEffect,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";

import { TITLES, TITLE_IDS, type TitleId } from "@/data/titles";
import type {
  TitlesData,
  TitleProgress,
} from "@/utils/types/player/titles";

import {
  applyDefeat,
  applyKillIncrement,
  incrementTitles,
} from "./titleHelpers";

type SetTitlesData = Dispatch<SetStateAction<TitlesData>>;

/** Ações de contagem/equipamento dos títulos (fora do provider). */
export function useTitleActions(setTitlesData: SetTitlesData) {
  const incrementKillCounter = useCallback(
    (npcType: string, npcClass: string) => {
      setTitlesData((prev) => applyKillIncrement(prev, npcType, npcClass));
    },
    [setTitlesData],
  );

  const handleDefeat = useCallback(() => {
    setTitlesData((prev) => applyDefeat(prev));
  }, [setTitlesData]);

  const incrementBlockCounter = useCallback(() => {
    setTitlesData((prev) => incrementTitles(prev, "blockCount", 1));
  }, [setTitlesData]);

  const incrementDamageTaken = useCallback(
    (amount: number) => {
      setTitlesData((prev) => incrementTitles(prev, "damageTaken", amount));
    },
    [setTitlesData],
  );

  const incrementDamageDealt = useCallback(
    (amount: number) => {
      setTitlesData((prev) => incrementTitles(prev, "damageDealt", amount));
    },
    [setTitlesData],
  );

  const incrementDodgeCounter = useCallback(() => {
    setTitlesData((prev) => incrementTitles(prev, "dodgeCount", 1));
  }, [setTitlesData]);

  const incrementPetDropCounter = useCallback(() => {
    setTitlesData((prev) => incrementTitles(prev, "petDrop", 1));
  }, [setTitlesData]);

  const incrementAlfaKillCounter = useCallback(() => {
    setTitlesData((prev) => incrementTitles(prev, "killAlfa", 1));
  }, [setTitlesData]);

  const equipTitle = useCallback(
    (id: TitleId) => {
      setTitlesData((prev) => {
        if ((prev.progress[id]?.level ?? 0) === 0) return prev;
        return { ...prev, equippedId: prev.equippedId === id ? null : id };
      });
    },
    [setTitlesData],
  );

  const unequipTitle = useCallback(() => {
    setTitlesData((prev) => ({ ...prev, equippedId: null }));
  }, [setTitlesData]);

  return {
    incrementKillCounter,
    handleDefeat,
    incrementBlockCounter,
    incrementDamageTaken,
    incrementDamageDealt,
    incrementDodgeCounter,
    incrementPetDropCounter,
    incrementAlfaKillCounter,
    equipTitle,
    unequipTitle,
  };
}

type ProgressMap = Record<string, TitleProgress>;

/**
 * Dispara toast/som quando um título sobe de nível. O ref guarda o progresso
 * anterior para detectar a transição uma vez por tick.
 */
export function useTitleNotifications(
  progress: ProgressMap,
  playSound: (sound: "unlockedTitle") => void,
  showToast: (toast: { icon: string; text: string }) => void,
): void {
  const prevProgressRef = useRef(progress);

  useEffect(() => {
    const prev = prevProgressRef.current;
    let leveledUp = false;
    for (const id of TITLE_IDS) {
      const prevLevel = prev[id]?.level ?? 0;
      const currLevel = progress[id]?.level ?? 0;
      if (currLevel <= prevLevel) continue;

      const def = TITLES[id];
      showToast({
        icon: def.icon,
        text:
          currLevel === 1
            ? `Título ${def.name} desbloqueado!`
            : `Título ${def.name} evoluiu para Nv.${currLevel}!`,
      });
      leveledUp = true;
    }
    if (leveledUp) playSound("unlockedTitle");
    prevProgressRef.current = progress;
  }, [progress, playSound, showToast]);
}
