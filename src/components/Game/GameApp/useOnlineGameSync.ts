import { useEffect, useRef } from "react";
import type { NavigateFunction } from "react-router";

import { useLatestRef } from "@/hooks/useLatestRef";
import { api } from "@/utils/api";
import type { ExplorePet } from "@/utils/character/explorePet";
import type { BattleSocketMessage } from "@/hooks/useBattleSocket";
import { ROUTE_TO_BATTLE_KEY } from "@/data/battle/config";
import type { OnlineContextValue, OnlinePlayer } from "@/contexts/onlineTypes";

type PresenceParams = {
  enabled: boolean;
  pathname: string;
  character: string;
  maxLevel: number;
};

/** Presença para friendlist (servidor opcional). */
export function usePresencePing({
  enabled,
  pathname,
  character,
  maxLevel,
}: PresenceParams): void {
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const ping = () => {
      void api.updatePresence(pathname, character, maxLevel).catch(() => {
        if (cancelled) return;
      });
    };
    ping();
    const id = window.setInterval(ping, 20000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [enabled, pathname, character, maxLevel]);
}

type OnlineStateParams = {
  connected: boolean;
  updateState: OnlineContextValue["updateState"];
  pathname: string;
  player: Player;
  pet: ExplorePet | null;
  username?: string;
  tag?: string;
};

/** Espelha a posição/cena do player local no estado online da sala. */
export function useOnlineStateSync({
  connected,
  updateState,
  pathname,
  player,
  pet,
  username,
  tag,
}: OnlineStateParams): void {
  const petType = pet?.npcType ?? null;
  const petStars = pet?.stars ?? 1;

  useEffect(() => {
    if (!connected) return;
    updateState({
      scene: pathname,
      x: player.gridX,
      y: player.gridY,
      character: player.character,
      direction: player.direction,
      moving: player.moving ?? false,
      hasPeru: player.hasPeru ?? false,
      // `null` e não ausente: é ele que avisa os outros que o jogador levantou.
      emote: player.emote ?? null,
      petType,
      petStars,
      accountUsername: username,
      accountTag: tag ?? undefined,
    });
  }, [
    connected,
    pathname,
    player.gridX,
    player.gridY,
    player.character,
    player.direction,
    player.hasPeru,
    player.emote,
    petType,
    petStars,
    player.moving,
    updateState,
    username,
    tag,
  ]);
}

type GuildBattleParams = {
  connected: boolean;
  socketConnected: boolean;
  guildId: string | null;
  playerId: string;
  guildMate: OnlinePlayer | undefined;
  pathname: string;
  locationState: unknown;
  navigate: NavigateFunction;
  send: (msg: BattleSocketMessage) => void;
  subscribe: (
    type: string,
    listener: (msg: BattleSocketMessage) => void,
  ) => () => void;
};

/**
 * Co-op de guilda: o líder anuncia a batalha só para o parceiro
 * (`online.guildId`). PvP e treino continuam 1v1 e não passam por aqui.
 */
export function useGuildBattleSync({
  connected,
  socketConnected,
  guildId,
  playerId,
  guildMate,
  pathname,
  locationState,
  navigate,
  send,
  subscribe,
}: GuildBattleParams): void {
  const lastBattleRouteRef = useRef<string | null>(null);

  useEffect(() => {
    const battleKey = ROUTE_TO_BATTLE_KEY[pathname];
    const isCoopBattle =
      battleKey !== undefined &&
      battleKey !== "pvp" &&
      battleKey !== "training";

    if (!isCoopBattle) {
      lastBattleRouteRef.current = null;
      return;
    }
    if (!connected || !socketConnected || !guildMate) return;
    // Quem chegou como convidado (state.battleLeaderId) não reanuncia.
    if ((locationState as { battleLeaderId?: string } | null)?.battleLeaderId) {
      return;
    }
    if (lastBattleRouteRef.current === pathname) return;
    lastBattleRouteRef.current = pathname;
    send({
      type: "battleStart",
      route: pathname,
      from: playerId,
      to: guildMate.id,
      state: locationState ?? null,
    });
  }, [
    connected,
    socketConnected,
    guildMate,
    pathname,
    locationState,
    playerId,
    send,
  ]);

  // Seguidor: navega só quando o anúncio veio do parceiro de guilda e é
  // endereçado a ele. O líder vai no state para a autoridade do co-op. Por
  // assinatura: com `lastMessage` o `roomState` que chega junto engolia o
  // `battleStart` e o parceiro ficava na exploração.
  const pathnameRef = useLatestRef(pathname);
  useEffect(() => {
    if (!connected || !guildId) return;
    return subscribe("battleStart", (msg) => {
      const from = msg.from as string | undefined;
      const to = msg.to as string | undefined;
      const route = msg.route as string | undefined;
      if (!route || to !== playerId || from !== guildId) return;
      if (route === pathnameRef.current) return;
      const state =
        msg.state && typeof msg.state === "object"
          ? (msg.state as Record<string, unknown>)
          : {};
      void navigate(route, { state: { ...state, battleLeaderId: from } });
    });
  }, [
    connected,
    guildId,
    playerId,
    subscribe,
    pathnameRef,
    navigate,
  ]);
}
