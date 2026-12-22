import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { QUESTS_KEY } from "@/data/storageKeys";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import { useQuestContextActions } from "./useQuestContextActions";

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

  const actions = useQuestContextActions({ quests, setQuests });

  const value = useMemo(
    () => ({
      quests,
      setQuests,
      ...actions,
    }),
    [quests, setQuests, actions],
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
