import { request } from "./request";
import type { RankedLeague, RankedMatch, RankedPlayer } from "./types";

/** Ranqueado: posição, fila e resultado. */
export const rankedApi = {
  getRankedMe: () => request<{ pdd: number; league: RankedLeague; inQueue: boolean; match: RankedMatch | null }>("GET", "/ranked/me"),
  getRankedLeague: () => request<{ league: RankedLeague; players: RankedPlayer[] }>("GET", "/ranked/league"),
  getRankedLeaderboard: () => request<{ players: RankedPlayer[] }>("GET", "/ranked/leaderboard"),
  joinRankedQueue: () => request<{ match: RankedMatch | null; queued: boolean }>("POST", "/ranked/queue/join"),
  leaveRankedQueue: () => request<{ ok: boolean }>("POST", "/ranked/queue/leave"),
  getRankedQueueStatus: () => request<{ inQueue: boolean; match: RankedMatch | null }>("GET", "/ranked/queue/status"),
  reportRankedResult: (matchId: number, won: boolean) =>
    request<{ ok: boolean }>("POST", `/ranked/match/${matchId}/result`, { won }),
};
