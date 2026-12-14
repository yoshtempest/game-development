import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/contexts/AuthContext";
import { api, type FriendInfo, type FriendRequest } from "@/utils/api";

export function useFriends() {
  const { isAuthenticated, user } = useAuth();
  const [friends, setFriends] = useState<FriendInfo[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setFriends([]);
      setRequests([]);
      return;
    }
    setLoading(true);
    try {
      const res = await api.getFriends();
      setFriends(res.friends ?? []);
      setRequests(res.requests ?? []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar amigos");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const id = window.setInterval(() => {
      void refresh();
    }, 5000);
    return () => window.clearInterval(id);
  }, [isAuthenticated, refresh]);

  const sendRequest = useCallback(async (nickname: string, tag: string) => {
    await api.sendFriendRequest(nickname, tag);
  }, []);

  const accept = useCallback(async (id: number) => {
    await api.acceptFriendRequest(id);
    await refresh();
  }, [refresh]);

  const decline = useCallback(async (id: number) => {
    await api.declineFriendRequest(id);
    setRequests((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return { isAuthenticated, user, friends, requests, loading, error, setError, refresh, sendRequest, accept, decline };
}
