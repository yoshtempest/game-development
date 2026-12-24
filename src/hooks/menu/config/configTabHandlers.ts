import { cyclePerformanceMode } from "@/utils/battlePerformance";
import { togglePerformanceMeter } from "@/utils/performanceMeter";
import { toggleReducedEffects } from "@/utils/reducedEffects";
import type { UseConfigActionsParams } from "./configActionsTypes";

/** Ações da aba Geral: toggles, tutorial, update, instalação, idioma, layout. */
export function confirmGeneralTab(
  {
    activeTabRef,
    setShowQuestIndicatorRef,
    showQuestIndicator,
    setSharedXpRef,
    sharedXp,
    setScreen,
    checkForUpdateRef,
    isInstalledRef,
    methodRef,
    installRef,
    setShowInstalledMessageRef,
    setShowInstructionsRef,
    setLanguageRef,
    language,
    onLayoutEditRef,
  }: UseConfigActionsParams,
  col: number,
  idx: number,
): void {
  if (activeTabRef.current !== "geral") return;
  if (col !== 2) return;

  if (idx === 0) setShowQuestIndicatorRef.current(!showQuestIndicator);
  if (idx === 1) setSharedXpRef.current(!sharedXp);
  if (idx === 2) setScreen("tutorial");
  if (idx === 3) checkForUpdateRef.current();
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
  if (idx === 6) onLayoutEditRef.current?.();
}

/** Ações da aba Batalha: visibilidade de HUD e link para o treinamento. */
export function confirmBattleTab(
  {
    activeTabRef,
    setShowComboActionRef,
    showComboAction,
    setShowHighlightRef,
    showHighlight,
    setShowAbilityIntroRef,
    showAbilityIntro,
    navigateRef,
  }: UseConfigActionsParams,
  idx: number,
): void {
  if (activeTabRef.current !== "batalha") return;

  if (idx === 0) setShowComboActionRef.current(!showComboAction);
  if (idx === 1) setShowHighlightRef.current(!showHighlight);
  if (idx === 2) setShowAbilityIntroRef.current(!showAbilityIntro);
  if (idx === 3) cyclePerformanceMode();
  if (idx === 4) toggleReducedEffects();
  if (idx === 5) togglePerformanceMeter();
  if (idx === 6) navigateRef.current("/training");
}

/** Abas que tratam as próprias linhas: Conteúdo e Acessibilidade. */
export function confirmContentTab(
  { activeTabRef, onContentConfirmRef }: UseConfigActionsParams,
  idx: number,
): void {
  const tab = activeTabRef.current;
  if (tab !== "conteudo" && tab !== "acessibilidade") return;
  onContentConfirmRef.current?.(idx);
}
