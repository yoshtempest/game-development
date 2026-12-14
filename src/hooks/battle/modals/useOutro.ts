import { useEffect, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useVictory } from "@/hooks/battle/victory/useVictory";
import { useHighlight } from "@/hooks/battle/highlight/useHighlight";
import { useTombstones } from "@/contexts/Item/TombstoneContext";
import type { ReplayData } from "@/utils/types/replay";

/** Duração da animação Clear, antes da fala do NPC. */
const CLEAR_MS = 1500;
/** Tempo da fala do NPC sozinha no palco antes do outro do player. */
const NPC_OUTRO_MS = 3000;
/** Duração do outro do player (retrato, fala e som). */
const PLAYER_OUTRO_MS = 2500;

type OutroProps = {
  redirectTo?: string;
  onVictory?: () => void;
  getReplayData: () => ReplayData | null;
  showHighlightEnabled: boolean;
  /** Só alfas e bosses (ou acima) têm a sequência Clear → Outro. */
  hasBattleOutro: boolean;
};

export function useBattleOutro({
  redirectTo,
  onVictory,
  getReplayData,
  showHighlightEnabled,
  hasBattleOutro,
}: OutroProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { clearPendingTombstoneSpawn } = useTombstones();

  const [showDefeat, setShowDefeat] = useState(false);
  const [showOutro, setShowOutro] = useState<"victory" | "defeat" | null>(null);
  // Fase em que só o NPC está em cena (animação/sprite de fim de batalha).
  // Existe para o outro do player não começar no mesmo frame do NPC.
  const [showNpcOutro, setShowNpcOutro] = useState(false);
  const [skipVictoryDelay, setSkipVictoryDelay] = useState(false);
  const [lastRewards, setLastRewards] = useState<RewardInfo | null>(null);

  const { highlightData, prepareHighlight, clearHighlight } = useHighlight();
  const [showHighlight, setShowHighlight] = useState(false);
  // Nova fase: "clear" para a animação Clear antes do outro
  const [showClear, setShowClear] = useState(false);

  const showHighlightEnabledRef = useLatestRef(showHighlightEnabled);
  const getReplayDataRef = useLatestRef(getReplayData);

  const { showVictory, triggerVictory } = useVictory({ redirectTo });

  const prepareAndShowHighlight = useCallback(() => {
    if (showHighlightEnabledRef.current) {
      const has = prepareHighlight(getReplayDataRef.current);
      if (has) {
        setShowHighlight(true);
      }
    }
  }, [prepareHighlight, getReplayDataRef, showHighlightEnabledRef]);

  // Sem direito ao outro, a vitória pula direto para o highlight (ou para o
  // modal de vitória, se não houver replay). O estado do outro é limpo para
  // não sobrar nada de uma batalha anterior com boss.
  useEffect(() => {
    if (!hasBattleOutro) {
      setShowClear(false);
      setShowOutro(null);
      setShowNpcOutro(false);
    }
  }, [hasBattleOutro]);

  // Retry (ou qualquer volta ao combate) zera o resultado: sem isso um retry
  // recebido no meio do lead/outro deixava `showNpcOutro`/`showOutro` presos e
  // a cena ficava com o modal aberto por cima da luta nova.
  useEffect(() => {
    if (showVictory || showDefeat) return;
    setShowClear(false);
    setShowOutro(null);
    setShowNpcOutro(false);
  }, [showVictory, showDefeat]);

  // Sequência de vitória: Clear → fala do NPC → outro do player → Highlight.
  useEffect(() => {
    if (!showVictory) return undefined;
    if (!hasBattleOutro) {
      prepareAndShowHighlight();
      return undefined;
    }

    // 1. A animação Clear roda sozinha; por cima dela a fala do NPC ficaria
    // ilegível, então o NPC só entra quando o Clear termina.
    setShowClear(true);
    const clearTimeoutId = setTimeout(() => {
      setShowClear(false);
      setShowNpcOutro(true);
    }, CLEAR_MS);

    return () => window.clearTimeout(clearTimeoutId);
  }, [showVictory, prepareAndShowHighlight, hasBattleOutro]);

  // Derrota: o NPC vencedor comemora primeiro (fala + sprite de vitória) e só
  // depois o player entra no outro de derrota. Sem esse lead, o sprite/retrato
  // de vitória do NPC e o de derrota do player trocavam no mesmo frame.
  useEffect(() => {
    if (!showDefeat) return undefined;
    if (!hasBattleOutro) {
      prepareAndShowHighlight();
      return undefined;
    }

    setShowNpcOutro(true);
    return undefined;
  }, [showDefeat, prepareAndShowHighlight, hasBattleOutro]);

  /**
   * Avança da fala do NPC para o outro do player. O auto-advance usa o mesmo
   * caminho: sem clique, a fala do NPC não segura a batalha para sempre.
   */
  const handleCloseNpcOutro = useCallback(() => {
    setShowNpcOutro(false);
    setShowOutro(showVictory ? "victory" : "defeat");
  }, [showVictory]);

  // Fala do NPC: clique/confirmação adianta; o timer garante a passagem mesmo
  // sem input.
  useEffect(() => {
    if (!showNpcOutro) return undefined;
    const id = setTimeout(handleCloseNpcOutro, NPC_OUTRO_MS);
    return () => window.clearTimeout(id);
  }, [showNpcOutro, handleCloseNpcOutro]);

  // Outro do player: clique ou timeout liberam o highlight.
  useEffect(() => {
    if (!showOutro) return undefined;
    const id = setTimeout(() => {
      setShowOutro(null);
      prepareAndShowHighlight();
    }, PLAYER_OUTRO_MS);
    return () => window.clearTimeout(id);
  }, [showOutro, prepareAndShowHighlight]);

  const handleCloseOutro = useCallback(() => {
    setShowOutro(null);
    setShowNpcOutro(false);
    setSkipVictoryDelay(true);
    // Se pulou o outro, ainda tenta preparar highlight
    prepareAndShowHighlight();
  }, [prepareAndShowHighlight]);

  const handleCloseHighlight = useCallback(() => {
    setShowHighlight(false);
    clearHighlight();
  }, [clearHighlight]);

  const handleContinue = useCallback(() => {
    const wasVictory = !!onVictory;
    if (onVictory) onVictory();
    if (!wasVictory) {
      clearPendingTombstoneSpawn();
    }
    if (redirectTo) {
      void navigate(redirectTo, {
        replace: true,
        state: { from: location.pathname },
      });
    }
  }, [
    onVictory,
    redirectTo,
    navigate,
    location.pathname,
    clearPendingTombstoneSpawn,
  ]);

  return {
    showVictory,
    triggerVictory,
    showDefeat,
    setShowDefeat,
    showOutro,
    setShowOutro,
    showNpcOutro,
    showClear,
    showHighlight,
    highlightData,
    handleCloseHighlight,
    skipVictoryDelay,
    setSkipVictoryDelay,
    lastRewards,
    setLastRewards,
    handleCloseOutro,
    handleCloseNpcOutro,
    handleContinue,
  };
}
