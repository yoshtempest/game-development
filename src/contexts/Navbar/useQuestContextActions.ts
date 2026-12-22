import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";

import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useToast } from "@/contexts/ToastContext";
import {
  applyDailyWeeklyProgress,
  applyQuestProgress,
  claimQuestById,
  generateDailyWeeklyQuests,
  insertQuest,
} from "./questHelpers";

type Params = {
  quests: Quest[];
  setQuests: Dispatch<SetStateAction<Quest[]>>;
};

/**
 * Mutadores de quests do provider. O som de atualização dispara num effect
 * fora dos updaters (updater precisa ser puro) via flag pendente em ref.
 */
export function useQuestContextActions({ quests, setQuests }: Params) {
  const { playSound } = useSoundEffects();
  const { showToast } = useToast();

  const pendingQuestSoundRef = useRef(false);
  const questsRef = useRef(quests);
  questsRef.current = quests;

  useEffect(() => {
    if (!pendingQuestSoundRef.current) return;
    pendingQuestSoundRef.current = false;
    playSound("questUpdated");
  }, [quests, playSound]);

  const refreshDailyWeekly = useCallback(() => {
    const next = generateDailyWeeklyQuests(questsRef.current);
    if (next) setQuests(next);
  }, [setQuests]);

  const addQuest = useCallback(
    (newQuest: Quest) => {
      setQuests((prev) => {
        const result = insertQuest(prev, newQuest);
        if (!result.changed) return prev;
        pendingQuestSoundRef.current = true;
        return result.quests;
      });
      // Toast de nova missão: imagem do NPC + nome da missão
      showToast({
        icon: newQuest.image,
        text: `Nova missão: ${newQuest.name}!`,
      });
    },
    [setQuests, showToast],
  );

  const updateProgress = useCallback(
    (id: string, value: number) => {
      setQuests((prev) => {
        const result = applyQuestProgress(prev, id, value);
        if (!result.changed) return prev;
        pendingQuestSoundRef.current = true;
        return result.quests;
      });
    },
    [setQuests],
  );

  const claimQuest = useCallback(
    (id: string) => {
      setQuests((prev) => {
        const result = claimQuestById(prev, id);
        if (!result.changed) return prev;
        pendingQuestSoundRef.current = true;
        return result.quests;
      });
    },
    [setQuests],
  );

  const progressDailyWeekly = useCallback(
    (type: string, value: number) => {
      setQuests((prev) => {
        const result = applyDailyWeeklyProgress(prev, type, value);
        if (!result.changed) return prev;
        pendingQuestSoundRef.current = true;
        return result.quests;
      });
    },
    [setQuests],
  );

  return useMemo(
    () => ({
      addQuest,
      updateProgress,
      claimQuest,
      progressDailyWeekly,
      refreshDailyWeekly,
    }),
    [
      addQuest,
      updateProgress,
      claimQuest,
      progressDailyWeekly,
      refreshDailyWeekly,
    ],
  );
}
