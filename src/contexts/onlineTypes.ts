import type { GameRoomChannel } from "@/services/gameroom";

export type OnlinePlayer = {
  id: string;
  name: string;
  character?: string;
  scene?: string;
  x?: number;
  y?: number;
  direction?: string;
  moving?: boolean;
  hasPeru?: boolean;
  /** Animação em curso (ex.: sentado); `null` = em pé. */
  emote?: ExploreEmote | null;
  /** Pasta do sprite do pet equipado; `null` = sem pet. */
  petType?: string | null;
  petStars?: number;
  guildId?: string | null;
  accountUsername?: string;
  accountTag?: string;
  updatedAt: number;
};

export type OnlineRoom = {
  id: string;
  name: string;
  hostId: string;
  players: OnlinePlayer[];
  createdAt: number;
};

/** O que cada jogador anuncia de si: posição, cena, personagem e guilda. */
export type PlayerStatePatch = {
  scene?: string;
  x?: number;
  y?: number;
  character?: string;
  direction?: string;
  moving?: boolean;
  hasPeru?: boolean;
  /** Animação em curso (ex.: sentado); `null` = em pé. */
  emote?: ExploreEmote | null;
  /** Pasta do sprite do pet equipado; `null` = sem pet. */
  petType?: string | null;
  petStars?: number;
  guildId?: string | null;
  accountUsername?: string;
  accountTag?: string;
};

export type OnlineContextValue = {
  playerId: string;
  playerName: string;
  roomId: string | null;
  room: OnlineRoom | null;
  connected: boolean;
  reconnecting: boolean;
  guildId: string | null;
  setGuildId: (id: string | null) => void;
  createRoom: (name: string) => Promise<OnlineRoom>;
  joinRoom: (code: string) => Promise<OnlineRoom>;
  leaveRoom: () => Promise<void>;
  updateState: (state: PlayerStatePatch) => void;
  channel: GameRoomChannel;
};
