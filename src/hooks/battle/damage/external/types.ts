import type { ParryGrade, ParryTaps } from "@/gameRules/battle/parry";
import type { DamageArmor } from "@/utils/types/battle/damageKind";
import type { SpawnDamageFn } from "@/utils/types/battle/spawnDamageFn";
import type { BabidiShieldSide } from "@/utils/types/character/babidi";

export type Props = {
  playerX: number;
  playerY: number;
  player: Player;
  totalArmor: DamageArmor;
  blockGauge: number;
  playerShield: number;
  playerHP: number;
  playerMaxHp: number;
  setPlayerHP: React.Dispatch<React.SetStateAction<number>>;
  setPlayerShield: React.Dispatch<React.SetStateAction<number>>;
  setBlockGauge: React.Dispatch<React.SetStateAction<number>>;
  setPlayer: React.Dispatch<React.SetStateAction<Player>>;
  spawnDamageRef: React.RefObject<SpawnDamageFn>;
  onBlockRef?: React.RefObject<(side?: BabidiShieldSide) => void>;
  oneHitShieldRef?: React.RefObject<boolean>;
  /** Armadura de Berserker (#385): true quando segurou o dano para depois. */
  absorbDamageRef?: React.RefObject<(damage: number) => boolean>;
  lastBlockPressRef: React.RefObject<number>;
  parryTapsRef?: React.RefObject<ParryTaps>;
  onParry?: (grade: ParryGrade, attackerX?: number) => void;
  onDamageTaken?: () => void;
  /** Passiva O Abençoado: se retornar true, o golpe letal reduz a vida a 1. */
  surviveLethalHitRef?: React.RefObject<() => boolean>;
  /**
   * Passiva que acabou de salvar o jogador está na coreografia. Enquanto true,
   * nenhum golpe desconta HP: os pacotes seguintes do mesmo combo PvP chegariam
   * com a vida em 1 e encerrariam a luta antes de a passiva terminar.
   */
  lethalProtectionRef?: React.RefObject<boolean>;
  /** Escudo Machine Gama: HP extra (ref). */
  machineGamaShieldRef?: React.RefObject<number>;
  /** Vida que sobrou ao Machine Gama depois de cada golpe. */
  onMachineGamaHit?: (hp: number) => void;
  /** Callback quando o escudo quebra. */
  onMachineGamaBreak?: () => void;
};
