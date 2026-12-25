import type { CharacterId } from "@/data/characters/list";
import type { MeleeWindup } from "@/gameRules/npc/meleeWindup";
import type { NPCBattleState } from "@/utils/types/npc/npc";

import type { NewPlayerStatus } from "@/gameRules/battle/status/statusEffects";
import type { DamageKind } from "@/utils/types/battle/damageKind";

export type BehaviorContext = {
  npc: NPCBattleState;
  playerX: number;
  playerY: number;
  playerState: PlayerState;
  playerDirection: Direction;
  /** Personagem de quem está na mira (a cópia do multiverso luta como ele). */
  playerCharacter: CharacterId;
  targetX: number;
  targetY: number;
  projectile: Projectile | null;
  setProjectile: (p: Projectile | null) => void;
  lastAttackRef: { current: number };
  /** Preparo do golpe comum (`gameRules/npc/meleeWindup`). */
  meleeWindup: MeleeWindup;
  /**
   * Relógio do NPC: anda junto com `Date.now()`, e mais rápido na fúria. NPC
   * com cronômetros próprios lê daqui, senão a fúria não o alcança.
   */
  now: number;
  /**
   * Golpe corpo a corpo. O segundo argumento é a natureza do dano e decide
   * qual coluna de armadura do player ele fura — ausente = físico. Um NPC
   * que só ataca de longe passa a natureza pelo `onProjectileHit`/`Projectile`
   * em vez deste.
   */
  onMeleeHit: (
    multiplier?: number,
    damageKind?: DamageKind,
    /** Sequência com ritmo próprio: não espera a trava entre dois golpes. */
    bypassCooldown?: boolean,
  ) => void;
  /** Projétil que acertou: o `Projectile.damageType` diz a natureza do dano. */
  onProjectileHit: () => void;
  setForceIdle: (v: boolean) => void;
  npcPhase: number;
  onSummon?: (npcType: string) => void;
  onPullPlayer?: (x: number) => void;
  summonTimerRef?: { current: number };
  playSound?: (sound: SoundId, loop?: boolean, volumeOverride?: number) => void;
  npcHp?: number;
  npcMaxHp?: number;
  onGrabPlayer?: (flipped: boolean) => void;
  onThrowStart?: (npcX: number, npcDirection: "left" | "right") => void;
  onThrowPlayer?: (damageMultiplier: number) => void;
  /** Solta o jogador do agarrão e o joga na vertical (negativo = para cima). */
  onLaunchPlayer?: (velY: number) => void;
  /**
   * Escreve a vida do NPC direto, sem passar pelas regras de dano. Só para
   * luta em que a barra não é vida (o relógio da fusão das irmãs).
   */
  onSetNpcHp?: (hp: number) => void;
  onPushPlayer?: (npcX: number) => void;
  /** Empurra o jogador para `toX` (sem tween) na direção informada. */
  onRamPushPlayer?: (direction: "left" | "right", toX: number) => void;
  /** true quando o jogador acabou de tocar para longe do NPC (janela de parry). */
  isPlayerParrying?: () => boolean;
  onGroundPaperHit?: () => void;
  onPaperExplode?: () => void;
  onArmorBuff?: (x: number, y: number) => void;
  /** Dano (e empurrão, quando aplicável) do laser do NPC. `npcX` é a
   *  posição do NPC gerador, para empurrar o jogador na direção oposta. */
  onLaserHit?: (npcX?: number) => void;
  onStuckPaperExplode?: () => void;
  onApplyDebuff?: (status: NewPlayerStatus) => void;
  /**
   * Fala do Sistema durante a batalha (toast). Existe para roteiros em que o
   * jogo "interrompe" o NPC — ex.: a expansão de domínio cancelada do Denis.
   */
  onSystemMessage?: (text: string) => void;
  /**
   * Dano de valor absoluto (não escala com os stats do NPC) que passa pelo
   * mesmo funil do laser (`npcFixedHit`): bloqueio e parry continuam valendo.
   * Existe para golpes cujo dano a issue fixa em número — os cálculos e o
   * "tá bom?" do Manim.
   */
  onFixedHit?: (amount: number) => void;
  /**
   * Mata o jogador na hora (dano = 100% da vida máxima), ignorando bloqueio e
   * parry. Reservado para golpes de derrota roteirizada (bombas do Manim).
   */
  onExecutePlayer?: () => void;
  /** true quando o NPC da batalha é um alfa (sprites de alfa, special etc). */
  isAlfa?: boolean;
  /** Há summons inimigos vivos em campo. */
  hasMinions?: boolean;
  /** Spawna um aliado surgindo da direita, fora da vista (entry correndo). */
  onSummonFromRight?: (npcType: string) => void;
  /** Inicia o arrasto do jogador (x e y) junto ao NPC após o pulo do alfa. */
  onDragPlayer?: (npcX: number, npcY: number) => void;
};

export type BehaviorResult = {
  x: number;
  y?: number;
  state?: NPCBattleState["state"];
  /** Quando presente, sobrepõe/limpa a flag `hidden` do NPC. */
  hidden?: boolean;
  /** Direção do sprite. Quando ausente, o `useNpcAI` calcula voltada ao jogador. */
  direction?: "left" | "right";
  trait?: NPCBattleState["trait"];
  scale?: number;
};
