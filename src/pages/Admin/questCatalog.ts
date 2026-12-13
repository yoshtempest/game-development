import { QUESTS, DAILY_QUEST_POOL, WEEKLY_QUEST_POOL } from "@/data/quests";
import type { Quest, QuestTemplate } from "@/utils/types/player/quest";

export type AdminQuestKind = "all" | "history" | "sidequest" | "daily" | "weekly";

export type AdminQuestEntry = {
  id: string;
  name: string;
  description: string;
  kind: "history" | "sidequest" | "daily" | "weekly";
  counter: number;
  progressType?: string;
  rewardsType?: string;
  rewards?: number;
  rewardItemId?: string;
  image?: string;
};

function fromQuest(quest: Quest): AdminQuestEntry {
  const kind =
    quest.frequency === "daily"
      ? "daily"
      : quest.frequency === "weekly"
        ? "weekly"
        : quest.type;
  return {
    id: quest.id,
    name: quest.name,
    description: quest.description,
    kind,
    counter: quest.counter,
    progressType: quest.progressType,
    rewardsType: quest.rewardsType,
    rewards: quest.rewards,
    rewardItemId: quest.rewardItemId,
    image: quest.image,
  };
}

function fromTemplate(template: QuestTemplate, prefix: string, index: number): AdminQuestEntry {
  const kind = template.frequency === "weekly" ? "weekly" : "daily";
  return {
    id: `${prefix}_${index + 1}`,
    name: template.name,
    description: template.description,
    kind,
    counter: template.counter,
    progressType: template.progressType,
    rewardsType: template.rewardsType,
    rewards: template.rewards,
    rewardItemId: template.rewardItemId,
    image: template.image,
  };
}

const QUEST_LIST: AdminQuestEntry[] = Object.values(QUESTS).map(fromQuest);
const DAILY_LIST: AdminQuestEntry[] = DAILY_QUEST_POOL.map((q, i) => fromTemplate(q, "daily", i));
const WEEKLY_LIST: AdminQuestEntry[] = WEEKLY_QUEST_POOL.map((q, i) => fromTemplate(q, "weekly", i));

export const ALL_ADMIN_QUESTS: AdminQuestEntry[] = [
  ...QUEST_LIST,
  ...DAILY_LIST,
  ...WEEKLY_LIST,
].sort((a, b) => a.name.localeCompare(b.name, "pt-BR") || a.id.localeCompare(b.id));

export const QUEST_KIND_LABELS: Record<AdminQuestKind, string> = {
  all: "Todas",
  history: "História",
  sidequest: "Sidequest",
  daily: "Diária",
  weekly: "Semanal",
};

export const QUEST_KIND_OPTIONS: AdminQuestKind[] = [
  "all",
  "history",
  "sidequest",
  "daily",
  "weekly",
];
