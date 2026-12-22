import type { Dispatch, RefObject, SetStateAction } from "react";

import type { BattleManaApi } from "@/contexts/Battle/BattleManaContext";
import type {
  YraSealMenu,
  YraSealOption,
  YraSpellId,
} from "@/data/characters/yra/seals";
import type {
  YraEffect,
  YraEnemy,
} from "@/gameRules/battle/characters/yra/sealEffects";
import type { PetState } from "@/hooks/battle/player/pets/pet/types";
import type { BabidiPortal } from "@/legacy/babidiPortals/types";
import type { BasicHitOptions } from "@/utils/types/battle/basicHitOptions";
import type { SpawnDamageFn } from "@/utils/types/battle/spawnDamageFn";
import type { PlaySound } from "@/utils/types/audio";
import type { BattleObstacle } from "@/utils/types/maps/battle";
import type { NPCBattleState } from "@/utils/types/npc/npc";

export type YraPortalsProps = {
  player: Player;
  setPlayer: Dispatch<SetStateAction<Player>>;
  npc: {
    x: number;
    y: number;
    updateNpc: (partial: Partial<NPCBattleState>) => void;
    projectiles: readonly Projectile[];
    setProjectiles: Dispatch<SetStateAction<Projectile[]>>;
  };
  summons: SummonedNpc[];
  setSummons: Dispatch<SetStateAction<SummonedNpc[]>>;
  allies: SummonedNpc[];
  setAllies: Dispatch<SetStateAction<SummonedNpc[]>>;
  pet: PetState;
  setPet: Dispatch<SetStateAction<PetState>>;
  obstacles?: BattleObstacle[];
  timeRef: RefObject<TimeEffect[]>;
  freezeActionsUntilRef: RefObject<number>;
  playSound: PlaySound;
  playerHP: number;
  playerMaxHp: number;
  setPlayerHP: Dispatch<SetStateAction<number>>;
  spawnDamageNumber: SpawnDamageFn;
};

export type YraSealsProps = YraPortalsProps & {
  npcHP: number;
  battleManaRef: RefObject<BattleManaApi | null>;
  cooldownReduction: number;
  isPausedRef: RefObject<boolean>;
  disabledRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  npcRootedUntilRef: RefObject<number>;
  rootedSummonsUntilRef: RefObject<Record<string, number>>;
  npcStaggerRef: RefObject<number>;
  /** Golpe de área do funil de dano (`useBattleDamage.handleAbilityAreaHit`). */
  areaHit: (
    abilityId: string,
    x: number,
    y: number,
    radius: number,
    multiplier: number,
    options?: BasicHitOptions,
  ) => void;
  /** Colisão da lâmina do ataque básico: resolve o dano básico. */
  onBasicHit: (target: YraEnemy) => void;
  /** +carga da Expansão de Domínio (regra de toda habilidade ativa). */
  onUsed: () => void;
};

/** O que a arena desenha. */
export type YraVisual = {
  effects: readonly YraEffect[];
  portals: readonly BabidiPortal[];
};

export type YraSealButtonState = {
  option: YraSealOption;
  /** Segundos de recarga da magia que o selo dispara. */
  remaining: number;
  usable: boolean;
  /** Bloqueio que não é recarga nem mana. */
  reason?: string;
};

export type YraSealsApi = {
  /** `null` = selos fechados: só o botão "Preparar". */
  menu: YraSealMenu | null;
  /** Pode abrir ou fechar os selos agora. */
  usable: boolean;
  toggle: () => void;
  options: readonly YraSealButtonState[];
  pick: (option: YraSealOption) => void;
  visual: YraVisual;
  /** Arremessa a lâmina do ataque básico; `false` = não pôde atacar. */
  fireBasic: () => boolean;
};

export type YraCooldowns = Partial<Record<YraSpellId, number>>;
