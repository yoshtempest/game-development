import type { Dispatch, RefObject, SetStateAction } from "react";

import type { BattleBarrier, NpcBlind } from "@/utils/types/battle/npcControl";

/**
 * Dependências comuns das habilidades da Laricell. Vêm prontas do
 * `useBattleCombat`: a guarda de uso (`usableRef`) é calculada uma vez no
 * `useLaricellAbilities` e compartilhada, porque a regra "pode usar
 * habilidade agora" é a mesma para as cinco.
 */
export type LaricellAbilityDeps = {
  player: Player;
  npc: { x: number; y: number };
  usableRef: RefObject<boolean>;
  isPausedRef: RefObject<boolean>;
  cooldownReduction: number;
  playSound: (sound: SoundId) => void;
  /** +carga da Expansão de Domínio (regra de toda habilidade ativa). */
  onUsed: () => void;
};

/** Brincos em voo/explodindo: o alvo é fixado no arremesso. */
export type LaricellEarrings = {
  id: number;
  x: number;
  y: number;
  phase: "fuse" | "explosion";
};

/**
 * Granada de fumaça: `preThrow` e `throw` a mostram na mão da Laricell (uma
 * posição por pose); em `flying` ela vai da mão até o alvo no chão.
 */
export type LaricellSmokeBomb = {
  id: number;
  phase: "preThrow" | "throw" | "flying";
  /** Laricell no momento do arremesso (a mão sai daqui). */
  x: number;
  y: number;
  facing: "left" | "right";
  targetX: number;
  targetY: number;
};

/** O que a cena precisa para desenhar as habilidades da Laricell. */
export type LaricellVisual = {
  wall: BattleBarrier | null;
  earrings: LaricellEarrings | null;
  smokeBomb: LaricellSmokeBomb | null;
  /** Centro da nuvem de fumaça no chão, enquanto ela dura. */
  smoke: { x: number; y: number } | null;
  vampireActive: boolean;
  /** Mordida em curso (posição do alvo, para o flash). */
  bite: { x: number; y: number } | null;
};

export type LaricellAbilitiesProps = Omit<LaricellAbilityDeps, "usableRef"> & {
  setPlayer: Dispatch<SetStateAction<Player>>;
  freezeActionsUntilRef: RefObject<number>;
  disabledRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  barrierRef: RefObject<BattleBarrier | null>;
  npcBlindRef: RefObject<NpcBlind | null>;
  vampireActive: boolean;
  setVampireActive: Dispatch<SetStateAction<boolean>>;
  /** Golpe de área do funil de dano (`useBattleDamage.handleAbilityAreaHit`). */
  areaHit: (
    abilityId: string,
    x: number,
    y: number,
    radius: number,
    multiplier: number,
  ) => void;
};

/** Um botão: estado de cooldown + press. */
export type LaricellAbilityButton = {
  press: () => void;
  usable: boolean;
  remaining: number;
};

export type LaricellAbilitiesApi = {
  iceWall: LaricellAbilityButton;
  earrings: LaricellAbilityButton;
  smokeBomb: LaricellAbilityButton;
  vampireForm: LaricellAbilityButton;
  bite: LaricellAbilityButton;
  visual: LaricellVisual;
};
