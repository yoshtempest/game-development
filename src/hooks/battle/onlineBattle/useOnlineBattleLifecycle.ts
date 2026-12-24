import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useBattleLifecycle } from "@/hooks/battle/useBattleLifecycle";
import type { BattleNet } from "@/hooks/battle/useBattleNet";

type Props = {
  net: BattleNet;
  onlineConnected: boolean;
  handleRetry: () => void;
  handleContinue: () => void;
  showVictoryBase: boolean;
  showDefeatBase: boolean;
  xpReward: number;
  lastRewards: unknown;
  coopActive: boolean;
  runCoopDefeat?: () => void;
};

/**
 * Ciclo de vida da batalha online: anuncia resultado, sincroniza retry/leave,
 * aplica derrota do co-op no guest e abandona a luta se o socket cair.
 */
export function useOnlineBattleLifecycle({
  net,
  onlineConnected,
  handleRetry,
  handleContinue,
  showVictoryBase,
  showDefeatBase,
  xpReward,
  lastRewards,
  coopActive,
  runCoopDefeat,
}: Props) {
  const navigate = useNavigate();
  const { isHost, isGuest, isPvp, connected, send, subscribe } = net;

  // Socket da batalha caído por 15 s tira o jogador da luta. Só vale online:
  // fora de sala não existe socket, e "sem conexão" ali é o estado normal.
  useEffect(() => {
    if (isHost || !onlineConnected) return;
    if (connected) return;
    const t = setTimeout(() => {
      void navigate(-1);
    }, 15000);
    return () => clearTimeout(t);
  }, [isHost, onlineConnected, connected, navigate]);

  const { remoteResult, remoteRewards, notifyResult, clearRemoteResult } =
    useBattleLifecycle({
      isHost,
      send,
      subscribe,
    });

  // Guest: acompanha retry/leave do host. O retry reinicia a luta local em vez
  // de `location.reload()` — o reload apagaria sala e guilda da memória.
  const handleRetryRef = useLatestRef(handleRetry);
  const coopDefeatRanRef = useRef(false);
  // Os dois apertam continuar quase juntos: sem isto o guest saía pelo próprio
  // botão e de novo pelo `battleLeave`, voltando uma página a mais.
  const hasLeftRef = useRef(false);
  useEffect(() => {
    if (isHost || isPvp) return;
    const offRetry = subscribe("battleRetry", () => {
      coopDefeatRanRef.current = false;
      hasLeftRef.current = false;
      clearRemoteResult();
      handleRetryRef.current();
    });
    const offLeave = subscribe("battleLeave", () => {
      if (hasLeftRef.current) return;
      hasLeftRef.current = true;
      void navigate(-1);
    });
    return () => {
      offRetry();
      offLeave();
    };
  }, [isHost, isPvp, subscribe, clearRemoteResult, handleRetryRef, navigate]);

  // Guest no co-op: a derrota da dupla chega pelo líder. O guest roda a própria
  // derrota uma vez (morte/tempo do personagem dele), já que ao cair só virou
  // espectador.
  useEffect(() => {
    if (!isGuest || !coopActive || remoteResult !== "defeat") return;
    if (coopDefeatRanRef.current) return;
    coopDefeatRanRef.current = true;
    runCoopDefeat?.();
  }, [isGuest, coopActive, remoteResult, runCoopDefeat]);

  const handleRetrySync = () => {
    hasLeftRef.current = false;
    handleRetry();
    if (isHost && onlineConnected) {
      send({ type: "battleRetry" });
    }
  };

  const handleContinueSync = () => {
    if (isGuest && hasLeftRef.current) return;
    hasLeftRef.current = true;
    handleContinue();
    if (isHost && onlineConnected) {
      send({ type: "battleLeave" });
    }
  };

  const showVictory = isGuest ? remoteResult === "victory" : showVictoryBase;
  const showDefeat = isGuest ? remoteResult === "defeat" : showDefeatBase;

  useEffect(() => {
    if (!isHost) return;
    if (showVictory) notifyResult("victory", { xpReward, lastRewards });
    else if (showDefeat) notifyResult("defeat", { xpReward, lastRewards });
  }, [
    isHost,
    showVictory,
    showDefeat,
    notifyResult,
    xpReward,
    lastRewards,
  ]);

  return {
    remoteResult,
    remoteRewards,
    notifyResult,
    clearRemoteResult,
    handleRetrySync,
    handleContinueSync,
    showVictory,
    showDefeat,
  };
}
