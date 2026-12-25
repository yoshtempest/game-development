import { ADMIN_PASSWORD, ADMIN_SESSION_KEY } from "@/data/admin";
import { CHAR_UNLOCK_FLAGS } from "@/data/flags/charUnlockFlags";
import { getCharacterName } from "@/data/options/characters";
import type { EquipmentId } from "@/data/equipment";
import { QUESTS } from "@/data/quests";
import { loadGame } from "@/services/save/saveService";
import type {
  AddItemOptions,
  InventoryItem,
} from "@/utils/types/player/inventory";
import type { Quest } from "@/utils/types/player/quest";

import { ALL_ITEMS, type AdminItem, type Feedback, type Tab } from "./catalog";

export function readUnlocked(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

type Params = {
  character: CharacterId;
  ownedItems: Map<ItemId, number>;
  hasSpaceFor: (incoming: InventoryItem[]) => boolean;
  addItem: (item: InventoryItem, options?: AddItemOptions) => boolean;
  addDrop: (character: CharacterId, id: EquipmentId) => void;
  getQuantityTotal: (character: CharacterId, id: EquipmentId) => number;
  grantXP: (character: CharacterId, amount: number) => void;
  quests: Quest[];
  addQuest: (quest: Quest) => void;
  navigate: (path: string) => void;
  setUnlocked: (value: boolean) => void;
  setTab: (tab: Tab) => void;
  setFeedback: (feedback: Feedback | null) => void;
  xpCharacter: CharacterId;
  xpAmount: string;
  setXpAmount: (value: string) => void;
  adminSelectedCharacter: CharacterId;
  adminXpAmount: string;
  setAdminXpAmount: (value: string) => void;
  adminItemId: ItemId;
  adminQuestId: string;
  hasFlag: (flag: FlagId) => boolean;
  setFlag: (flag: FlagId) => void;
};

/**
 * Ações do painel admin (sessão, abas, mochila, XP e quests).
 * Recebe os setters/estado do hook para permanecer livre de React e testável.
 */
export function createAdminActions({
  character,
  ownedItems,
  hasSpaceFor,
  addItem,
  addDrop,
  getQuantityTotal,
  grantXP,
  quests,
  addQuest,
  navigate,
  setUnlocked,
  setTab,
  setFeedback,
  xpCharacter,
  xpAmount,
  setXpAmount,
  adminSelectedCharacter,
  adminXpAmount,
  setAdminXpAmount,
  adminItemId,
  adminQuestId,
  hasFlag,
  setFlag,
}: Params) {
  function unlock(entered: string): boolean {
    if (entered !== ADMIN_PASSWORD) return false;

    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
    } catch {
      // Sem sessionStorage o painel ainda funciona nesta renderização; só
      // volta a pedir a senha ao recarregar.
    }
    setUnlocked(true);
    return true;
  }

  function lock() {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // idem: bloquear a UI já basta.
    }
    setUnlocked(false);
  }

  function back() {
    void navigate(loadGame()?.lastRoute ?? "/home");
  }

  function changeTab(next: Tab) {
    setTab(next);
    setFeedback(null);
  }

  function addItemToBag(item: AdminItem) {
    // `addItem` devolve `added: false` também quando só empilha, então a
    // checagem de espaço (que considera item já existente) é a fonte certa
    // para distinguir "entrou" de "mochila cheia".
    if (!hasSpaceFor([{ id: item.id }])) {
      setFeedback({
        kind: "error",
        text: `Mochila cheia: não há espaço para ${item.name}.`,
      });
      return;
    }

    addItem({ id: item.id });
    const total = (ownedItems.get(item.id) ?? 0) + 1;
    setFeedback({
      kind: "success",
      text: `${item.name} +1 (agora x${total}).`,
    });
  }

  function addToCollection(entry: { id: EquipmentId; name: string }) {
    // Equipamento/pet vai para a coleção do personagem (não para a mochila).
    // `addDrop` já cuida de somar na chave certa e tocar o som.
    addDrop(character, entry.id);
    const total = getQuantityTotal(character, entry.id) + 1;
    setFeedback({
      kind: "success",
      text: `${entry.name} +1 na coleção (agora x${total}).`,
    });
  }

  function getCollectionQuantity(id: EquipmentId): number {
    return getQuantityTotal(character, id);
  }

  function grantXpToCharacter() {
    const amount = Math.floor(Number(xpAmount));
    if (!Number.isFinite(amount) || amount <= 0) {
      setFeedback({
        kind: "error",
        text: "Informe uma quantidade de XP válida (maior que 0).",
      });
      return;
    }

    grantXP(xpCharacter, amount);
    setFeedback({
      kind: "success",
      text: `+${amount} XP para ${xpCharacter}.`,
    });
    setXpAmount("");
  }

  function grantXpToSelectedCharacter() {
    const amount = Math.floor(Number(adminXpAmount));
    if (!Number.isFinite(amount) || amount <= 0) {
      setFeedback({
        kind: "error",
        text: "Informe uma quantidade de XP válida (maior que 0).",
      });
      return;
    }
    grantXP(adminSelectedCharacter, amount);
    setFeedback({
      kind: "success",
      text: `+${amount} XP para ${adminSelectedCharacter}.`,
    });
    setAdminXpAmount("");
  }

  function giveItemToSelectedPlayer() {
    if (!adminItemId) return;
    const item = ALL_ITEMS.find((entry) => entry.id === adminItemId);
    if (!item) return;
    if (!hasSpaceFor([{ id: adminItemId }])) {
      setFeedback({
        kind: "error",
        text: `Mochila cheia: não há espaço para ${item.name}.`,
      });
      return;
    }
    addItem({ id: adminItemId });
    setFeedback({
      kind: "success",
      text: `Item "${item.name}" concedido.`,
    });
  }

  function giveQuestToSelectedPlayer() {
    const quest = (QUESTS as Record<string, Quest | undefined>)[adminQuestId];
    if (!quest) {
      setFeedback({ kind: "error", text: "Missão inválida." });
      return;
    }
    const already = quests.some((q) => q.id === quest.id);
    if (already) {
      setFeedback({
        kind: "error",
        text: `A missão "${quest.name}" já está na lista.`,
      });
      return;
    }
    addQuest({ ...quest, progress: 0, completed: false, claimed: false });
    setFeedback({
      kind: "success",
      text: `Missão "${quest.name}" concedida.`,
    });
  }

  /** Liga a flag da história: a carta aparece pelo mesmo caminho do jogo. */
  function unlockSelectedCharacter() {
    const name = getCharacterName(adminSelectedCharacter);
    const flag = CHAR_UNLOCK_FLAGS[adminSelectedCharacter];
    if (!flag) {
      setFeedback({
        kind: "error",
        text: `${name} não tem desbloqueio na história. Use "Ver carta".`,
      });
      return;
    }
    if (hasFlag(flag)) {
      setFeedback({
        kind: "error",
        text: `${name} já está desbloqueado neste save. Use "Ver carta".`,
      });
      return;
    }
    setFlag(flag);
    setFeedback({ kind: "success", text: `${name} desbloqueado.` });
  }

  return {
    unlock,
    lock,
    back,
    changeTab,
    addItemToBag,
    addToCollection,
    getCollectionQuantity,
    grantXpToCharacter,
    grantXpToSelectedCharacter,
    giveItemToSelectedPlayer,
    giveQuestToSelectedPlayer,
    unlockSelectedCharacter,
  };
}
