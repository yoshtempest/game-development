import type { Dispatch, RefObject, SetStateAction } from "react";

import type { BattleManaApi } from "@/contexts/Battle/BattleManaContext";

export type Props = {
  player: Player;
  npcX: number;
  npcY: number;
  playerCooldown: RefObject<boolean>;
  isEnding: RefObject<boolean>;
  isPausedRef: RefObject<boolean>;
  battleManaRef: RefObject<BattleManaApi | null>;
  timeRef: RefObject<TimeEffect[]>;
  setPlayer: Dispatch<SetStateAction<Player>>;
  setPlayerState: (state: PlayerState) => void;
  weapon?: YvelWeapon;
  /**
   * Forja da carga do yvel (issue #217): equipa a arma sorteada ao soltar uma
   * carga completa. Ausente para os demais personagens.
   */
  equipWeapon?: (weapon: YvelWeapon) => boolean;
};
