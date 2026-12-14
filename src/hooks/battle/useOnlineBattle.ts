import { useOnline } from "@/contexts/OnlineContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useOnlineBattleLifecycle } from "@/hooks/battle/onlineBattle/useOnlineBattleLifecycle";
import { useOnlineNpcHits } from "@/hooks/battle/onlineBattle/useOnlineNpcHits";
import { useOnlineNpcSync } from "@/hooks/battle/onlineBattle/useOnlineNpcSync";
import { useOnlinePlayerSync } from "@/hooks/battle/onlineBattle/useOnlinePlayerSync";
import type { OnlineBattleProps } from "@/hooks/battle/onlineBattle/types";

/**
 * Orquestra a camada online da batalha (co-op 2v1 e suporte ao PvP) compondo
 * responsabilidades isoladas: sync do player local, sync do NPC (snapshot
 * autoritativo do líder), resolução de golpes recebidos e ciclo de vida
 * (resultado/retry/leave/queda de socket).
 *
 * O socket em si (`useBattleSocket`) pertence ao `useBattleNet`, montado antes
 * da cena para a IA enxergar o alvo remoto; este hook só consome essa conexão.
 */
export function useOnlineBattle({
  player,
  npc,
  battle,
  net,
  handleRetry,
  handleContinue,
  showVictoryBase,
  showDefeatBase,
  xpReward,
  lastRewards,
  coopActive = false,
  runCoopDefeat,
  honoredSequence = false,
}: OnlineBattleProps) {
  const online = useOnline();
  const { setPlayer } = usePlayer();
  const playerId = online.playerId;

  const { guestHasSnapshot, interpolatedRemoteSnapshot } = useOnlineNpcSync({
    player,
    npc,
    battle,
    net,
  });

  useOnlineNpcHits({
    battle,
    net,
    playerId,
    honoredSequence,
    setPlayer,
  });

  useOnlinePlayerSync({
    player,
    battle,
    net,
    onlineConnected: online.connected,
    onlinePlayerName: online.playerName,
  });

  const {
    remoteResult,
    remoteRewards,
    notifyResult,
    handleRetrySync,
    handleContinueSync,
    showVictory,
    showDefeat,
  } = useOnlineBattleLifecycle({
    net,
    onlineConnected: online.connected,
    handleRetry,
    handleContinue,
    showVictoryBase,
    showDefeatBase,
    xpReward,
    lastRewards,
    coopActive,
    runCoopDefeat,
  });

  return {
    onlineConnected: online.connected,
    isBattleHost: net.isHost,
    isBattleGuest: net.isGuest,
    battleSocketConnected: net.connected,
    battleSocketReconnecting: net.reconnecting,
    battleSocketSend: net.send,
    remotePlayerState: net.remotePlayer,
    interpRemotePlayer: net.interpRemotePlayer,
    guestHasSnapshot,
    remoteResult,
    remoteRewards,
    notifyResult,
    handleRetrySync,
    handleContinueSync,
    showVictory,
    showDefeat,
    remoteBattleSnapshot: net.remoteSnapshot,
    interpolatedRemoteSnapshot,
  };
}
