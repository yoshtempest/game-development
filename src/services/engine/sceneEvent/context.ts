import type { NavigateFunction } from "react-router";

/** Portas injetadas para o service afetar o mundo sem conhecer React. */
export type SceneEventContext = {
  navigate: NavigateFunction;
  location: { pathname: LastPage; state?: { from?: LastPage } };

  setShowClassModal?: (v: boolean) => void;

  // flags
  setFlag?: (flag: FlagId) => void;
  hasFlag?: (flag: FlagId) => boolean;

  // quests
  progressQuest?: (id: QuestId, value: number) => void;
  giveQuest?: (quest: QuestId) => void;
  hasQuest?: (questId: QuestId) => boolean;

  // inventory
  addItem?: (item: ItemId) => void;
  removeItem?: (itemId: ItemId) => void;
  /** Entrega item a NPC: remove do inventário e exibe toast. */
  giveItem?: (itemId: ItemId, npcName?: string) => void;
  /** NPC entrega item ao jogador: adiciona ao inventário e exibe toast com imagem do NPC. */
  npcGiveItem?: (itemId: ItemId, npcName: string, npcImage?: string) => void;
  hasItem?: (itemId: ItemId) => boolean;

  // tombstone
  prepareTombstoneSpawn?: (locationId: string) => void;
};

export type SceneCondition = Extract<SceneEvent, { type: "conditional" }>["condition"];
