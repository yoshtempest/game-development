import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useVictory } from "@/hooks/battle/victory/useVictory";
import { useHighlight } from "@/hooks/battle/highlight/useHighlight";
import { useTombstones } from "@/contexts/TombstoneContext";
import type { ReplayData } from "@/utils/types/replay";

/** Tempo em que o NPC fica sozinho no palco antes do outro do player. */
const NPC_OUTRO_LEAD_MS = 1500;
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
  const outroTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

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

  // Sequência de vitória: Clear/NPC → Outro do player → Highlight
  useEffect(() => {
    if (!showVictory) return undefined;
    if (!hasBattleOutro) {
      prepareAndShowHighlight();
      return undefined;
    }

    // 1. O NPC entra em cena sozinho; a animação Clear acompanha o lead.
    setShowClear(true);
    setShowNpcOutro(true);

    // 2. Depois do lead, começa o outro do player (modal + sprite + fala).
    const clearTimeoutId = setTimeout(() => {
      setShowClear(false);
      setShowNpcOutro(false);
      setShowOutro("victory");

      // 3. Após o outro do player, prepara highlight.
      outroTimeoutRef.current = setTimeout(() => {
        setShowOutro(null);
        prepareAndShowHighlight();
      }, PLAYER_OUTRO_MS);
    }, NPC_OUTRO_LEAD_MS); // Lead do NPC

    return () => {
      window.clearTimeout(clearTimeoutId);
      if (outroTimeoutRef.current) window.clearTimeout(outroTimeoutRef.current);
    };
  }, [showVictory, prepareAndShowHighlight, hasBattleOutro]);

  // Derrota: o NPC vencedor comemora primeiro (sprite de vitória + pulinhos) e
  // só depois o player entra no outro de derrota. Sem esse lead, o sprite/retrato
  // de vitória do NPC e o de derrota do player trocavam no mesmo frame.
  useEffect(() => {
    if (!showDefeat) return undefined;
    if (!hasBattleOutro) {
      prepareAndShowHighlight();
      return undefined;
    }

    setShowNpcOutro(true);

    const leadTimeoutId = setTimeout(() => {
      setShowNpcOutro(false);
      setShowOutro("defeat");
      outroTimeoutRef.current = setTimeout(() => {
        setShowOutro(null);
        prepareAndShowHighlight();
      }, PLAYER_OUTRO_MS);
    }, NPC_OUTRO_LEAD_MS);

    return () => {
      window.clearTimeout(leadTimeoutId);
      if (outroTimeoutRef.current) window.clearTimeout(outroTimeoutRef.current);
    };
  }, [showDefeat, prepareAndShowHighlight, hasBattleOutro]);

  const handleCloseOutro = useCallback(() => {
    if (outroTimeoutRef.current) window.clearTimeout(outroTimeoutRef.current);
    setShowOutro(null);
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
    showClear,
    showHighlight,
    highlightData,
    handleCloseHighlight,
    skipVictoryDelay,
    setSkipVictoryDelay,
    lastRewards,
    setLastRewards,
    handleCloseOutro,
    handleContinue,
  };
}
