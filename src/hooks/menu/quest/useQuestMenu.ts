import { useCallback, useEffect, useRef, useState } from "react";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { useQuestItems } from "./useQuestItems";
import type { QuestTab } from "@/utils/types/player/quest";
import { QUEST_TABS, TAB_COUNT } from "@/data/quests/tabs";
import { findQuestForCard, grantQuestReward } from "./questMenuActions";
import { useQuestMenuControls } from "./useQuestMenuControls";

export function useQuestMenu(
  isOpen: boolean,
  allQuests: Quest[],
  listRef?: React.RefObject<HTMLUListElement | null>,
) {
  const { pushControls } = useGameControls();

  const { quests, claimQuest } = useQuests();
  const { addXP, addCoins, addHyperCoins } = useCharacterProgress();
  const { player } = usePlayer();
  const { addItem } = useInventory();
  const { playMove, playSelect } = useMenuSFX();

  const [activeTab, setActiveTab] = useState<QuestTab>("active");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const {
    visibleQuests,
    activeQuests,
    completedQuests,
    dailyQuests,
    weeklyQuests,
  } = useQuestItems(allQuests, activeTab);

  const totalCards = visibleQuests.length;
  const totalItems = TAB_COUNT + totalCards;

  const selectedIndexRef = useRef(selectedIndex);
  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    setSelectedIndex((prev) => {
      const currentTabIndex = QUEST_TABS.indexOf(activeTab);
      if (prev < TAB_COUNT) return currentTabIndex;
      if (totalCards === 0) return currentTabIndex;
      const cardIndex = prev - TAB_COUNT;
      if (cardIndex >= totalCards) return TAB_COUNT + totalCards - 1;
      return prev;
    });
  }, [activeTab, totalCards]);

  useEffect(() => {
    if (!listRef?.current) return;

    const cardIndex = selectedIndex - TAB_COUNT;
    if (cardIndex < 0) return;

    const selectedElement = listRef.current.children[cardIndex] as HTMLElement;
    if (!selectedElement) return;

    selectedElement.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedIndex, listRef]);

  function switchTab(tab: QuestTab) {
    setActiveTab(tab);
    setSelectedIndex(QUEST_TABS.indexOf(tab));
  }

  function handleUseItem(index: number) {
    if (index < TAB_COUNT) {
      const tab = QUEST_TABS[index]!;
      playSelect();
      switchTab(tab);
      return true;
    }

    const cardIndex = index - TAB_COUNT;
    const quest = findQuestForCard(quests, visibleQuests, cardIndex);
    if (!quest) return false;
    if (!quest.completed || quest.claimed) return false;

    grantQuestReward(quest, {
      character: player.character,
      addXP,
      addCoins,
      addHyperCoins,
      addItem,
      claimQuest,
    });

    return true;
  }

  const playMoveRef = useLatestRef(playMove);
  const pushControlsRef = useLatestRef(pushControls);
  const handleUseItemRef = useRef<(index: number) => boolean>(() => false);
  handleUseItemRef.current = handleUseItem;

  /**
   * Clique/toque: seleciona e confirma pelo índice clicado. A ação não lê o
   * ref de seleção — recebe o índice — então funciona no mesmo frame.
   */
  const activateIndex = useCallback(
    (index: number) => {
      playMoveRef.current();
      setSelectedIndex(index);
      handleUseItemRef.current(index);
    },
    [playMoveRef],
  );

  useQuestMenuControls({
    isOpen,
    activeTab,
    totalItems,
    totalCards,
    playMoveRef,
    pushControlsRef,
    handleUseItemRef,
    selectedIndexRef,
    setSelectedIndex,
  });

  // Sync activeTab when selectedIndex moves across tabs
  useEffect(() => {
    if (selectedIndex < TAB_COUNT) {
      const tab = QUEST_TABS[selectedIndex]!;
      if (tab !== activeTab) {
        setActiveTab(tab);
      }
    }
  }, [selectedIndex, activeTab]);

  return {
    selectedIndex,
    activeTab,
    activeQuests,
    completedQuests,
    dailyQuests,
    weeklyQuests,
    visibleQuests,
    switchTab,
    activateIndex,
  };
}
