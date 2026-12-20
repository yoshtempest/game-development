import { useEffect, useRef, useState } from "react";
import type { NavigateFunction } from "react-router";

import { api } from "@/utils/api";
import type { BattleSocketMessage } from "@/hooks/useBattleSocket";
import {
  parsePvpBestOf,
  type PvpBestOf,
} from "@/hooks/battle/pvp/usePvpMatch";

/** Rota do duelo; o state leva oponente, lado e tamanho da série. */
export const PVP_ROUTE = "/battle/pvp";

export type ChoiceState =
  | null
  | { kind: "interact"; targetId: string; targetName: string }
  | {
      kind: "pvpBestOf";
      targetId: string;
      targetName: string;
      friendly: boolean;
    }
  | { kind: "guildInvite"; fromId: string; fromName: string };

export type PendingInvite = {
  fromId: string;
  fromName: string;
};

export type PendingPvp = {
  fromId: string;
  fromName: string;
  bestOf: PvpBestOf;
  friendly: boolean;
};

export type PendingFriendInvite = {
  fromId: string;
  fromName: string;
  fromUsername?: string;
  fromTag?: string;
};

export type SentPvp = {
  to: string;
  bestOf: PvpBestOf;
  friendly: boolean;
};

type Params = {
  inBattle: boolean;
  playerId: string;
  playerName: string;
  subscribe: (
    type: string,
    listener: (msg: BattleSocketMessage) => void,
  ) => () => void;
  send: (msg: BattleSocketMessage) => void;
  setGuildId: (id: string | null) => void;
  navigate: NavigateFunction;
  username?: string;
  tag?: string;
};

/**
 * Estado e protocolo dos convites sociais (guilda, amizade, x1 e luta
 * amistosa). Recebe as respostas por assinatura de tipo: com `lastMessage`
 * um `roomState` logo depois apagava o convite antes de a ChoiceBox abrir.
 */
