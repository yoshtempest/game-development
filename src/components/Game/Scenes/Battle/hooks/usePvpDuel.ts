import type { BattleSocketMessage } from "@/hooks/useBattleSocket";
import { useOnline } from "@/contexts/OnlineContext";
import { useBattleNet } from "@/hooks/battle/useBattleNet";
import { useBattleScene } from "@/hooks/battle/main/battleScene/useScene";
import {
  getDomainExpansion,
  getDomainExpansionForm,
} from "@/data/characters/domainExpansions";
import { getSamuelDomainArt } from "@/utils/paths/characters/samurion/samuelDomainArt";
import { usePvpProxy } from "@/hooks/battle/pvp/usePvpProxy";
import { usePvpMatch } from "@/hooks/battle/pvp/usePvpMatch";
import { usePvpDomainClash } from "@/hooks/battle/pvp/usePvpDomainClash";
import { playerAbilityPath } from "@/utils/paths";
import type { Props } from "../types";
import type { RefObject } from "react";

type Params = {
  props: Props;
  battleNet: ReturnType<typeof useBattleNet>;
  online: ReturnType<typeof useOnline>;
  handleRetry: ReturnType<typeof useBattleScene>["handleRetry"];
  navigate: ReturnType<typeof useBattleScene>["navigate"];
  battleSocketSend: (msg: BattleSocketMessage) => void;
  pvpDownRef: RefObject<() => void>;
  player: ReturnType<typeof useBattleScene>["player"];
  vastolordActive: ReturnType<typeof useBattleScene>["vastolordActive"];
  samuelWeapon: ReturnType<typeof useBattleScene>["samuelWeapon"];
  battle: ReturnType<typeof useBattleScene>["battle"];
  domainExpansionPress: ReturnType<
    typeof useBattleScene
  >["domainExpansionPress"];
  domainExpansionUsable: ReturnType<
    typeof useBattleScene
  >["domainExpansionUsable"];
  battlePaused: ReturnType<typeof useBattleScene>["battlePaused"];
  npc: ReturnType<typeof useBattleScene>["npc"];
};

/** Duelo PvP: série e rounds, choque de domínios e o proxy que representa o oponente. */
export function usePvpDuel({
  props,
  battleNet,
  online,
  handleRetry,
  navigate,
  battleSocketSend,
  pvpDownRef,
  player,
  vastolordActive,
  samuelWeapon,
  battle,
  domainExpansionPress,
  domainExpansionUsable,
  battlePaused,
  npc,
}: Params) {
  const { pvpOpponentId, isPvp = false, pvpBestOf = 1 } = props;

  // ── Duelo PvP ──────────────────────────────────────────────────────────
  // Cada jogador controla o próprio avatar; o NPC local é o proxy do oponente.
  const pvpOpponentLabel =
    battleNet.remotePlayer?.name ??
    online.room?.players.find((p) => p.id === pvpOpponentId)?.name ??
    "Oponente";
  const pvpMatch = usePvpMatch({
    enabled: isPvp,
    bestOf: pvpBestOf,
    playerId: online.playerId,
    opponentId: pvpOpponentId ?? null,
    opponentSeen: battleNet.remotePlayer != null,
    opponentFresh: battleNet.remoteFresh,
    resetRound: handleRetry,
    onLeave: () => void navigate(-1),
    send: battleSocketSend,
    subscribe: battleNet.subscribe,
  });
  pvpDownRef.current = pvpMatch.reportLocalDown;

  // Domínio atual (também usado pelo clash PvP).
  const domainConfig = getDomainExpansion(
    player.character,
    getDomainExpansionForm(vastolordActive, samuelWeapon),
  );
  const domainExpansionArt =
    getSamuelDomainArt(domainConfig.kind) ??
    (domainConfig.hasBackgroundArt
      ? playerAbilityPath(player.character, "domainExpansion", "expansion.webp")
      : undefined);

  const domainClash = usePvpDomainClash({
    enabled: isPvp,
    playerId: online.playerId,
    opponentId: pvpOpponentId ?? null,
    round: pvpMatch.round,
    matchPhase: pvpMatch.phase,
    send: battleSocketSend,
    subscribe: battleNet.subscribe,
    charges: battle.delicia,
    maxCharges: battle.hitsToSpecial,
    setCharges: battle.setDelicia,
    rawPress: domainExpansionPress,
    rawUsable: domainExpansionUsable,
    local: {
      character: player.character,
      art: domainExpansionArt ?? null,
      name: domainConfig.name,
      accent: domainConfig.accent,
    },
    paused: battlePaused,
  });

  usePvpProxy({
    enabled: isPvp,
    playerId: online.playerId,
    opponentId: pvpOpponentId ?? null,
    remote: battleNet.remotePlayer,
    interp: battleNet.interpRemotePlayer,
    npc,
    battle,
    playerX: player.x,
    acceptingDamage: pvpMatch.phase === "fighting" && !domainClash.clashActive,
    send: battleSocketSend,
    subscribe: battleNet.subscribe,
  });

  return {
    pvpMatch,
    domainClash,
    pvpOpponentLabel,
    domainExpansionArt,
    domainConfig,
  };
}
