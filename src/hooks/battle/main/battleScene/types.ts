import type { BattleCoop } from "@/hooks/battle/coop/types";
import type { BattleMapConfig } from "@/utils/types/maps/battle";

export type BattleSceneProps = {
  npcType: string;
  redirectTo?: string;
  audioSrc: string;
  onVictory?: () => void;
  map?: BattleMapConfig;
  background?: string;
  training?: boolean;
  isAlfa?: boolean;
  npcLevel?: number;
  playerCount?: number;
  PLAYER_SIZE: number;
  dialogueOpen?: boolean;
  coop?: BattleCoop;
  /** Luta amistosa: placa e habilidades tratam o nível como 100. */
  pvpFriendly?: boolean;
  /** Nível temporário do jogador em lutas roteirizadas (ex.: Natsuki Nv.50, #933). */
  forcedPlayerLevel?: number;
};
