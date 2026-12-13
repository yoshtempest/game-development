import type { RefObject } from "react";

import type { SpawnDamageFn } from "@/utils/types/battle/spawnDamageFn";
import type { DamageArmor } from "@/utils/types/battle/damageKind";
import type { Enchantment } from "@/data/equipment/enchantments";
import type { RaparigaCatId } from "@/data/characters/pets/petSkills";
import type { PetBlind } from "@/gameRules/battle/petSkill/blind";

/**
 * O que a cena precisa desenhar quando a habilidade do pet acontece. É só
 * apresentação: o efeito de jogo (dano, cegueira, empurrão) é resolvido aqui
 * nos funis normais antes de emitir o evento.
 *
 * - `cat`: sprite do gato sorteado pela Rapariga, perto do jogador.
 * - `tornado`: tornado do Peru na posição do alvo que ficou cego.
 * - `tsunami`: onda do Leviathan saindo da posição do jogador; `dir` é o lado
 *   para onde ela varre a arena (1 = direita, -1 = esquerda).
 */
export type PetSkillVisualEvent =
  | { kind: "cat"; catId: RaparigaCatId }
  | { kind: "tornado"; fromX: number; dir: 1 | -1 }
  | { kind: "tsunami"; fromX: number; dir: 1 | -1 };

export type PetSkillRunDeps = {
  petLevel: number;
  petStars: number;
  /**
   * Multiplicador da afinidade pet ↔ jogador (`getPetAffinityMultiplier`),
   * aplicado a dano, cura, escudo e força de invocação do pet.
   */
  affinityMultiplier: number;
  playerLevel: number;
  groundY: number;
  beginCoffinSequence: (
    spawnPositions: number[],
    groundY: number,
    npcType: string,
    onSpawn: (npcType: string, x: number) => void,
  ) => void;
  npcType: string;
  playerX: number;
  playerY: number;
  battle: {
    npcArmor: DamageArmor;
    npcHP: number;
    npcMaxHp: number;
    setNpcHP: React.Dispatch<React.SetStateAction<number>>;
    playerMaxHp: number;
    setPlayerHP: React.Dispatch<React.SetStateAction<number>>;
    setPlayerShield: React.Dispatch<React.SetStateAction<number>>;
  };
  spawnDamageRef: RefObject<SpawnDamageFn>;
  /** `updateNpc` aplica o clamp da arena no `x` (empurrão do Tsunami). */
  npc: {
    x: number;
    y: number;
    updateNpc: (partial: { x?: number }) => void;
  };
  summonAlly: (
    npcType: string,
    overrideX?: number,
    options?: { level?: number; statMultiplier?: number },
  ) => void;
  triggerJumpAttack: (npcY: number, cb: (damage: number) => void) => void;
  triggerTeleportBite: (
    targetX: number,
    targetY: number,
    cb: (damage: number) => void,
  ) => void;
  /** Põe o pet no sprite `invoking` por `durationMs` (hungryKing). */
  triggerPetInvoke: (durationMs: number) => void;
  applyNpcBleed: (durationMs: number, tickDamage?: number) => void;
  summons: SummonedNpc[];
  setSummons: React.Dispatch<React.SetStateAction<SummonedNpc[]>>;
  summonsBleedUntilRef: RefObject<Record<string, number>>;
  npcRootedUntilRef: RefObject<number>;
  rootedSummonsUntilRef: RefObject<Record<string, number>>;
  rootDurationMs: number;
  /**
   * Fim de cada status de encantamento no NPC principal. O congelamento do
   * Tsunami reusa o `freeze` daqui (com `npcStaggerRef` segurando o NPC) para
   * o indicador de status e o reset da derrota valerem sem caminho paralelo.
   */
  npcEnchantUntilRef: RefObject<Record<Enchantment, number>>;
  npcStaggerRef: RefObject<number>;
  /** Cegueira do Tornado de Terra (Peru) no NPC principal. */
  npcPetBlindRef: RefObject<PetBlind>;
  /** Cegueira do Tornado de Terra (Peru) por summon inimigo (id → cegueira). */
  summonsPetBlindRef: RefObject<Record<string, PetBlind>>;
  /**
   * Rapariga: gato já sorteado para esta invocação. O botão mostra o mesmo
   * gato que será invocado; ausente = sorteia no momento do uso (fallback).
   */
  raparigaCatId?: RaparigaCatId;
  /** Apresentação da habilidade na cena (não altera nenhuma regra). */
  onVisual?: (visual: PetSkillVisualEvent) => void;
  playSound: (sound: SoundId, loop?: boolean, volumeOverride?: number) => void;
};
