const API_BASE = "/api";

function getToken(): string | null {
  try {
    return localStorage.getItem("jomasio_token");
  } catch {
    return null;
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Não foi possível conectar ao servidor");
  }

  let json: unknown;
  try {
    json = await res.json();
  } catch {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Erro ${res.status}: servidor indisponível`);
  }

  if (!res.ok) {
    throw new Error(
      (json as Record<string, string>)?.error || "Erro na requisição",
    );
  }

  return json as T;
}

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

export const api = {
  register: (username: string, email: string, password: string) =>
    request<AuthResponse>("POST", "/auth/register", {
      username,
      email,
      password,
    }),

  login: (email: string, password: string) =>
    request<AuthResponse>("POST", "/auth/login", { email, password }),

  me: () =>
    request<{ user: { id: number; username: string; email: string; tag?: string | null } }>(
      "GET",
      "/auth/me",
    ),

  getSave: () => request<SaveResponse>("GET", "/save"),

  putSave: (data: unknown) =>
    request<{ success: boolean }>("PUT", "/save", { data }),

  getGuild: () => request<GuildMeResponse>("GET", "/guilds/me"),
  createGuild: (name: string) =>
    request<GuildMeResponse & { guild: GuildInfo; members: GuildMember[] }>("POST", "/guilds", { name }),
  leaveGuild: () => request<{ ok: boolean }>("POST", "/guilds/leave"),
  inviteToGuild: (username: string) =>
    request<{ ok: boolean }>("POST", "/guilds/invite", { username }),
  getGuildInvites: () => request<{ invites: GuildInvite[] }>("GET", "/guilds/invites"),
  acceptGuildInvite: (id: number) =>
    request<{ ok: boolean }>("POST", `/guilds/invites/${id}/accept`),
  declineGuildInvite: (id: number) =>
    request<{ ok: boolean }>("POST", `/guilds/invites/${id}/decline`),
  getGuildMessages: (afterId: number) =>
    request<{ messages: GuildMessage[] }>("GET", `/guilds/messages?afterId=${afterId}`),
  sendGuildMessage: (text: string) =>
    request<{ ok: boolean; id: number }>("POST", "/guilds/messages", { text }),

  getFriends: () =>
    request<{ friends: FriendInfo[]; requests: FriendRequest[] }>("GET", "/friends"),
  sendFriendRequest: (username: string, tag: string) =>
    request<{ ok: boolean; accepted?: boolean }>("POST", "/friends/request", { username, tag }),
  acceptFriendDirect: (username: string, tag: string) =>
    request<{ ok: boolean }>("POST", "/friends/accept-direct", { username, tag }),
  acceptFriendRequest: (id: number) =>
    request<{ ok: boolean }>("POST", `/friends/requests/${id}/accept`),
  declineFriendRequest: (id: number) =>
    request<{ ok: boolean }>("POST", `/friends/requests/${id}/decline`),
  updatePresence: (scene: string | null, character: string | null, maxLevel: number) =>
    request<{ ok: boolean }>("POST", "/friends/presence", { scene, character, maxLevel }),

  getRankedMe: () => request<{ pdd: number; league: RankedLeague; inQueue: boolean; match: RankedMatch | null }>("GET", "/ranked/me"),
  getRankedLeague: () => request<{ league: RankedLeague; players: RankedPlayer[] }>("GET", "/ranked/league"),
  getRankedLeaderboard: () => request<{ players: RankedPlayer[] }>("GET", "/ranked/leaderboard"),
  joinRankedQueue: () => request<{ match: RankedMatch | null; queued: boolean }>("POST", "/ranked/queue/join"),
  leaveRankedQueue: () => request<{ ok: boolean }>("POST", "/ranked/queue/leave"),
  getRankedQueueStatus: () => request<{ inQueue: boolean; match: RankedMatch | null }>("GET", "/ranked/queue/status"),
  reportRankedResult: (matchId: number, won: boolean) =>
    request<{ ok: boolean }>("POST", `/ranked/match/${matchId}/result`, { won }),
};
