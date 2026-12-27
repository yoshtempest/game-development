import type { RefObject } from "react";

import type { BattleManaApi } from "@/contexts/Battle/BattleManaContext";
import type { BombKartVisual } from "@/gameRules/battle/characters/srGuaxinim/kartDomain";

export type Props = {
  player: Player;
  npc: { x: number; y: number };
  summons: readonly { x: number; y: number; hp: number }[];
  /** Pool de Energia espiritual usado para pagar a habilidade. */
  battleManaRef: RefObject<BattleManaApi | null>;
  isPausedRef: RefObject<boolean>;
  cooldownReduction: number;
  playSound: (sound: SoundId) => void;
  /** +carga da Expansão de Domínio (regra de toda habilidade ativa). */
  onUsed: () => void;
  freezeActionsUntilRef: RefObject<number>;
  disabledRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  /** Golpe de área do funil de dano (`useBattleDamage.handleAbilityAreaHit`). */
  areaHit: (
    abilityId: string,
    x: number,
    y: number,
    radius: number,
    multiplier: number,
  ) => void;
};

export type BombKartApi = {
  kart: BombKartVisual | null;
  press: () => void;
  usable: boolean;
  remaining: number;
};
