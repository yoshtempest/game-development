import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { ADMIN_PASSWORD, ADMIN_SESSION_KEY } from "@/data/admin";
import { type CharacterId } from "@/data/characters/list";
import { RANK_LABELS, SLOT_LABELS } from "@/data/equipment/definitions";
import { loadGame, saveGame } from "@/services/save/saveService";

import {
  ALL_EQUIPMENT,
  ALL_ITEMS,
  ALL_PETS,
  CATALOG_COUNTS,
  RESULT_LABELS,
  normalize,
  type AdminItem,
  type Feedback,
  type Tab,
} from "./catalog";
import { NPC_LOCATIONS } from "./npcLocations";
import {
  ALL_ADMIN_QUESTS,
  QUEST_KIND_OPTIONS,
  type AdminQuestKind,
} from "./questCatalog";
import { CHARACTERS as CHARACTER_OPTIONS } from "@/data/options/characters";
import { QUESTS } from "@/data/quests";

function readUnlocked(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Estado e regras do painel administrativo: sessão do portão, aba ativa,
 * busca, catálogos filtrados e as duas formas de aquisição (mochila x coleção).
 * A página só compõe os componentes; nada de lógica fica nela.
 */
export function useAdminPanel() {
  const navigate = useNavigate();
  const { items, addItem, hasSpaceFor, maxSlots } = useInventory();
  const { player } = usePlayer();
  const { grantXP } = useCharacterProgress();
  const { addDrop, getQuantityTotal, getEquippedInfo } = useEquipment();
  const { quests, addQuest } = useQuests();

  const character = player.character;
  const equippedPetId = getEquippedInfo(character, "pet")?.id ?? null;

  const [unlocked, setUnlocked] = useState(readUnlocked);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("items");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [xpCharacter, setXpCharacter] = useState<CharacterId>(character);
  const [xpAmount, setXpAmount] = useState("");
  const [questKind, setQuestKind] = useState<AdminQuestKind>("all");
  const [adminSelectedCharacter, setAdminSelectedCharacter] = useState<CharacterId>(character);
  const [adminXpAmount, setAdminXpAmount] = useState("");
  const [adminItemId, setAdminItemId] = useState<ItemId>(ALL_ITEMS[0]?.id ?? ("" as ItemId));
  const [adminQuestId, setAdminQuestId] = useState<string>(Object.keys(QUESTS)[0] ?? "");

  const ownedItems = useMemo(() => {
    const owned = new Map<ItemId, number>();
    for (const item of items) {
      owned.set(item.id, (owned.get(item.id) ?? 0) + (item.qty ?? 1));
    }
    return owned;
  }, [items]);

  // O inventário tem chave própria (`jomasio_inventory`), mas o carregamento
  // do jogo restaura `game_save.inventory`. Enquanto o painel está aberto não
  // existe cena de explore salvando, então espelhamos a mochila viva no save
  // a cada mudança: recarregar a página direto em /admin não perde os itens.
  // A primeira execução é ignorada porque o efeito do `GameApp` (pai) ainda
  // vai trocar `items` pelo inventário do save; sem isso o painel poderia
  // gravar por cima do save com o valor inicial do storage.
  const mirroredOnceRef = useRef(false);
  useEffect(() => {
    if (!unlocked) return;
    if (!mirroredOnceRef.current) {
      mirroredOnceRef.current = true;
      return;
    }
    const save = loadGame();
    if (!save) return;
    saveGame({ ...save, inventory: items });
  }, [items, unlocked]);

  const filteredItems = useMemo(() => {
    const term = normalize(query.trim());
    if (!term) return ALL_ITEMS;
    return ALL_ITEMS.filter(
      (item) =>
        normalize(item.name).includes(term) ||
        normalize(item.id).includes(term),
    );
  }, [query]);

  const filteredEquipment = useMemo(() => {
    const term = normalize(query.trim());
    if (!term) return ALL_EQUIPMENT;
    return ALL_EQUIPMENT.filter(
      (equipment) =>
        normalize(equipment.name).includes(term) ||
        normalize(equipment.id).includes(term) ||
        normalize(SLOT_LABELS[equipment.slot]).includes(term),
    );
  }, [query]);

  const filteredPets = useMemo(() => {
    const term = normalize(query.trim());
    if (!term) return ALL_PETS;
    return ALL_PETS.filter(
      (pet) =>
        normalize(pet.name).includes(term) ||
        normalize(pet.id).includes(term) ||
        normalize(pet.npcType).includes(term) ||
        normalize(RANK_LABELS[pet.rank]).includes(term),
    );
  }, [query]);

  const filteredNpcLocations = useMemo(() => {
    const term = normalize(query.trim());
    if (!term) return NPC_LOCATIONS;
    return NPC_LOCATIONS.filter((entry) => {
      return (
        normalize(entry.name).includes(term) ||
        normalize(entry.npcId).includes(term) ||
        normalize(entry.route).includes(term) ||
        normalize(entry.sceneId).includes(term)
      );
    });
  }, [query]);

  const filteredQuests = useMemo(() => {
    const term = normalize(query.trim());
    return ALL_ADMIN_QUESTS.filter((quest) => {
      if (questKind !== "all" && quest.kind !== questKind) return false;
      if (!term) return true;
      return (
        normalize(quest.name).includes(term) ||
        normalize(quest.id).includes(term) ||
        normalize(quest.description).includes(term) ||
        normalize(quest.progressType ?? "").includes(term)
      );
    });
  }, [query, questKind]);

  const filteredCharacters = useMemo(() => {
    const term = normalize(query.trim());
    if (!term) return CHARACTER_OPTIONS;
    return CHARACTER_OPTIONS.filter(
      (c) => normalize(c.name).includes(term) || normalize(c.image).includes(term),
    );
  }, [query]);

  const resultCount =
    tab === "items"
      ? filteredItems.length
      : tab === "equipment"
        ? filteredEquipment.length
        : tab === "pets"
          ? filteredPets.length
          : tab === "npcs"
            ? filteredNpcLocations.length
            : tab === "quests"
              ? filteredQuests.length
              : filteredCharacters.length;

  const resultLabel = RESULT_LABELS[tab][resultCount === 1 ? 0 : 1];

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
    setFeedback({ kind: "success", text: `Item "${item.name}" concedido.` });
  }

  function giveQuestToSelectedPlayer() {
    const quest = (QUESTS as Record<string, Quest | undefined>)[adminQuestId];
    if (!quest) {
      setFeedback({ kind: "error", text: "Missão inválida." });
      return;
    }
    const already = quests.some((q) => q.id === quest.id);
    if (already) {
      setFeedback({ kind: "error", text: `A missão "${quest.name}" já está na lista.` });
      return;
    }
    addQuest({ ...quest, progress: 0, completed: false, claimed: false });
    setFeedback({ kind: "success", text: `Missão "${quest.name}" concedida.` });
  }

  return {
    unlocked,
    unlock,
    lock,
    back,
    bagCount: items.length,
    maxSlots,
    tab,
    changeTab,
    query,
    setQuery,
    feedback,
    filteredItems,
    filteredEquipment,
    filteredPets,
    filteredNpcLocations,
    filteredQuests,
    filteredCharacters,
    questKind,
    setQuestKind,
    questKindOptions: QUEST_KIND_OPTIONS,
    resultCount,
    resultLabel,
    counts: CATALOG_COUNTS,
    ownedItems,
    getCollectionQuantity,
    equippedPetId,
    addItemToBag,
    addToCollection,
    characters: CHARACTER_OPTIONS.map((c) => c.image),
    xpCharacter,
    setXpCharacter,
    xpAmount,
    setXpAmount,
    grantXpToCharacter,
    characterOptions: CHARACTER_OPTIONS,
    adminSelectedCharacter,
    setAdminSelectedCharacter,
    adminXpAmount,
    setAdminXpAmount,
    grantXpToSelectedCharacter,
    adminItemId,
    setAdminItemId,
    giveItemToSelectedPlayer,
    adminQuestId,
    setAdminQuestId,
    giveQuestToSelectedPlayer,
    allItems: ALL_ITEMS,
    allQuests: Object.values(QUESTS),
  };
}
