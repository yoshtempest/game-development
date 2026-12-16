import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ONLINE_GUILD_SESSION_KEY } from "@/data/storageKeys";
import {
  GAMEROOM_BASE_URL,
  GAMEROOM_GAME_SLUG,
  GameRoomChannel,
  type ChannelStatus,
  type RoomEvent,
  type RoomSeat,
} from "@/services/gameroom";

import type {
  OnlineContextValue,
  OnlineRoom,
  PlayerStatePatch,
} from "./onlineTypes";

export type {
  OnlinePlayer,
  OnlineRoom,
  PlayerStatePatch,
} from "./onlineTypes";

import {
  buildRoom,
  getLocalPlayerId,
  pickPlayerState,
  PLAYER_STATE_INTERVAL_MS,
  readSeat,
  readSession,
  writeSeat,
  writeSession,
} from "./onlineHelpers";

const OnlineContext = createContext<OnlineContextValue | null>(null);

/**
 * Sessão online da aba sobre o tempest-gameroom (`gameroom.buscar.app.br`).
 *
 * A conexão é aberta só quando o jogador cria, entra ou volta a uma sala — quem
 * joga offline nunca abre socket. A presença (quem está na sala, anfitrião,
 * queda e volta) vem do gameroom; posição, cena e personagem de cada jogador
 * viajam como mensagem `playerState` entre os clientes, o papel que o
 * `POST /state` do `server/` antigo fazia.
 */
