import type {
  ChannelStatus,
  GameRoomChannel,
  RoomEvent,
} from "@/services/gameroom";
import { pickPlayerState } from "./onlineHelpers";
import type { PlayerStatePatch } from "./onlineTypes";

type Handlers = {
  onStatus: (status: ChannelStatus) => void;
  onRoomEvent: (event: RoomEvent) => void;
  onSeatLost: () => void;
  onPlayerState: (from: string, patch: PlayerStatePatch) => void;
  onRoomInfo: (name: string) => void;
};

/**
 * Liga os listeners do canal online e devolve o cleanup junto. A validação do
 * corpo das mensagens fica aqui; quem chama só atualiza estado/refs.
 */
export function bindOnlineChannel(
  channel: GameRoomChannel,
  {
    onStatus,
    onRoomEvent,
    onSeatLost,
    onPlayerState,
    onRoomInfo,
  }: Handlers,
): () => void {
  const offStatus = channel.subscribeStatus(() => onStatus(channel.status));
  const offRoom = channel.subscribeRoom((event: RoomEvent) => {
    onRoomEvent(event);
  });
  const offLost = channel.subscribeSeatLost(() => onSeatLost());
  const offState = channel.subscribe("playerState", (msg) => {
    const from = typeof msg.from === "string" ? msg.from : null;
    if (!from) return;
    onPlayerState(from, pickPlayerState(msg));
  });
  const offInfo = channel.subscribe("roomInfo", (msg) => {
    if (msg.from !== channel.room?.host_id || typeof msg.name !== "string") {
      return;
    }
    onRoomInfo(msg.name.slice(0, 30));
  });
  return () => {
    offStatus();
    offRoom();
    offLost();
    offState();
    offInfo();
  };
}
