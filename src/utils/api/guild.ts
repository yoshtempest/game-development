import { request } from "./request";
import type { GuildInfo, GuildInvite, GuildMember, GuildMeResponse, GuildMessage } from "./types";

/** Guilda: dados, convites e chat. */
export const guildApi = {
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
};
