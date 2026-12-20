import { useLocation, useNavigate } from "react-router";
import { useOnline } from "@/contexts/OnlineContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useAuth } from "@/contexts/AuthContext";
import { useBattleSocket } from "@/hooks/useBattleSocket";
import { EnterListener, CancelListener } from "./listeners";
import {
  findRemoteAhead,
  getFrontTile,
  isInBattlePath,
} from "./socialOverlayHelpers";
import { useSocialInvites } from "./useSocialInvites";
import {
  GuildMateHud,
  RemoteInteractHint,
  SocialChoiceModals,
} from "./SocialOverlayParts";

export function SocialOverlay() {
  const navigate = useNavigate();
  const online = useOnline();
  const playerCtx = usePlayer();
  const { user } = useAuth();
  const player = playerCtx.player;
  const location = useLocation();
  const { send, subscribe } = useBattleSocket(online.roomId, online.playerId);

  // Em batalha a tecla de ataque (L) é a mesma de interagir: sem esta trava,
  // apertar o básico no PvP abria o menu social e o jogador mandava convite de
  // guilda (ou x1) em vez de atacar. Durante a luta, nada de convite/amizade.
  const inBattle = isInBattlePath(location.pathname);

  // Detecta jogador remoto à frente
  const frontTile = getFrontTile(player);
  const remoteAhead = findRemoteAhead(
    online.room?.players,
    online.playerId,
    location.pathname,
    frontTile,
  );

  const invites = useSocialInvites({
    inBattle,
    playerId: online.playerId,
    playerName: online.playerName,
    subscribe,
    send,
    setGuildId: online.setGuildId,
    navigate,
    username: user?.username ?? undefined,
    tag: user?.tag ?? undefined,
  });

  if (!online.connected || inBattle) return null;

  const guildMate = online.room?.players.find((p) => p.id === online.guildId);

  return (
    <>
      {guildMate && (
        <GuildMateHud guildMate={guildMate} playerName={online.playerName} />
      )}

      {/* Interação: tecla Enter quando há jogador à frente */}
      {remoteAhead && <RemoteInteractHint name={remoteAhead.name} />}

      <SocialChoiceModals
        choice={invites.choice}
        pendingInvite={invites.pendingInvite}
        pendingPvp={invites.pendingPvp}
        pendingFriendInvite={invites.pendingFriendInvite}
        onInteractSelect={invites.selectInteract}
        onPvpBestOfSelect={invites.selectPvpBestOf}
        onPendingInviteSelect={(idx) =>
          invites.selectPendingInvite(idx === 0)
        }
        onPendingPvpSelect={(idx) => invites.selectPendingPvp(idx === 0)}
        onPendingFriendSelect={(idx) =>
          invites.selectPendingFriend(idx === 0)
        }
      />

      {/* Trigger de interação por tecla Enter */}
      {remoteAhead && (
        <EnterListener
          onEnter={() => invites.openInteract(remoteAhead.id, remoteAhead.name)}
        />
      )}

      <CancelListener onCancel={invites.cancelMenus} />
    </>
  );
}
