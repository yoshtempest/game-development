import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { useCharacterUnlock } from "@/contexts/CharacterUnlockContext";
import { useFlags } from "@/contexts/FlagContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { type CharacterId } from "@/data/characters/list";
import { loadGame, saveGame } from "@/services/save/saveService";

import {
  ALL_ITEMS,
  CATALOG_COUNTS,
  RESULT_LABELS,
  type Feedback,
  type Tab,
} from "./catalog";
import { createAdminActions, readUnlocked } from "./adminActions";
import { buildOwnedItems, filterAdminCatalog } from "./adminFilters";
import {
  QUEST_KIND_OPTIONS,
  type AdminQuestKind,
} from "./questCatalog";
import { CHARACTERS as CHARACTER_OPTIONS } from "@/data/options/characters";
import { QUESTS } from "@/data/quests";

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
  const { hasFlag, setFlag } = useFlags();
  const { preview: previewUnlockCard } = useCharacterUnlock();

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

  const ownedItems = useMemo(() => buildOwnedItems(items), [items]);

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

  const {
    filteredItems,
    filteredEquipment,
    filteredPets,
    filteredNpcLocations,
    filteredQuests,
    filteredCharacters,
  } = useMemo(
    () => filterAdminCatalog(query, questKind),
    [query, questKind],
  );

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
              : tab === "yvelWeapons"
                ? CATALOG_COUNTS.yvelWeapons
                : filteredCharacters.length;

  const resultLabel = RESULT_LABELS[tab][resultCount === 1 ? 0 : 1];

  const actions = createAdminActions({
    character,
    ownedItems,
    hasSpaceFor,
    addItem,
    addDrop,
    getQuantityTotal,
    grantXP,
    quests,
    addQuest,
    navigate: (path: string) => {
      void navigate(path);
    },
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
  });

  return {
    unlocked,
    ...actions,
    previewUnlockCard,
    bagCount: items.length,
    maxSlots,
    tab,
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
    equippedPetId,
    characters: CHARACTER_OPTIONS.map((c) => c.image),
    xpCharacter,
    setXpCharacter,
    xpAmount,
    setXpAmount,
    characterOptions: CHARACTER_OPTIONS,
    adminSelectedCharacter,
    setAdminSelectedCharacter,
    adminXpAmount,
    setAdminXpAmount,
    adminItemId,
    setAdminItemId,
    adminQuestId,
    setAdminQuestId,
    allItems: ALL_ITEMS,
    allQuests: Object.values(QUESTS),
  };
}
