import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { useGameControls } from "@/contexts/GameControlsContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useAudio } from "@/hooks/audio/useAudio";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { useSettings } from "@/hooks/settings/useSetting";
import { useUpdate } from "@/contexts/Navbar/UpdateContext";
import { usePWA } from "@/contexts/Navbar/PWAContext";
import { useLatestRef } from "@/hooks/useLatestRef";

import type { ConfigTab } from "@/data/config/tabs";
import { DIALOGUE_SPEED_LIST, type DialogueSpeed } from "@/utils/settings";

import { DIFFICULTY } from "./configConstants";
import { createConfigControls } from "./configControls";
import { useConfigActions } from "./useConfigActions";

export function useConfigSelection(
  isActive: boolean,
  onConfirm?: () => void,
  onContentConfirm?: (index: number) => void,
  onLayoutEdit?: () => void,
) {
  const navigate = useNavigate();
  const { pushControls } = useGameControls();

  const { setDifficulty, difficulty: activeDifficulty, player } = usePlayer();
  const { sfxVolume, setSfxVolume, bgmVolume, setBgmVolume } = useAudio();
  const {
    setDialogueSpeed,
    dialogueSpeed,
    showQuestIndicator,
    setShowQuestIndicator,
    showComboAction,
    setShowComboAction,
    showHighlight,
    setShowHighlight,
    showAbilityIntro,
    setShowAbilityIntro,
    sharedXp,
    setSharedXp,
    language,
    setLanguage,
  } = useSettings();
  const { checkForUpdate } = useUpdate();
  const {
    install,
    isInstalled,
    method,
    setShowInstalledMessage,
    setShowInstructions,
  } = usePWA();
  const { playMove, playSelect, playClose } = useMenuSFX();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedColumn, setSelectedColumn] = useState(0);

  const [activeTab, setActiveTab] = useState<ConfigTab>("geral");
  const [isOnTab, setIsOnTab] = useState(true);

  // menu | tutorial
  const [screen, setScreen] = useState<"menu" | "tutorial">("menu");

  const selectedIndexRef = useLatestRef(selectedIndex);
  const selectedColumnRef = useLatestRef(selectedColumn);
  const screenRef = useLatestRef(screen);
  const isOnTabRef = useLatestRef(isOnTab);
  const activeTabRef = useLatestRef(activeTab);

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
    selectedColumnRef.current = selectedColumn;
    screenRef.current = screen;
    isOnTabRef.current = isOnTab;
    activeTabRef.current = activeTab;
  }, [
    selectedIndex,
    selectedColumn,
    screen,
    isOnTab,
    activeTab,
    selectedIndexRef,
    selectedColumnRef,
    screenRef,
    isOnTabRef,
    activeTabRef,
  ]);

  const playMoveRef = useLatestRef(playMove);
  const playSelectRef = useLatestRef(playSelect);
  const playCloseRef = useLatestRef(playClose);
  const pushControlsRef = useLatestRef(pushControls);
  const setDifficultyRef = useLatestRef(setDifficulty);
  const setSfxVolumeRef = useLatestRef(setSfxVolume);
  const setBgmVolumeRef = useLatestRef(setBgmVolume);
  const setDialogueSpeedRef = useLatestRef(setDialogueSpeed);
  const setShowQuestIndicatorRef = useLatestRef(setShowQuestIndicator);
  const setShowComboActionRef = useLatestRef(setShowComboAction);
  const setShowHighlightRef = useLatestRef(setShowHighlight);
  const setShowAbilityIntroRef = useLatestRef(setShowAbilityIntro);
  const setSharedXpRef = useLatestRef(setSharedXp);
  const setLanguageRef = useLatestRef(setLanguage);
  const checkForUpdateRef = useLatestRef(checkForUpdate);
  const installRef = useLatestRef(install);
  const isInstalledRef = useLatestRef(isInstalled);
  const methodRef = useLatestRef(method);
  const setShowInstalledMessageRef = useLatestRef(setShowInstalledMessage);
  const setShowInstructionsRef = useLatestRef(setShowInstructions);
  const onConfirmRef = useLatestRef(onConfirm);
  const onContentConfirmRef = useLatestRef(onContentConfirm);
  const onLayoutEditRef = useLatestRef(onLayoutEdit);
  const navigateRef = useLatestRef(navigate);

  const modeRef = useLatestRef(player.mode);
  const activeDifficultyRef = useLatestRef(activeDifficulty);
  const activeSpeedRef = useLatestRef(dialogueSpeed);

  /** Cicla a dificuldade ativa (usado pelos triângulos e pelas setas do card). */
  const cycleDifficulty = useCallback(
    (dir: 1 | -1) => {
      const current = DIFFICULTY.indexOf(activeDifficultyRef.current);
      const next = DIFFICULTY[
        (current + dir + DIFFICULTY.length) % DIFFICULTY.length
      ] as NpcDifficulty;
      setDifficultyRef.current(next);
      playMoveRef.current();
    },
    [activeDifficultyRef, setDifficultyRef, playMoveRef],
  );

  /** Cicla a velocidade de diálogo ativa (triângulos e setas do card). */
  const cycleDialogueSpeed = useCallback(
    (dir: 1 | -1) => {
      const current = DIALOGUE_SPEED_LIST.indexOf(activeSpeedRef.current);
      const next = DIALOGUE_SPEED_LIST[
        (current + dir + DIALOGUE_SPEED_LIST.length) %
          DIALOGUE_SPEED_LIST.length
      ] as DialogueSpeed;
      setDialogueSpeedRef.current(next);
      playMoveRef.current();
    },
    [activeSpeedRef, setDialogueSpeedRef, playMoveRef],
  );

  /** Clique/toque numa aba do topo. */
  const selectTab = useCallback(
    (tab: ConfigTab) => {
      playMoveRef.current();
      setActiveTab(tab);
      setIsOnTab(true);
    },
    [playMoveRef],
  );

  /** Clique/toque numa célula: só move a seleção (setas/cards). */
  const selectCell = useCallback((column: number, index: number) => {
    setSelectedColumn(column);
    setSelectedIndex(index);
    setIsOnTab(false);
  }, []);

  const { handleConfirm, handleCancel, confirmAt } = useConfigActions({
    showQuestIndicator,
    sharedXp,
    showComboAction,
    showHighlight,
    showAbilityIntro,
    language,
    screenRef,
    isOnTabRef,
    activeTabRef,
    selectedColumnRef,
    selectedIndexRef,
    modeRef,
    playSelectRef,
    playCloseRef,
    setShowQuestIndicatorRef,
    setSharedXpRef,
    checkForUpdateRef,
    isInstalledRef,
    methodRef,
    installRef,
    setShowInstalledMessageRef,
    setShowInstructionsRef,
    setShowComboActionRef,
    setShowHighlightRef,
    setShowAbilityIntroRef,
    setLanguageRef,
    navigateRef,
    onConfirmRef,
    onContentConfirmRef,
    onLayoutEditRef,
    setScreen,
  });

  /**
   * Clique/toque que já executa a ação da célula. Seleciona primeiro para o
   * destaque acompanhar e reusa `confirmAt` — o clique e o botão de confirmar
   * não podem divergir.
   */
  const activateCell = useCallback(
    (column: number, index: number) => {
      setSelectedColumn(column);
      setSelectedIndex(index);
      setIsOnTab(false);
      confirmAt(column, index);
    },
    [confirmAt],
  );

  useEffect(() => {
    if (!isActive) return;

    const controls = createConfigControls({
      sfxVolume,
      bgmVolume,
      screenRef,
      isOnTabRef,
      activeTabRef,
      selectedColumnRef,
      selectedIndexRef,
      playMoveRef,
      setActiveTab,
      setIsOnTab,
      setSelectedColumn,
      setSelectedIndex,
      setSfxVolumeRef,
      setBgmVolumeRef,
      cycleDifficulty,
      cycleDialogueSpeed,
      handleConfirm,
      handleCancel,
    });

    const remove = pushControlsRef.current(controls);

    return () => remove();
  }, [
    isActive,
    sfxVolume,
    bgmVolume,
    handleConfirm,
    handleCancel,
    setShowQuestIndicator,
    setShowComboAction,
    setShowHighlight,
    setSharedXp,
    checkForUpdateRef,
    installRef,
    isInstalledRef,
    modeRef,
    navigateRef,
    onConfirmRef,
    playCloseRef,
    playMoveRef,
    playSelectRef,
    pushControlsRef,
    setBgmVolumeRef,
    setDialogueSpeedRef,
    setDifficultyRef,
    setSfxVolumeRef,
    setSharedXpRef,
    setShowComboActionRef,
    setShowHighlightRef,
    setShowInstalledMessageRef,
    setShowQuestIndicatorRef,
    activeTabRef,
    isOnTabRef,
    screenRef,
    selectedColumnRef,
    selectedIndexRef,
    cycleDifficulty,
    cycleDialogueSpeed,
  ]);

  return {
    difficulty: DIFFICULTY,
    selectedIndex,
    selectedColumn,
    screen,
    showQuestIndicator,
    showComboAction,
    showHighlight,
    showAbilityIntro,
    sharedXp,
    language,
    activeTab,
    isOnTab,
    cycleDifficulty,
    cycleDialogueSpeed,
    confirmAt,
    selectTab,
    selectCell,
    activateCell,
  };
}
