/** Tipos compartilhados das respostas da API. */
export type AuthResponse = {
  token: string;
  user: { id: number; username: string; email: string; tag?: string | null };
};

export type SaveResponse = {
  data: unknown;
  updatedAt: string | null;
};

export type GuildMember = {
  id: number;
  username: string;
  role: "owner" | "member" | string;
  joined_at: string;
  max_level?: number;
};

export type GuildInfo = {
  id: number;
  name: string;
  owner_id: number;
  created_at: string;
};

export type GuildMeResponse = {
  guild: GuildInfo | null;
  members?: GuildMember[];
};

export type GuildInvite = {
  id: number;
  guild_id: number;
  inviter_id: number;
  invitee_id: number;
  status: string;
  created_at: string;
  guild_name: string;
  inviter_name: string;
};

export type GuildMessage = {
  id: number;
  guild_id: number;
  user_id: number;
  text: string;
  created_at: string;
  username: string;
};

export type FriendInfo = {
  id: number;
  username: string;
  tag: string | null;
  online: boolean;
  scene: string | null;
  character: string | null;
  maxLevel?: number;
};

export type FriendRequest = {
  id: number;
  created_at: string;
  username: string;
  tag: string | null;
};

export type RankedLeague = { id: number; name: string; min: number; max: number | null };
export type RankedPlayer = { id: number; username: string; tag: string | null; pdd: number; max_level?: number };
/** Perfil público (issue #617); `playTime` em segundos, `null` sem save novo. */
export type PlayerProfile = {
  id: number;
  username: string;
  tag: string | null;
  pdd: number;
  rank: number;
  levels: Record<string, number>;
  playTime: number | null;
};
export type RankedMatch = {
  id: number;
  player_a: number;
  player_b: number;
  status: string;
  a_name: string;
  a_tag: string | null;
  b_name: string;
  b_tag: string | null;
};
