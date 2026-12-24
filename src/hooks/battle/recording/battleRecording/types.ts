import type {
  PlayerSnap,
  NpcSnap,
  BattleSnap,
  DamageNum,
  SummonSnap,
  PetSnap,
  ReplayFrame,
} from "@/utils/types/replay";
import type { ReplayProjectileSources } from "@/hooks/battle/recording/buildReplayProjectiles";
import type { ComboRank } from "@/utils/types/battle/combo";

export type Props = {
  playerRef: React.RefObject<PlayerSnap>;
  npcRef: React.RefObject<NpcSnap>;
  battleRef: React.RefObject<BattleSnap>;
  damageNumbersRef: React.RefObject<DamageNum[]>;
  summonsRef: React.RefObject<SummonSnap[]>;
  petRef: React.RefObject<PetSnap>;
  comboRef: React.RefObject<{
    count: number;
    rank: ComboRank;
    progress: number;
    nextRank: ComboRank | null;
  }>;
  comboActionRef: React.RefObject<PlayerState | null>;
  projectileSourcesRef: React.RefObject<ReplayProjectileSources>;
  /** Avisa cada quadro gravado, para o destaque guardar a cena junto. */
  onFrameRef: React.RefObject<((frame: ReplayFrame) => void) | null>;
  npcType: string;
  npcLevel: number;
  npcClass: NPCClass;
  isAlfa: boolean;
  playerCharacter: CharacterId;
  playerLevel: number;
  background: string;
  audioSrc: string;
};
