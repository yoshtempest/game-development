import { useCallback, useEffect, useRef, useState } from "react";

import { useAuth } from "@/contexts/AuthContext";
import {
  api,
  type GuildInfo,
  type GuildInvite,
  type GuildMember,
  type GuildMessage,
} from "@/utils/api";

type GuildState = {
  guild: GuildInfo | null;
  members: GuildMember[];
};

export function useGuild() {
  const { isAuthenticated } = useAuth();
  const [state, setState] = useState<GuildState>({ guild: null, members: [] });
  const [invites, setInvites] = useState<GuildInvite[]>([]);
  const [messages, setMessages] = useState<GuildMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastMsgIdRef = useRef(0);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setState({ guild: null, members: [] });
      setInvites([]);
      setMessages([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [me, inv] = await Promise.all([api.getGuild(), api.getGuildInvites()]);
      setState({ guild: me.guild, members: me.members ?? [] });
      setInvites(inv.invites ?? []);
      if (me.guild) {
        const res = await api.getGuildMessages(0);
        setMessages(res.messages ?? []);
        const last = res.messages?.[res.messages.length - 1];
        lastMsgIdRef.current = last?.id ?? 0;
      } else {
        setMessages([]);
        lastMsgIdRef.current = 0;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar guilda");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Poll chat/messages + invites while authenticated.
  const guildId = state.guild?.id ?? null;
  useEffect(() => {
    if (!isAuthenticated) return;
    const poll = async () => {
      try {
        const inv = await api.getGuildInvites();
        setInvites(inv.invites ?? []);
        // se não tem guild, tenta descobrir (pode ter aceitado convite)
        if (!guildId) {
          const me = await api.getGuild();
          if (me.guild) {
            setState({ guild: me.guild, members: me.members ?? [] });
            const res = await api.getGuildMessages(0);
            setMessages(res.messages ?? []);
            const last = res.messages?.[res.messages.length - 1];
            lastMsgIdRef.current = last?.id ?? 0;
          }
          return;
        }
        const res = await api.getGuildMessages(lastMsgIdRef.current);
        if (res.messages && res.messages.length > 0) {
          setMessages((prev) => {
            const seen = new Set(prev.map((m) => m.id));
            const merged = [...prev];
            for (const m of res.messages) {
              if (!seen.has(m.id)) merged.push(m);
            }
            return merged.slice(-100);
          });
          const last = res.messages[res.messages.length - 1];
          if (last) lastMsgIdRef.current = last.id;
        }
        // refresh members occasionally by lightweight call
        const me = await api.getGuild();
        setState({ guild: me.guild, members: me.members ?? [] });
      } catch {
        // silencioso: servidor opcional
      }
    };
    const id = window.setInterval(() => void poll(), 4000);
    return () => window.clearInterval(id);
  }, [isAuthenticated, guildId]);

  const createGuild = useCallback(async (name: string) => {
    setError(null);
    const res = await api.createGuild(name);
    setState({ guild: res.guild, members: res.members ?? [] });
  }, []);

  const leaveGuild = useCallback(async () => {
    setError(null);
    await api.leaveGuild();
    setState({ guild: null, members: [] });
    setMessages([]);
    lastMsgIdRef.current = 0;
  }, []);

  const invite = useCallback(async (username: string) => {
    setError(null);
    await api.inviteToGuild(username);
  }, []);

  const acceptInvite = useCallback(async (id: number) => {
    setError(null);
    await api.acceptGuildInvite(id);
    await refresh();
  }, [refresh]);

  const declineInvite = useCallback(async (id: number) => {
    setError(null);
    await api.declineGuildInvite(id);
    setInvites((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    setError(null);
    const res = await api.sendGuildMessage(text);
    // otimista: puxa mensagens novas
    const msgs = await api.getGuildMessages(lastMsgIdRef.current);
    if (msgs.messages?.length) {
      setMessages((prev) => {
        const seen = new Set(prev.map((m) => m.id));
        const merged = [...prev];
        for (const m of msgs.messages) if (!seen.has(m.id)) merged.push(m);
        return merged.slice(-100);
      });
      const last = msgs.messages[msgs.messages.length - 1];
      if (last) lastMsgIdRef.current = last.id;
    } else if (res.id) {
      lastMsgIdRef.current = Math.max(lastMsgIdRef.current, res.id);
    }
  }, []);

  return {
    isAuthenticated,
    ...state,
    invites,
    messages,
    loading,
    error,
    setError,
    refresh,
    createGuild,
    leaveGuild,
    invite,
    acceptInvite,
    declineInvite,
    sendMessage,
  };
}
