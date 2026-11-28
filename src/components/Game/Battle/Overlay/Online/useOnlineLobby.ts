import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { useOnline } from "@/contexts/OnlineContext";

import { useBattleSocket } from "@/hooks/useBattleSocket";

import { GameRoomError } from "@/services/gameroom";

const GAME_ROUTE = "/jomasioentrance/one";

/**
 * Texto para cada recusa do gameroom (`code` estável do protocolo) ao criar ou
 * entrar numa sala. Código fora da tabela cai na mensagem genérica.
 */
const ROOM_ERROR_MESSAGES: Record<string, string> = {
  room_not_found: "Sala não encontrada. Confira o código.",
  room_full: "Essa sala já está cheia.",
  room_in_match: "Essa sala está no meio de uma partida.",
  server_full: "O servidor online está lotado. Tente de novo em instantes.",
  version_mismatch: "Atualize o jogo para jogar online.",
  connection_closed: "Não foi possível conectar ao servidor online.",
  timeout: "O servidor online não respondeu. Tente de novo.",
};

/**
 * Traduz a falha de `createRoom`/`joinRoom` para a mensagem do lobby.
 *
 * @param error O que a promise rejeitou.
 * @returns Texto para o jogador.
 */
function roomErrorMessage(error: unknown): string {
  if (error instanceof GameRoomError) {
    return ROOM_ERROR_MESSAGES[error.code] ?? "Não foi possível entrar na sala.";
  }
  return "Não foi possível conectar ao servidor online.";
}

export function useOnlineLobby() {
  const navigate = useNavigate();
  const online = useOnline();
  const { connected, room, createRoom, joinRoom, leaveRoom, playerId } = online;

  const { send, lastMessage } = useBattleSocket(online.roomId, online.playerId);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isHost = room?.hostId === playerId;

  useEffect(() => {
    if (isHost || lastMessage?.type !== "play") return;
    const route = typeof lastMessage.route === "string" ? lastMessage.route : GAME_ROUTE;
    void navigate(route);
  }, [isHost, lastMessage, navigate]);

  const create = async () => {
    if (!name.trim() || busy) return;
    setError(null);
    setBusy(true);
    try {
      await createRoom(name.trim());
    } catch (failure) {
      setError(roomErrorMessage(failure));
    } finally {
      setBusy(false);
    }
  };

  const joinByCode = async () => {
    const trimmed = code.trim();
    if (!trimmed || busy) return;
    setError(null);
    setBusy(true);
    try {
      await joinRoom(trimmed);
      void navigate(GAME_ROUTE);
    } catch (failure) {
      setError(roomErrorMessage(failure));
    } finally {
      setBusy(false);
    }
  };

  const play = () => {
    send({ type: "play", route: GAME_ROUTE });
    void navigate(GAME_ROUTE);
  };

  return {
    connected,
    room,
    playerId,
    roomId: online.roomId,
    isHost,

    name,
    setName,
    code,
    setCode,
    error,
    busy,

    create,
    joinByCode,
    leaveRoom,
    play,
  };
}
