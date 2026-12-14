import { useQuests } from "@/contexts/Navbar/QuestContext";

export function useQuestActions() {
  const { addQuest, updateProgress } = useQuests();

  return {
    giveQuest: addQuest,
    progressQuest: updateProgress,
  };
}
