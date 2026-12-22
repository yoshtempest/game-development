import type { Dispatch, RefObject, SetStateAction } from "react";

import type { BattleManaApi } from "@/contexts/Battle/BattleManaContext";
import type { Enchantment } from "@/data/equipment/enchantments";
import type { MageElement } from "@/data/characters/mage/elements";
import type { MageSpell } from "@/data/characters/mage/spells";
import type { MageEffect } from "@/gameRules/battle/mage/spellEffect";
import type { useBattleSystem } from "@/hooks/battle/main/battleSystem/useSystem";
import type {
  BattleBarrier,
  NpcBlind,
  NpcMind,
} from "@/utils/types/battle/npcControl";

import type { SpellCharge } from "./useSpellCharges";

export type MageSpellsProps = {
  elements: readonly MageElement[];
  player: Player;
  setPlayer: Dispatch<SetStateAction<Player>>;
  npc: {
    x: number;
    y: number;
    updateNpc: (partial: { x?: number }) => void;
  };
  npcType: string;
  npcClass: NPCClass;
  summons: readonly SummonedNpc[];
  setSummons: Dispatch<SetStateAction<SummonedNpc[]>>;
  battle: Pick<
    ReturnType<typeof useBattleSystem>,
    | "npcHP"
    | "npcPhase"
    | "playerHP"
    | "playerMaxHp"
    | "setPlayerHP"
    | "setPlayerShield"
    | "spawnDamageNumber"
    | "summonsPetBlindRef"
  >;
  battleManaRef: RefObject<BattleManaApi | null>;
  cooldownReduction: number;
  /** Treino e PvP não rendem alma: não há monstro vencido. */
  canCaptureSoul: boolean;
  summonAlly: (npcType: string) => void;
  isPausedRef: RefObject<boolean>;
  freezeActionsUntilRef: RefObject<number>;
  disabledRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  barrierRef: RefObject<BattleBarrier | null>;
  npcBlindRef: RefObject<NpcBlind | null>;
  npcMindRef: RefObject<NpcMind | null>;
  timeRef: RefObject<TimeEffect[]>;
  npcRootedUntilRef: RefObject<number>;
  rootedSummonsUntilRef: RefObject<Record<string, number>>;
  npcStaggerRef: RefObject<number>;
  npcEnchantUntilRef: RefObject<Record<Enchantment, number>>;
  /** Golpe de área do funil de dano (`useBattleDamage.handleAbilityAreaHit`). */
  areaHit: (
    abilityId: string,
    x: number,
    y: number,
    radius: number,
    multiplier: number,
  ) => void;
  playSound: (sound: SoundId) => void;
  /** +carga da Expansão de Domínio (regra de toda habilidade ativa). */
  onUsed: () => void;
};

/** O que a arena desenha. */
export type MageVisual = {
  effects: readonly MageEffect[];
  /** Alma do inimigo principal marcada para captura. */
  soulMarked: boolean;
};

export type MageSpellButtonState = {
  spell: MageSpell;
  charge: SpellCharge;
  /** Mana no nível de carga atual. */
  cost: number;
  usable: boolean;
  /** Bloqueio que não é recarga nem mana. */
  reason?: string;
};

export type MageSpellsApi = {
  buttons: readonly MageSpellButtonState[];
  cast: (spell: MageSpell) => void;
  /** Cura: segura para canalizar, solta para parar. */
  startHeal: (spell: MageSpell) => void;
  stopHeal: () => void;
  visual: MageVisual;
};
