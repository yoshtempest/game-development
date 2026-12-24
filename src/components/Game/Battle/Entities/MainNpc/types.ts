import type { BattleEntitiesBattle } from "@/components/Game/Battle/Entities/types";
import type { CutInEnemieOverlay } from "@/hooks/battle/player/characters/marshadow/useMarshadowCutInEnemie";
import { NPCBattle } from "@/components/Game/Entities/Npc/Battle";
import type { CharacterId } from "@/data/characters/list";
import type { NpcTrait } from "@/utils/types/npc/npc";
import type { BattleOutroResult } from "@/utils/types/battle/outro";

export type MainNpcProps = {
  x: number;
  y: number;
  TILE_SIZE: number;
  npcType: string;
  state: Parameters<typeof NPCBattle>[0]["state"];
  direction: "left" | "right";
  battle: BattleEntitiesBattle;
  isHidden: boolean;
  isUnderground: boolean;
  isAlfa: boolean;
  trait?: NpcTrait;
  scale?: number;
  cutInEnemie?: CutInEnemieOverlay | null;
  npcBleeding?: boolean;
  /** Reduzido a cinzas pelo sol do Escanor. */
  ashes?: boolean;
  purpleHole?: boolean;
  /** Total de knockbacks do NPC (pose `pushed.webp`). */
  pushCount?: number;
  outroResult?: BattleOutroResult | null;
  mirrorCharacter?: CharacterId;
};
