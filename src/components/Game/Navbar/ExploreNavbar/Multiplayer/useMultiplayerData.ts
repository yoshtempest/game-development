import { useEffect, useState } from "react";

import { useStableCallback } from "@/hooks/useStableCallback";
import {
  api,
  type FriendInfo,
  type FriendRequest,
  type GuildInvite,
  type GuildMember,
  type GuildMessage,
  type RankedLeague,
  type RankedMatch,
  type RankedPlayer,
} from "@/utils/api";

/** Estado e ações de dados do painel Multiplayer (amigos, guilda, ranking). */
export function useMultiplayerData(
  inMultiplayer: boolean,
  isAuthenticated: boolean,
) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [friends, setFriends] = useState<FriendInfo[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [friendQuery, setFriendQuery] = useState("");

  const [guildName, setGuildName] = useState<string | null>(null);
  const [members, setMembers] = useState<GuildMember[]>([]);
  const [guildInvites, setGuildInvites] = useState<GuildInvite[]>([]);
  const [guildMessages, setGuildMessages] = useState<GuildMessage[]>([]);
  const [guildNameInput, setGuildNameInput] = useState("");
  const [guildInviteInput, setGuildInviteInput] = useState("");
  const [chatText, setChatText] = useState("");

  const [league, setLeague] = useState<RankedLeague | null>(null);
  const [rankedPlayers, setRankedPlayers] = useState<RankedPlayer[]>([]);
  const [myPdd, setMyPdd] = useState(0);
  const [inQueue, setInQueue] = useState(false);
  const [match, setMatch] = useState<RankedMatch | null>(null);

  const loadAll = useStableCallback(async () => {
    if (!inMultiplayer || !isAuthenticated) return;
    try {
      const [friendsRes, guildRes, guildInv, me, leagueRes, messagesRes] =
        await Promise.all([
          api.getFriends(),
          api.getGuild(),
          api.getGuildInvites(),
          api.getRankedMe(),
          api.getRankedLeague(),
          api
            .getGuild()
            .then(async (g) =>
              g.guild ? api.getGuildMessages(0) : { messages: [] },
            )
            .catch(() => ({ messages: [] })),
        ]);
      setFriends(friendsRes.friends ?? []);
      setFriendRequests(friendsRes.requests ?? []);
      setGuildName(guildRes.guild?.name ?? null);
      setMembers((guildRes.members as GuildMember[]) ?? []);
      setGuildInvites(guildInv.invites ?? []);
      setMyPdd(me.pdd ?? 0);
      setInQueue(me.inQueue);
      setMatch(me.match ?? null);
      setLeague(leagueRes.league);
      setRankedPlayers(leagueRes.players ?? []);
      setGuildMessages(
        (messagesRes as { messages?: GuildMessage[] }).messages ?? [],
      );
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar");
    }
  });

  useEffect(() => {
    void loadAll();
  }, [inMultiplayer, isAuthenticated, loadAll]);
  useEffect(() => {
    if (!inMultiplayer || !isAuthenticated) return;
    const id = window.setInterval(() => {
      void loadAll();
    }, 5000);
    return () => window.clearInterval(id);
  }, [inMultiplayer, isAuthenticated, loadAll]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro");
    } finally {
      setBusy(false);
    }
  }

  async function sendFriendRequest() {
    setFeedback(null);
    setError(null);
    const m = friendQuery.trim().match(/^(.+)#(\d{6})$/);
    if (!m) {
      setFeedback("Use o formato Nome#123456.");
      return;
    }
    setBusy(true);
    try {
      await api.sendFriendRequest(m[1]!.trim(), m[2]!);
      setFeedback("Pedido de amizade enviado");
      setFriendQuery("");
      await loadAll();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro";
      setFeedback(
        msg.includes("não existe")
          ? "Um jogador com esse nickname e hashtag não existe."
          : msg,
      );
    } finally {
      setBusy(false);
    }
  }

  return {
    busy,
    error,
    feedback,
    friends,
    friendRequests,
    friendQuery,
    setFriendQuery,
    guildName,
    members,
    guildInvites,
    guildMessages,
    guildNameInput,
    setGuildNameInput,
    guildInviteInput,
    setGuildInviteInput,
    chatText,
    setChatText,
    league,
    rankedPlayers,
    myPdd,
    inQueue,
    match,
    run,
    sendFriendRequest,
  };
}
