import { ITEMS } from "@/data/items";

type RewardDeps = {
  character: CharacterId;
  addXP: (character: CharacterId, amount: number) => void;
  addCoins: (character: CharacterId, amount: number) => void;
  addHyperCoins: (character: CharacterId, amount: number) => void;
  addItem: (item: { id: ItemId }) => void;
  claimQuest: (id: string) => void;
};

/** Aplica a recompensa da missão (XP/moedas/item) e marca como resgatada. */
export function grantQuestReward(quest: Quest, deps: RewardDeps): void {
  const { character, addXP, addCoins, addHyperCoins, addItem, claimQuest } =
    deps;

  if (quest.rewardsType === "xp" && quest.rewards) {
    addXP(character, quest.rewards);
    claimQuest(quest.id);
  }

  if (quest.rewardsType === "coin" && quest.rewards) {
    addCoins(character, quest.rewards);
    claimQuest(quest.id);
  }

  if (quest.rewardsType === "hyperCoin" && quest.rewards) {
    addHyperCoins(character, quest.rewards);
    claimQuest(quest.id);
  }

  if (quest.rewardsType === "item" && quest.rewardItemId) {
    const itemDef = ITEMS[quest.rewardItemId];
    if (itemDef) {
      addItem({ id: itemDef.id });
    }
    claimQuest(quest.id);
  }
}

/** Encontra a missão correspondente ao card visível na posição dada. */
export function findQuestForCard(
  quests: Quest[],
  visibleQuests: Quest[],
  cardIndex: number,
): Quest | undefined {
  const visible = visibleQuests[cardIndex];
  if (!visible) return undefined;
  return quests.find((q) => q.id === visible.id);
}
