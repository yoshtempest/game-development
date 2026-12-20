import {
  createContext,
  useContext,
  useCallback,
  useRef,
  useEffect,
  useMemo,
} from "react";
import type { ReactNode } from "react";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useToast } from "@/contexts/ToastContext";
import { QUESTS_KEY } from "@/data/storageKeys";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import {
  applyDailyWeeklyProgress,
  applyQuestProgress,
  claimQuestById,
  generateDailyWeeklyQuests,
  insertQuest,
} from "./questHelpers";

type Props = {
  children: ReactNode;
};

type QuestContextType = {
  quests: Quest[];
  addQuest: (quest: Quest) => void;
  updateProgress: (id: string, value: number) => void;
  claimQuest: (id: string) => void;
  setQuests: React.Dispatch<React.SetStateAction<Quest[]>>;
  progressDailyWeekly: (type: string, value: number) => void;
  refreshDailyWeekly: () => void;
};

const QuestContext = createContext<QuestContextType | null>(null);

export function QuestProvider({ children }: Props) {
  const [quests, setQuests] = useCompressedStorage<Quest[]>(QUESTS_KEY, []);
  const { playSound } = useSoundEffects();
  const { showToast } = useToast();

  /**
   * Sinaliza que uma mutação de quest de fato alterou algo; o som dispara
   * no effect, fora dos updaters (updater precisa ser puro).
   */
  const pendingQuestSoundRef = useRef(false);

  useEffect(() => {
    if (!pendingQuestSoundRef.current) return;
    pendingQuestSoundRef.current = false;
    playSound("questUpdated");
  }, [quests, playSound]);

  // Geração diária/semanal lendo estado recente via ref e persistindo
  // localStorage fora do updater.
  const questsRef = useRef(quests);
  questsRef.current = quests;

  const generateDailyWeekly = useCallback(() => {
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

  const value = useMemo(
    () => ({
      quests,
      setQuests,
      addQuest,
      updateProgress,
      claimQuest,
      progressDailyWeekly,
      refreshDailyWeekly: generateDailyWeekly,
    }),
    [
      quests,
      setQuests,
      addQuest,
      updateProgress,
      claimQuest,
      progressDailyWeekly,
      generateDailyWeekly,
    ],
  );

  return (
    <QuestContext.Provider value={value}>{children}</QuestContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useQuests() {
  const ctx = useContext(QuestContext);
  if (!ctx) throw new Error("useQuests precisa do QuestProvider");
  return ctx;
}
