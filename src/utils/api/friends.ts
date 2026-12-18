import { request } from "./request";
import type { FriendInfo, FriendRequest } from "./types";

/** Amigos, pedidos e presença. */
export const friendsApi = {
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
};
