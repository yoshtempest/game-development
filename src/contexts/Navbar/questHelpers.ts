import { DAILY_QUEST_POOL, WEEKLY_QUEST_POOL } from "@/data/quests";
import {
  generateQuestsFromPool,
  getTodayDate,
  getWeekStart,
} from "@/data/quests/generation";
import {
  DAILY_QUEST_DATE_KEY,
  WEEKLY_QUEST_DATE_KEY,
} from "@/data/storageKeys";
import { slotKey } from "@/services/save/slotManager";

type QuestChange = {
  quests: Quest[];
  changed: boolean;
};

/** Insere a missão se ainda não existir pelo id, marcando `claimed: false`. */
export function insertQuest(prev: Quest[], newQuest: Quest): QuestChange {
  if (prev.some((q) => q.id === newQuest.id)) {
    return { quests: prev, changed: false };
  }
  return {
    quests: [...prev, { ...newQuest, claimed: false }],
    changed: true,
  };
}

/** Avança o progresso de uma missão, limitado ao contador. */
export function applyQuestProgress(
  prev: Quest[],
  id: string,
  value: number,
): QuestChange {
  let changed = false;
  const quests = prev.map((q) => {
    if (q.id !== id) return q;

    const newProgress = Math.min(q.progress + value, q.counter);
    if (newProgress === q.progress) return q;
    changed = true;

    return {
      ...q,
      progress: newProgress,
      completed: newProgress >= q.counter,
    };
  });
  return { quests: changed ? quests : prev, changed };
}

/** Marca uma missão como resgatada, se existir e ainda não estiver. */
export function claimQuestById(prev: Quest[], id: string): QuestChange {
  const target = prev.find((q) => q.id === id);
  if (!target || target.claimed) {
    return { quests: prev, changed: false };
  }
  return {
    quests: prev.map((q) => (q.id === id ? { ...q, claimed: true } : q)),
    changed: true,
  };
}

/** Avança o progresso apenas das missões diárias/semanais do tipo informado. */
export function applyDailyWeeklyProgress(
  prev: Quest[],
  type: string,
  value: number,
): QuestChange {
  let changed = false;
  const quests = prev.map((q) => {
    if (q.frequency !== "daily" && q.frequency !== "weekly") return q;
    if (q.progressType !== type) return q;
    if (q.completed) return q;

    const newProgress = Math.min(q.progress + value, q.counter);
    if (newProgress === q.progress) return q;
    changed = true;

    return {
      ...q,
      progress: newProgress,
      completed: newProgress >= q.counter,
    };
  });
  return { quests: changed ? quests : prev, changed };
}

/**
 * Gera as missões diárias/semanais quando a data virou, substituindo as
 * antigas do mesmo tipo. Retorna `null` quando não há nada a renovar.
 */
export function generateDailyWeeklyQuests(current: Quest[]): Quest[] | null {
  const todayDate = getTodayDate();
  const weekStart = getWeekStart();
  const savedDailyDate = localStorage.getItem(slotKey(DAILY_QUEST_DATE_KEY));
  const savedWeeklyDate = localStorage.getItem(slotKey(WEEKLY_QUEST_DATE_KEY));

  const hasDaily = current.some((q) => q.frequency === "daily");
  const hasWeekly = current.some((q) => q.frequency === "weekly");

  const needsDailyReset = savedDailyDate !== todayDate || !hasDaily;
  const needsWeeklyReset = savedWeeklyDate !== weekStart || !hasWeekly;

  if (!needsDailyReset && !needsWeeklyReset) return null;

  const filtered = current.filter(
    (q) => q.frequency !== "daily" && q.frequency !== "weekly",
  );

  if (needsDailyReset) {
    localStorage.setItem(slotKey(DAILY_QUEST_DATE_KEY), todayDate);
    const dailyQuests = generateQuestsFromPool(DAILY_QUEST_POOL, "daily");
    filtered.push(...dailyQuests);
  }

  if (needsWeeklyReset) {
    localStorage.setItem(slotKey(WEEKLY_QUEST_DATE_KEY), weekStart);
    const weeklyQuests = generateQuestsFromPool(WEEKLY_QUEST_POOL, "weekly");
    filtered.push(...weeklyQuests);
  }

  return filtered;
}
