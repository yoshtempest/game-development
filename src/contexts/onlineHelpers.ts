import {
  ONLINE_ROOM_SESSION_KEY,
  ONLINE_SEAT_SESSION_KEY,
} from "@/data/storageKeys";
import { EXPLORE_EMOTES } from "@/data/player/emotes";
import type {
  Room,
  RoomMessage,
  RoomSeat,
} from "@/services/gameroom";

import type { OnlineRoom, PlayerStatePatch } from "./onlineTypes";

const PLAYER_ID_KEY = "jomasio_online_player_id";

/**
 * Intervalo mínimo entre dois `playerState` enviados. O jogador anda célula a
 * célula e cada passo chama `updateState`; agrupar em 100 ms mantém o avatar
 * remoto fluido sem gastar o rate limit da sala (120 msg/s por jogador).
 */
export const PLAYER_STATE_INTERVAL_MS = 100;

/**
 * O `petType` vira caminho de imagem de quem recebe: só nome de pasta simples,
 * nada de `/` ou `..`.
 */
const PET_TYPE_PATTERN = /^[\w-]{1,40}$/;

const PLAYER_STATE_KEYS = [
  "scene",
  "x",
  "y",
  "character",
  "direction",
  "moving",
  "hasPeru",
  "emote",
  "petType",
  "petStars",
  "guildId",
  "accountUsername",
  "accountTag",
] as const satisfies readonly (keyof PlayerStatePatch)[];

export function readSession(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSession(key: string, value: string | null): void {
  try {
    if (value) sessionStorage.setItem(key, value);
    else sessionStorage.removeItem(key);
  } catch {
    return;
  }
}

/**
 * Lugar salvo na aba, para o `resume` depois de um reload dentro da janela de
 * reconexão do gameroom (10 s).
 */
export function readSeat(): RoomSeat | null {
  const raw = readSession(ONLINE_SEAT_SESSION_KEY);
  if (!raw) return null;
  try {
    const seat = JSON.parse(raw) as Partial<RoomSeat>;
    if (
      typeof seat.code === "string" &&
      typeof seat.playerId === "string" &&
      typeof seat.resumeToken === "string" &&
      typeof seat.slot === "number"
    ) {
      return seat as RoomSeat;
    }
  } catch {
    return null;
  }
  return null;
}

export function writeSeat(seat: RoomSeat | null): void {
  writeSession(ONLINE_SEAT_SESSION_KEY, seat ? JSON.stringify(seat) : null);
  writeSession(ONLINE_ROOM_SESSION_KEY, seat?.code ?? null);
}

export function getLocalPlayerId(): string {
  let id = localStorage.getItem(PLAYER_ID_KEY);
  if (!id) {
    id = `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(PLAYER_ID_KEY, id);
  }
  return id;
}

/**
 * Extrai de uma mensagem `playerState` só os campos de estado conhecidos, com o
 * tipo certo — o corpo veio de outro cliente e não é confiável.
 */
export function pickPlayerState(msg: RoomMessage): PlayerStatePatch {
  const patch: PlayerStatePatch = {};
  for (const key of PLAYER_STATE_KEYS) {
    const value = msg[key];
    if (value === undefined) continue;
    if ((key === "x" || key === "y" || key === "petStars") && typeof value === "number") patch[key] = value;
    else if ((key === "moving" || key === "hasPeru") && typeof value === "boolean") {
      patch[key] = value;
    } else if (key === "emote") {
      if (value === null) patch.emote = null;
      const known = EXPLORE_EMOTES.find((option) => option.id === value);
      if (known) patch.emote = known.id;
    } else if (key === "petType") {
      if (value === null || (typeof value === "string" && PET_TYPE_PATTERN.test(value))) {
        patch.petType = value;
      }
    } else if (key === "guildId" && (typeof value === "string" || value === null)) {
      patch.guildId = value;
    } else if (
      (key === "scene" || key === "character" || key === "direction" || key === "accountUsername" || key === "accountTag") &&
      typeof value === "string"
    ) {
      patch[key] = value;
    }
  }
  return patch;
}

/**
 * Junta a presença do gameroom (quem está, nome, anfitrião) com o estado que
 * cada jogador anunciou por `playerState`.
 */
export function buildRoom(
  room: Room,
  name: string,
  createdAt: number,
  states: Record<string, PlayerStatePatch & { updatedAt?: number }>,
): OnlineRoom {
  return {
    id: room.code,
    name,
    hostId: room.host_id ?? "",
    createdAt,
    players: room.players.map((player) => ({
      ...states[player.player_id],
      id: player.player_id,
      name: player.name,
      updatedAt: states[player.player_id]?.updatedAt ?? createdAt,
    })),
  };
}
