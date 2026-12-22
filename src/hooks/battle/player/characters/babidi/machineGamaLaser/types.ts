import type { Dispatch, RefObject, SetStateAction } from "react";

import type { MachineGamaLaserBeam } from "@/gameRules/battle/characters/babidi/machineGamaLaser";
import type { VampirismStats } from "@/gameRules/battle/vampirism/applyVampirism";
import type { DamageArmor } from "@/utils/types/battle/damageKind";
import type { NPCBattleState } from "@/utils/types/npc/npc";

export type Props = {
  player: Player;
  PLAYER_SIZE: number;
  char: { stats: { strength: number } };
  playerClass: PlayerClass;
  cooldownReduction: number;
  npc: {
    x: number;
    y: number;
    updateNpc: (partial: Partial<NPCBattleState>) => void;
  };
  npcArmor: DamageArmor;
  setNpcHP: Dispatch<SetStateAction<number>>;
  summons: SummonedNpc[];
  setSummons: Dispatch<SetStateAction<SummonedNpc[]>>;
  giveSummonRewards: (npcClass: NPCClass) => void;
  vampirism: VampirismStats;
  playerMaxHp: number;
  setPlayerHP: Dispatch<SetStateAction<number>>;
  spawnDamageNumber: (
    value: number,
    x: number,
    y: number,
    type: DamageType,
  ) => void;
  registerHitRef: RefObject<(damage: number) => void>;
  freezeActionsUntilRef: RefObject<number>;
  isPausedRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  playSound: (sound: SoundId, loop?: boolean, volumeOverride?: number) => void;
};

export type MachineGamaLaserApi = {
  beam: MachineGamaLaserBeam | null;
  press: () => void;
  usable: boolean;
  remaining: number;
};
