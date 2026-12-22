import { authApi } from "./api/auth";
import { friendsApi } from "./api/friends";
import { guildApi } from "./api/guild";
import { playersApi } from "./api/players";
import { rankedApi } from "./api/ranked";
import { saveApi } from "./api/save";

export type {
  AuthResponse,
  FriendInfo,
  FriendRequest,
  GuildInfo,
  GuildInvite,
  GuildMember,
  GuildMeResponse,
  GuildMessage,
  PlayerProfile,
  RankedLeague,
  RankedMatch,
  RankedPlayer,
  SaveResponse,
} from "./api/types";

/** API agrupada por domínio; a forma plana de `api` permanece idêntica. */
export const api = {
  ...authApi,
  ...saveApi,
  ...guildApi,
  ...friendsApi,
  ...rankedApi,
  ...playersApi,
};