export function useSocialInvites({
  inBattle,
  playerId,
  playerName,
  subscribe,
  send,
  setGuildId,
  navigate,
  username,
  tag,
}: Params) {
  const [choice, setChoice] = useState<ChoiceState>(null);
  const [pendingInvite, setPendingInvite] = useState<PendingInvite | null>(null);
  const [pendingPvp, setPendingPvp] = useState<PendingPvp | null>(null);
  const [pendingFriendInvite, setPendingFriendInvite] =
    useState<PendingFriendInvite | null>(null);
  /** x1 que eu mandei e ainda espera resposta (o aceite chega sem `bestOf`). */
  const sentPvpRef = useRef<SentPvp | null>(null);

  useEffect(() => {
    // Em batalha a única ação é atacar: convites recebidos (guilda, x1) não
    // abrem ChoiceBox nem navegam o jogador para fora da luta.
    if (inBattle) return;
    const forMe = (msg: BattleSocketMessage) => msg.to === playerId;
    const offPvpInvite = subscribe("pvpInvite", (msg) => {
      if (!forMe(msg)) return;
      setPendingPvp({
        fromId: String(msg.from),
        fromName: String((msg.fromName as string) ?? "Jogador"),
        bestOf: parsePvpBestOf(msg.bestOf),
        friendly: msg.friendly === true,
      });
    });
    const offGuildInvite = subscribe("guildInvite", (msg) => {
      if (!forMe(msg)) return;
      setPendingInvite({
        fromId: String(msg.from),
        fromName: (msg.fromName as string) ?? "Jogador",
      });
    });
    const offGuildResponse = subscribe("guildResponse", (msg) => {
      if (!forMe(msg) || !msg.accept) return;
      setGuildId(String(msg.from));
    });
    const offPvpResponse = subscribe("pvpResponse", (msg) => {
      if (!forMe(msg)) return;
      const sent = sentPvpRef.current;
      if (!sent || sent.to !== String(msg.from)) return;
      sentPvpRef.current = null;
      if (!msg.accept) return;
      void navigate(PVP_ROUTE, {
        state: {
          pvpOpponentId: sent.to,
          pvpSide: "left",
          pvpBestOf: sent.bestOf,
          pvpFriendly: sent.friendly,
        },
      });
    });
    const offFriendInvite = subscribe("friendInvite", (msg) => {
      if (!forMe(msg)) return;
      setPendingFriendInvite({
        fromId: String(msg.from),
        fromName: String((msg.fromName as string) ?? "Jogador"),
        fromUsername:
          typeof msg.fromUsername === "string" ? msg.fromUsername : undefined,
        fromTag: typeof msg.fromTag === "string" ? msg.fromTag : undefined,
      });
    });
    const offFriendResponse = subscribe("friendResponse", (msg) => {
      if (!forMe(msg)) return;
      // se aceitou, garante amizade também do lado de quem enviou
      if (
        msg.accept &&
        typeof msg.fromUsername === "string" &&
        typeof msg.fromTag === "string"
      ) {
        void api
          .acceptFriendDirect(msg.fromUsername, msg.fromTag)
          .catch(() => {});
      }
    });
    return () => {
      offPvpInvite();
      offGuildInvite();
      offGuildResponse();
      offPvpResponse();
      offFriendInvite();
      offFriendResponse();
    };
  }, [subscribe, playerId, setGuildId, navigate, inBattle]);

  // Um convite aberto antes de entrar na luta não pode reaparecer depois dela.
  useEffect(() => {
    if (!inBattle) return;
    setChoice(null);
    setPendingInvite(null);
    setPendingPvp(null);
    setPendingFriendInvite(null);
    sentPvpRef.current = null;
  }, [inBattle]);

  function openInteract(targetId: string, targetName: string) {
    setChoice({ kind: "interact", targetId, targetName });
  }

  function selectInteract(idx: number) {
    if (choice?.kind !== "interact") return;
    if (idx === 0) {
      send({
        type: "guildInvite",
        to: choice.targetId,
        from: playerId,
        fromName: playerName,
      });
    } else if (idx === 1) {
      if (username && tag) {
        send({
          type: "friendInvite",
          to: choice.targetId,
          from: playerId,
          fromName: playerName,
          fromUsername: username,
          fromTag: tag,
        });
      }
      setChoice(null);
      return;
    } else if (idx === 2 || idx === 3) {
      setChoice({
        kind: "pvpBestOf",
        targetId: choice.targetId,
        targetName: choice.targetName,
        friendly: idx === 3,
      });
      return;
    }
    setChoice(null);
  }

  function selectPvpBestOf(bestOf: PvpBestOf) {
    if (choice?.kind !== "pvpBestOf") return;
    sentPvpRef.current = {
      to: choice.targetId,
      bestOf,
      friendly: choice.friendly,
    };
    send({
      type: "pvpInvite",
      to: choice.targetId,
      from: playerId,
      fromName: playerName,
      bestOf,
      friendly: choice.friendly,
    });
    setChoice(null);
  }

  function selectPendingInvite(accept: boolean) {
    if (!pendingInvite) return;
    send({
      type: "guildResponse",
      to: pendingInvite.fromId,
      from: playerId,
      accept,
    });
    if (accept) setGuildId(pendingInvite.fromId);
    setPendingInvite(null);
  }

  function selectPendingPvp(accept: boolean) {
    if (!pendingPvp) return;
    send({
      type: "pvpResponse",
      to: pendingPvp.fromId,
      from: playerId,
      accept,
    });
    if (accept) {
      void navigate(PVP_ROUTE, {
        state: {
          pvpOpponentId: pendingPvp.fromId,
          pvpSide: "right",
          pvpBestOf: pendingPvp.bestOf,
          pvpFriendly: pendingPvp.friendly,
        },
      });
    }
    setPendingPvp(null);
  }

  function selectPendingFriend(accept: boolean) {
    if (!pendingFriendInvite) return;
    send({
      type: "friendResponse",
      to: pendingFriendInvite.fromId,
      from: playerId,
      accept,
      fromUsername: username,
      fromTag: tag,
    });
    if (
      accept &&
      pendingFriendInvite.fromUsername &&
      pendingFriendInvite.fromTag
    ) {
      void api
        .acceptFriendDirect(
          pendingFriendInvite.fromUsername,
          pendingFriendInvite.fromTag,
        )
        .catch(() => {});
    }
    setPendingFriendInvite(null);
  }

  function cancelMenus() {
    setChoice(null);
    setPendingInvite(null);
  }

  return {
    choice,
    pendingInvite,
    pendingPvp,
    pendingFriendInvite,
    openInteract,
    selectInteract,
    selectPvpBestOf,
    selectPendingInvite,
    selectPendingPvp,
    selectPendingFriend,
    cancelMenus,
  };
}
