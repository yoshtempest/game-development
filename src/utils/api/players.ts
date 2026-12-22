import { request } from "./request";
import type { PlayerProfile } from "./types";

/** Perfil público de outros jogadores. */
export const playersApi = {
  getPlayerProfile: (id: number) =>
    request<PlayerProfile>("GET", `/players/${id}/profile`),
};
