import type { Dispatch, RefObject, SetStateAction } from "react";

import type { BattleManaApi } from "@/contexts/Battle/BattleManaContext";

export type Props = {
  player: Player;
  playerCooldown: RefObject<boolean>;
  isEnding: RefObject<boolean>;
  isPausedRef: RefObject<boolean>;
  battleManaRef: RefObject<BattleManaApi | null>;
  setPlayer: Dispatch<SetStateAction<Player>>;
  setPlayerState: (state: PlayerState) => void;
};
