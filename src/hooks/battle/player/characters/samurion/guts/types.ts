import type { Dispatch, RefObject, SetStateAction } from "react";

import type { BattleManaApi } from "@/contexts/Battle/BattleManaContext";
import type { GutsSkillId } from "@/data/characters/samurion/guts";
import type { GutsSlash } from "@/gameRules/battle/characters/samurion/gutsSkills";
import type { BasicHitOptions } from "@/utils/types/battle/basicHitOptions";
import type { NpcMind } from "@/utils/types/battle/npcControl";
import type { PlaySound } from "@/utils/types/audio";
import type { BattleObstacle } from "@/utils/types/maps/battle";
import type { NPCBattleState } from "@/utils/types/npc/npc";

export type GutsSkillsProps = {
  /** Samuel com a espada do Guts na mão. */
  enabled: boolean;
  player: Player;
  setPlayer: Dispatch<SetStateAction<Player>>;
  npc: {
    x: number;
    y: number;
    updateNpc: (partial: Partial<NPCBattleState>) => void;
  };
  npcHP: number;
  summons: SummonedNpc[];
  setSummons: Dispatch<SetStateAction<SummonedNpc[]>>;
  obstacles?: BattleObstacle[];
  battleManaRef: RefObject<BattleManaApi | null>;
  cooldownReduction: number;
  freezeActionsUntilRef: RefObject<number>;
  isPausedRef: RefObject<boolean>;
  disabledRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  /** Golpe de área do funil de dano (`useBattleDamage.handleAbilityAreaHit`). */
  areaHit: (
    abilityId: string,
    x: number,
    y: number,
    radius: number,
    multiplier: number,
    options?: BasicHitOptions,
  ) => void;
  // ── Domínio ──
  charges: number;
  chargesMax: number;
  setDelicia: Dispatch<SetStateAction<number>>;
  npcMindRef: RefObject<NpcMind | null>;
  /** Fim da confusão de todos os summons inimigos (ms). */
  summonsConfusedUntilRef: RefObject<number>;
  summonsBleedUntilRef: RefObject<Record<string, number>>;
  applyNpcBleed: (durationMs: number) => void;
  /** Fecha a Armadura de Berserker na hora, com a fúria em qualquer ponto. */
  activateBerserker: () => void;
  playSound: PlaySound;
  /** +carga da Expansão de Domínio (regra de toda habilidade ativa). */
  onUsed: () => void;
};

export type GutsSkillButtonState = {
  id: GutsSkillId;
  /** Segundos de recarga. */
  remaining: number;
  usable: boolean;
  press: () => void;
};

export type GutsSkillsApi = {
  /** Vazio quando a espada do Guts não está na mão. */
  buttons: readonly GutsSkillButtonState[];
  slashes: readonly GutsSlash[];
  domain: {
    /** Fundo do domínio em cena (inclui a quebra do vidro). */
    active: boolean;
    shattering: boolean;
    usable: boolean;
    press: () => void;
  };
};
