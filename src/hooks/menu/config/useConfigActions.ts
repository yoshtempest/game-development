import { useCallback } from "react";

import type { UseConfigActionsParams } from "./configActionsTypes";

export function useConfigActions({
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
}: UseConfigActionsParams) {
  /**
   * Executa a ação de uma célula pelos índices recebidos. O teclado passa os
   * refs; o clique/toque passa o alvo direto, sem esperar o próximo render.
   */
  const confirmAt = useCallback(
    (col: number, idx: number): boolean => {
      if (screenRef.current !== "menu") return true;

      playSelectRef.current();

      if (activeTabRef.current === "geral") {
        if (col === 2) {
          if (idx === 0) {
            setShowQuestIndicatorRef.current(!showQuestIndicator);
          }

          if (idx === 1) {
            setSharedXpRef.current(!sharedXp);
          }

          if (idx === 2) {
            setScreen("tutorial");
          }

          if (idx === 3) {
            checkForUpdateRef.current();
          }

          if (idx === 4) {
            if (isInstalledRef.current) {
              setShowInstalledMessageRef.current(true);
            } else if (methodRef.current === "native") {
              void installRef.current();
            } else {
              setShowInstructionsRef.current(true);
            }
          }

          if (idx === 5) {
            setLanguageRef.current(language === "pt" ? "en" : "pt");
          }

          if (idx === 6) {
            onLayoutEditRef.current?.();
            return true;
          }
        }
      }

    if (activeTabRef.current === "batalha") {
      if (idx === 0) {
        setShowComboActionRef.current(!showComboAction);
      }

      if (idx === 1) {
        setShowHighlightRef.current(!showHighlight);
      }

      if (idx === 2) {
        setShowAbilityIntroRef.current(!showAbilityIntro);
      }

      if (idx === 3) {
        navigateRef.current("/training");
      }
    }

    if (activeTabRef.current === "conteudo") {
      onContentConfirmRef.current?.(idx);
    }

    onConfirmRef.current?.();

    return true;
  }, [
    showQuestIndicator,
    sharedXp,
    showComboAction,
    showHighlight,
    showAbilityIntro,
    language,
    screenRef,
    activeTabRef,
    playSelectRef,
    setShowQuestIndicatorRef,
    setSharedXpRef,
    setScreen,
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
  ]);

  const handleConfirm = useCallback((): boolean => {
    if (screenRef.current !== "menu") return true;
    if (isOnTabRef.current) return true;
    return confirmAt(selectedColumnRef.current, selectedIndexRef.current);
  }, [confirmAt, screenRef, isOnTabRef, selectedColumnRef, selectedIndexRef]);

  const handleCancel = useCallback((): boolean => {
    if (modeRef.current === "battle") return true;
    playCloseRef.current();
    if (screenRef.current === "tutorial") {
      setScreen("menu");
      return true;
    }

    return false;
  }, [modeRef, playCloseRef, screenRef, setScreen]);

  return { handleConfirm, handleCancel, confirmAt };
}