export function OnlineProvider({ children }: { children: ReactNode }) {
  const localPlayerId = useMemo(getLocalPlayerId, []);
  const [playerName] = useState(
    () => localStorage.getItem("playerName") ?? "Jogador",
  );
  const [channel] = useState(
    () =>
      new GameRoomChannel({
        apiUrl: GAMEROOM_BASE_URL,
        game: GAMEROOM_GAME_SLUG,
        playerName: () => localStorage.getItem("playerName") ?? "Jogador",
      }),
  );
  const [status, setStatus] = useState<ChannelStatus>(channel.status);
  const [seat, setSeat] = useState<RoomSeat | null>(null);
  const [room, setRoom] = useState<OnlineRoom | null>(null);
  const [guildId, setGuildId] = useState<string | null>(() =>
    readSession(ONLINE_GUILD_SESSION_KEY),
  );

  const statesRef = useRef<Record<string, PlayerStatePatch & { updatedAt?: number }>>({});
  const localStateRef = useRef<PlayerStatePatch>({});
  const roomNameRef = useRef<string | null>(null);
  const createdAtRef = useRef(Date.now());
  const sendTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSentRef = useRef(0);

  const playerId = seat?.playerId ?? localPlayerId;

  const rebuild = useCallback(() => {
    const current = channel.room;
    if (!current) {
      setRoom(null);
      return;
    }
    const name = roomNameRef.current ?? `Sala ${current.code}`;
    setRoom(buildRoom(current, name, createdAtRef.current, statesRef.current));
  }, [channel]);

  const sendPlayerState = useCallback(() => {
    if (sendTimerRef.current) {
      clearTimeout(sendTimerRef.current);
      sendTimerRef.current = null;
    }
    lastSentRef.current = Date.now();
    channel.send({ type: "playerState", ...localStateRef.current });
  }, [channel]);

  const announceSelf = useCallback(() => {
    sendPlayerState();
    const current = channel.room;
    const mySeat = channel.seat;
    if (current && mySeat && current.host_id === mySeat.playerId && roomNameRef.current) {
      channel.send({ type: "roomInfo", name: roomNameRef.current });
    }
  }, [channel, sendPlayerState]);

  const seated = useCallback(
    (next: RoomSeat): OnlineRoom | null => {
      writeSeat(next);
      setSeat(next);
      createdAtRef.current = Date.now();
      rebuild();
      announceSelf();
      const current = channel.room;
      return current
        ? buildRoom(
            current,
            roomNameRef.current ?? `Sala ${current.code}`,
            createdAtRef.current,
            statesRef.current,
          )
        : null;
    },
    [announceSelf, channel, rebuild],
  );

  const clearSeat = useCallback(() => {
    writeSeat(null);
    setSeat(null);
    setRoom(null);
    roomNameRef.current = null;
    statesRef.current = {};
  }, []);

  useEffect(() => {
    const offStatus = channel.subscribeStatus(() => setStatus(channel.status));
    const offRoom = channel.subscribeRoom((event: RoomEvent) => {
      if (event.type === "player_left") delete statesRef.current[event.player_id];
      rebuild();
      if (event.type === "player_joined" || event.type === "player_reconnected") {
        announceSelf();
      }
    });
    const offLost = channel.subscribeSeatLost(() => clearSeat());
    const offState = channel.subscribe("playerState", (msg) => {
      const from = typeof msg.from === "string" ? msg.from : null;
      if (!from) return;
      statesRef.current[from] = {
        ...statesRef.current[from],
        ...pickPlayerState(msg),
        updatedAt: Date.now(),
      };
      rebuild();
    });
    const offInfo = channel.subscribe("roomInfo", (msg) => {
      if (msg.from !== channel.room?.host_id || typeof msg.name !== "string") return;
      roomNameRef.current = msg.name.slice(0, 30);
      rebuild();
    });
    return () => {
      offStatus();
      offRoom();
      offLost();
      offState();
      offInfo();
    };
  }, [announceSelf, channel, clearSeat, rebuild]);

  useEffect(() => {
    let active = true;
    const saved = readSeat();
    if (saved) {
      channel
        .resume(saved)
        .then((next) => {
          if (active) seated(next);
        })
        .catch(() => {
          if (active) clearSeat();
        });
    }
    return () => {
      active = false;
      if (sendTimerRef.current) clearTimeout(sendTimerRef.current);
      channel.close();
    };
  }, [channel, clearSeat, seated]);

  useEffect(() => {
    writeSession(ONLINE_GUILD_SESSION_KEY, guildId);
    localStateRef.current = { ...localStateRef.current, guildId };
  }, [guildId]);

  const createRoom = useCallback(
    async (name: string) => {
      roomNameRef.current = name.trim().slice(0, 30) || null;
      const next = await channel.create();
      const built = seated(next);
      if (!built) throw new Error("sala criada sem estado");
      return built;
    },
    [channel, seated],
  );

  const joinRoom = useCallback(
    async (code: string) => {
      roomNameRef.current = null;
      const next = await channel.join(code.trim().toUpperCase());
      const built = seated(next);
      if (!built) throw new Error("sala sem estado");
      return built;
    },
    [channel, seated],
  );

  const leaveRoom = useCallback(async () => {
    await channel.leave();
    clearSeat();
    setGuildId(null);
  }, [channel, clearSeat]);

  const updateState = useCallback(
    (state: PlayerStatePatch) => {
      localStateRef.current = { ...localStateRef.current, ...state };
      if (!channel.seat) return;
      const wait = PLAYER_STATE_INTERVAL_MS - (Date.now() - lastSentRef.current);
      if (wait <= 0) {
        sendPlayerState();
        return;
      }
      if (!sendTimerRef.current) {
        sendTimerRef.current = setTimeout(sendPlayerState, wait);
      }
    },
    [channel, sendPlayerState],
  );

  const value = useMemo<OnlineContextValue>(
    () => ({
      playerId,
      playerName,
      roomId: seat?.code ?? null,
      room,
      connected: seat !== null && room !== null,
      reconnecting: status.reconnecting,
      guildId,
      setGuildId,
      createRoom,
      joinRoom,
      leaveRoom,
      updateState,
      channel,
    }),
    [
      playerId,
      playerName,
      seat,
      room,
      status.reconnecting,
      guildId,
      createRoom,
      joinRoom,
      leaveRoom,
      updateState,
      channel,
    ],
  );

  return (
    <OnlineContext.Provider value={value}>{children}</OnlineContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useOnline() {
  const ctx = useContext(OnlineContext);
  if (!ctx) throw new Error("useOnline precisa do OnlineProvider");
  return ctx;
}
