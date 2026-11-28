import { useCallback, useEffect, useState } from "react";

import { useOnline } from "@/contexts/OnlineContext";

import type { RoomMessage } from "@/services/gameroom";

export type BattleSocketMessage = RoomMessage;

type BattleSocketListener = (msg: BattleSocketMessage) => void;

/**
 * Canal de mensagens da sala para batalha, social e lobby.
 *
 * Não abre socket: usa a conexão única da aba (`OnlineContext.channel`), então
 * montar vários destes (GameApp, SocialOverlay, batalha) não cria jogadores a
 * mais nem derruba a conexão do outro. `send` só sai com a aba sentada na
 * sala `roomId`; `subscribe` recebe cada mensagem com `from` (quem mandou,
 * carimbado pelo servidor) e `roomId`, inclusive as próprias.
 *
 * @param roomId Sala em que a mensagem vale; `null` silencia o canal.
 * @param playerId Jogador da aba; `null` silencia o canal.
 */
export function useBattleSocket(roomId: string | null, playerId: string | null) {
  const { channel } = useOnline();
  const active = roomId !== null && playerId !== null;
  const [status, setStatus] = useState(channel.status);
  const [lastMessage, setLastMessage] = useState<BattleSocketMessage | null>(null);

  useEffect(() => {
    if (!active) return;
    setStatus(channel.status);
    const offStatus = channel.subscribeStatus(() => setStatus(channel.status));
    const offAny = channel.subscribeAny((msg) => {
      if (msg.roomId === roomId) setLastMessage(msg);
    });
    return () => {
      offStatus();
      offAny();
    };
  }, [active, channel, roomId]);

  const send = useCallback(
    (msg: BattleSocketMessage) => {
      if (!active || channel.seat?.code !== roomId) return;
      channel.send(msg);
    },
    [active, channel, roomId],
  );

  const subscribe = useCallback(
    (type: string, listener: BattleSocketListener) =>
      channel.subscribe(type, (msg) => {
        if (msg.roomId === roomId) listener(msg);
      }),
    [channel, roomId],
  );

  return {
    connected: active && status.connected,
    reconnecting: active && status.reconnecting,
    lastMessage: active ? lastMessage : null,
    send,
    subscribe,
  };
}
