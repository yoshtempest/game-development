import type { ParryTaps } from "@/gameRules/battle/parry";
import type { DamageKind } from "@/utils/types/battle/damageKind";
import type { NpcTrait } from "@/utils/types/npc/npc";
import type { SamuelWeapon } from "@/data/characters/samurion/grimoire";
import type { RaparigaCatId } from "@/data/characters/pets/petSkills";
import type { ProjectileHitDamageFn } from "@/utils/types/battle/projectileHit";
import type { BabidiShieldSide } from "@/utils/types/character/babidi";
import type { OnBeforeNpcHit } from "@/hooks/battle/npc/blocking/useBlocking";
import type { PvpOpponentStats } from "@/hooks/battle/coop/types";

export type BattleSystemProps = {
  playerX: number;
  playerY: number;
  npcX: number;
  npcY: number;
  npcTrait?: NpcTrait;
  isAlfa?: boolean;
  npcLevel: number;
  npcClass:
    "common" | "rare" | "epic" | "boss" | "legendary" | "supreme" | "omega";
  npcType: string;
  onPlayerDeath: () => void;
  onNpcDeath: () => void;
  /** Ver `useBattleLifecycle`: segura a morte do NPC com companheiro vivo. */
  holdNpcDeath?: boolean;
  playerState: PlayerState;
  difficulty: NpcDifficulty;
  timeRef: React.RefObject<TimeEffect[]>;
  npcStaggerRef: React.RefObject<number>;
  /** Token de 1 instância de dano por golpe (criado no useBattleRefs). */
  playerCooldown: React.RefObject<boolean>;
  /** Dano do golpe ativo para projéteis inimigos (criado no useBattleRefs). */
  playerHitDamageRef: React.RefObject<ProjectileHitDamageFn>;
  registerHitRef: React.RefObject<(damage: number) => void>;
  setPlayer: React.Dispatch<React.SetStateAction<Player>>;
  lastBlockPressRef: React.RefObject<number>;
  parryTapsRef?: React.RefObject<ParryTaps>;
  npcPhaseRef: React.RefObject<number>;
  onBeforeNpcHitRef?: React.RefObject<OnBeforeNpcHit>;
  onBlockRef?: React.RefObject<(side?: BabidiShieldSide) => void>;
  onDamageTakenRef?: React.RefObject<(amount: number) => void>;
  onDodgeRef?: React.RefObject<() => void>;
  onDamageDealtRef?: React.RefObject<
    (amount: number, kind?: DamageKind, isCrit?: boolean) => void
  >;
  onAttackRef?: React.RefObject<() => void>;
  onSpecialRef?: React.RefObject<() => void>;
  onKokusenRef?: React.RefObject<() => void>;
  onBlackFlashRef?: React.RefObject<() => void>;
  onCriticalPushRef?: React.RefObject<() => void>;
  srGuaxinimOraMultiplierRef?: React.RefObject<() => number>;
  /** Aplica o multiplicador da Forma Vastolord no dano do marshadow. */
  vastolordMultiplierRef?: React.RefObject<() => number>;
  /** Forma Vastolord ativa: multiplica a armadura do marshadow por 4. */
  vastolordActive?: boolean;
  /**
   * Vampirismo universal extra de uma forma temporária que não é a Vastolord
   * (a Forma Vampira da Laricell). Entra no mesmo memo de `vampirism`.
   */
  bonusUniversalVampirism?: number;
  /** Punho Divergente: true quando ativado, consome no próximo golpe básico. */
  divergentFistRef?: React.RefObject<boolean>;
  onDivergentFistConsumedRef?: React.RefObject<() => void>;
  petId?: string | null;
  /**
   * Executa a habilidade do pet. O argumento é o gato já sorteado da Rapariga;
   * os outros pets ignoram.
   */
  onPetSkillRef?: React.RefObject<(raparigaCatId?: RaparigaCatId) => void>;
  isMenuRef?: React.RefObject<boolean>;
  /** Pausa global (menu/intro/victory/passiva O Abençoado): pausa os ticks de dano. */
  isPausedRef?: React.RefObject<boolean>;
  savedPlayerHP?: number | null;
  npcStatMultiplier?: number;
  npcArmorBonus?: number;
  /**
   * PvP: HP máximo, armadura e tipagem do oponente substituem as do dummy que
   * ocupa o slot do NPC. `null` mantém o NPC da tabela.
   */
  npcOverride?: PvpOpponentStats | null;
  isPvp?: boolean;
  /** Luta amistosa: força os stats do jogador para o molde de NV.100. */
  pvpFriendly?: boolean;
  forcedPlayerLevel?: number;
  weapon?: YvelWeapon;
  /** Arma do grimório do Samuel: só a espada do Guts enche a fúria. */
  samuelWeapon?: SamuelWeapon;
  berserkerMultiplierRef?: React.RefObject<number>;
  /** Armadura multiplicada pela forma do personagem (Kaioken: metade). */
  formArmorMultiplier?: number;
  /** Passiva O Abençoado: quando retorna true, o golpe letal reduz a vida a 1. */
  surviveLethalHitRef?: React.RefObject<() => boolean>;
  /**
   * Verdadeiro enquanto a passiva que salvou o jogador está na coreografia.
   * Bloqueia qualquer dano posterior em `damagePlayerHp`, nos DoTs e no fogo
   * da arena: o jogador está em 1 de vida e morreria antes de a passiva
   * terminar (foi o que encerrava a luta no PvP).
   */
  lethalProtectionRef?: React.RefObject<boolean>;
  machineGamaShieldRef?: React.RefObject<number>;
  onMachineGamaHit?: (hp: number) => void;
  onMachineGamaBreak?: () => void;
};
