import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useOnline } from "@/contexts/OnlineContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/utils/api";
import {
  useBattleSocket,
  type BattleSocketMessage,
} from "@/hooks/useBattleSocket";
import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import { ROUTE_TO_BATTLE_KEY } from "@/data/battle/config";
import { playerPath } from "@/utils/paths";
import {
  PVP_BEST_OF_OPTIONS,
  parsePvpBestOf,
  type PvpBestOf,
} from "@/hooks/battle/pvp/usePvpMatch";
import { EnterListener, CancelListener } from "./listeners";
import { FriendListPanel } from "./FriendListPanel";
import { RankedPanel } from "./RankedPanel";
import styles from "./styles.module.css";

type ChoiceState =
  | null
  | { kind: "interact"; targetId: string; targetName: string }
  | { kind: "pvpBestOf"; targetId: string; targetName: string }
  | { kind: "guildInvite"; fromId: string; fromName: string };

/** Rota do duelo; o state leva oponente, lado e tamanho da série. */
const PVP_ROUTE = "/battle/pvp";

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
  const inBattle =
    ROUTE_TO_BATTLE_KEY[location.pathname] !== undefined ||
    location.pathname.startsWith("/battle/tester/");

  const [choice, setChoice] = useState<ChoiceState>(null);
  const [pendingInvite, setPendingInvite] = useState<{
    fromId: string;
    fromName: string;
  } | null>(null);
  const [pendingPvp, setPendingPvp] = useState<{
    fromId: string;
    fromName: string;
    bestOf: PvpBestOf;
  } | null>(null);
  const [pendingFriendInvite, setPendingFriendInvite] = useState<{
    fromId: string;
    fromName: string;
    fromUsername?: string;
    fromTag?: string;
  } | null>(null);
  /** x1 que eu mandei e ainda espera resposta (o aceite chega sem `bestOf`). */
  const sentPvpRef = useRef<{ to: string; bestOf: PvpBestOf } | null>(null);
  const [showFriends, setShowFriends] = useState(false);
  const [showRanked, setShowRanked] = useState(false);

  // Detecta jogador remoto à frente
  const frontTile = (() => {
    const dx =
      player.direction === "left" ? -1 : player.direction === "right" ? 1 : 0;
    const dy =
      player.direction === "up" ? -1 : player.direction === "down" ? 1 : 0;
    return { x: player.gridX + dx, y: player.gridY + dy };
  })();

  const remoteAhead = online.room?.players.find(
    (p) =>
      p.id !== online.playerId &&
      p.scene === location.pathname &&
      p.x === frontTile.x &&
      p.y === frontTile.y,
  );

  // Convites e respostas chegam por assinatura: com `lastMessage` um
  // `roomState` logo depois apagava o convite antes de a ChoiceBox abrir.
  const playerId = online.playerId;
  const setGuildId = online.setGuildId;
  useEffect(() => {
    // Em batalha a única ação é atacar: convites recebidos (guilda, x1) não
    // abrem ChoiceBox nem navegam o jogador para fora da luta.
    if (inBattle) return;
    const forMe = (msg: BattleSocketMessage) => msg.to === playerId;
    const offPvpInvite = subscribe("pvpInvite", (msg) => {
      if (!forMe(msg)) return;
      setPendingPvp({
        fromId: String(msg.from),
        fromName: String((msg.fromName as string) ?? "Jogador"),
        bestOf: parsePvpBestOf(msg.bestOf),
      });
    });
    const offGuildInvite = subscribe("guildInvite", (msg) => {
      if (!forMe(msg)) return;
      setPendingInvite({
        fromId: String(msg.from),
        fromName: (msg.fromName as string) ?? "Jogador",
      });
    });
    const offGuildResponse = subscribe("guildResponse", (msg) => {
      if (!forMe(msg) || !msg.accept) return;
      setGuildId(String(msg.from));
    });
    const offPvpResponse = subscribe("pvpResponse", (msg) => {
      if (!forMe(msg)) return;
      const sent = sentPvpRef.current;
      if (!sent || sent.to !== String(msg.from)) return;
      sentPvpRef.current = null;
      if (!msg.accept) return;
      void navigate(PVP_ROUTE, {
        state: {
          pvpOpponentId: sent.to,
          pvpSide: "left",
          pvpBestOf: sent.bestOf,
        },
      });
    });
    const offFriendInvite = subscribe("friendInvite", (msg) => {
      if (!forMe(msg)) return;
      setPendingFriendInvite({
        fromId: String(msg.from),
        fromName: String((msg.fromName as string) ?? "Jogador"),
        fromUsername: typeof msg.fromUsername === "string" ? msg.fromUsername : undefined,
        fromTag: typeof msg.fromTag === "string" ? msg.fromTag : undefined,
      });
    });
    const offFriendResponse = subscribe("friendResponse", (msg) => {
      if (!forMe(msg)) return;
      // se aceitou, garante amizade também do lado de quem enviou
      if (msg.accept && typeof msg.fromUsername === "string" && typeof msg.fromTag === "string") {
        void api.acceptFriendDirect(msg.fromUsername, msg.fromTag).catch(() => {});
      }
    });
    return () => {
      offPvpInvite();
      offGuildInvite();
      offGuildResponse();
      offPvpResponse();
      offFriendInvite();
      offFriendResponse();
    };
  }, [subscribe, playerId, setGuildId, navigate, inBattle]);

  // Um convite aberto antes de entrar na luta não pode reaparecer depois dela.
  useEffect(() => {
    if (!inBattle) return;
    setChoice(null);
    setPendingInvite(null);
    setPendingPvp(null);
    setPendingFriendInvite(null);
    sentPvpRef.current = null;
  }, [inBattle]);

  if (!online.connected || inBattle) return null;

  // HUD de guilda (canto inferior esquerdo)
  const guildMate = online.room?.players.find((p) => p.id === online.guildId);

  return (
    <>
      {guildMate && (
        <div className={styles.guildOverlay}>
          <img
            src={playerPath(
              `${guildMate.character ?? "drika"}/expressions/default.webp`,
            )}
            alt={guildMate.name}
            width={32}
            height={32}
            style={{ borderRadius: "50%" }}
          />
          <div className={styles.guildInfo}>
            <p>Você</p>
            <p>{online.playerName}</p>
            <p>{guildMate.name}</p>
          </div>
        </div>
      )}

      {/* Interação: tecla Enter quando há jogador à frente */}
      {remoteAhead && (
        <div className={`hint ${styles.interactHint}`}>
          [L] Interagir com {remoteAhead.name}
        </div>
      )}

      {choice?.kind === "interact" && (
        <ChoiceBox
          prompt={`Interagir com ${choice.targetName}`}
          options={["Convidar para guilda", "Adicionar amigo", "Chamar pro x1"]}
          onSelect={(idx) => {
            if (idx === 0) {
              send({
                type: "guildInvite",
                to: choice.targetId,
                from: online.playerId,
                fromName: online.playerName,
              });
            } else if (idx === 1) {
              if (user?.username && user?.tag) {
                send({
                  type: "friendInvite",
                  to: choice.targetId,
                  from: online.playerId,
                  fromName: online.playerName,
                  fromUsername: user.username,
                  fromTag: user.tag,
                });
                setChoice(null);
                return;
              }
              setShowFriends(true);
              setChoice(null);
              return;
            } else if (idx === 2) {
              setChoice({
                kind: "pvpBestOf",
                targetId: choice.targetId,
                targetName: choice.targetName,
              });
              return;
            }
            setChoice(null);
          }}
        />
      )}

      {choice?.kind === "pvpBestOf" && (
        <ChoiceBox
          prompt={`x1 contra ${choice.targetName}`}
          options={PVP_BEST_OF_OPTIONS.map((n) =>
            n === 1 ? "Melhor de 1" : `Melhor de ${n}`,
          )}
          onSelect={(idx) => {
            const bestOf = PVP_BEST_OF_OPTIONS[idx] ?? 1;
            sentPvpRef.current = { to: choice.targetId, bestOf };
            send({
              type: "pvpInvite",
              to: choice.targetId,
              from: online.playerId,
              fromName: online.playerName,
              bestOf,
            });
            setChoice(null);
          }}
        />
      )}

      {pendingInvite && (
        <ChoiceBox
          prompt={`${pendingInvite.fromName} convidou você para a guilda`}
          options={["Entrar para guilda", "Recusar"]}
          onSelect={(idx) => {
            send({
              type: "guildResponse",
              to: pendingInvite.fromId,
              from: online.playerId,
              accept: idx === 0,
            });
            if (idx === 0) online.setGuildId(pendingInvite.fromId);
            setPendingInvite(null);
          }}
        />
      )}

      {pendingPvp && (
        <ChoiceBox
          prompt={`${pendingPvp.fromName} chamou você para um x1 (${
            pendingPvp.bestOf === 1
              ? "melhor de 1"
              : `melhor de ${pendingPvp.bestOf}`
          })`}
          options={["Aceitar", "Recusar"]}
          onSelect={(idx) => {
            send({
              type: "pvpResponse",
              to: pendingPvp.fromId,
              from: online.playerId,
              accept: idx === 0,
            });
            if (idx === 0) {
              void navigate(PVP_ROUTE, {
                state: {
                  pvpOpponentId: pendingPvp.fromId,
                  pvpSide: "right",
                  pvpBestOf: pendingPvp.bestOf,
                },
              });
            }
            setPendingPvp(null);
          }}
        />
      )}

      {pendingFriendInvite && (
        <ChoiceBox
          prompt={`${pendingFriendInvite.fromName} enviou um pedido de amizade`}
          options={["Aceitar", "Recusar"]}
          onSelect={(idx) => {
            const accepted = idx === 0;
            send({
              type: "friendResponse",
              to: pendingFriendInvite.fromId,
              from: online.playerId,
              accept: accepted,
              fromUsername: user?.username,
              fromTag: user?.tag,
            });
            if (accepted && pendingFriendInvite.fromUsername && pendingFriendInvite.fromTag) {
              void api.acceptFriendDirect(pendingFriendInvite.fromUsername, pendingFriendInvite.fromTag).catch(() => {});
            }
            setPendingFriendInvite(null);
          }}
        />
      )}

      {/* Trigger de interação por tecla Enter */}
      {remoteAhead && (
        <EnterListener
          onEnter={() =>
            setChoice({
              kind: "interact",
              targetId: remoteAhead.id,
              targetName: remoteAhead.name,
            })
          }
        />
      )}

      <div className={styles.multiplayerButtons}>
        <button
          type="button"
          className={styles.friendsButton}
          onClick={() => { setShowFriends((v) => !v); setShowRanked(false); }}
        >
          Amigos
        </button>
        <button
          type="button"
          className={styles.friendsButton}
          onClick={() => { setShowRanked((v) => !v); setShowFriends(false); }}
        >
          Rankeada
        </button>
      </div>

      {showFriends && <FriendListPanel onClose={() => setShowFriends(false)} />}
      {showRanked && <RankedPanel onClose={() => setShowRanked(false)} />}

      <CancelListener
        onCancel={() => {
          setChoice(null);
          setPendingInvite(null);
          setShowFriends(false);
          setShowRanked(false);
        }}
      />
    </>
  );
}
