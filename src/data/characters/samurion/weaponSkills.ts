import type { SamuelWeapon } from "@/data/characters/samurion/grimoire";

/**
 * Habilidades do Samuel com o machado do Escanor e com o martelo da Diane.
 * Distâncias em px da arena; `damage` é vezes o ataque básico.
 */
export type SamuelWeaponSkillId =
  "escanorDeepCut" | "gladiusDagger" | "avalanche";

type SamuelWeaponSkill = {
  weapon: SamuelWeapon;
  cost: number;
  cooldownMs: number;
  damage: number;
  /** Pose que carrega o golpe e pose em que ele sai. */
  poses: readonly [PlayerSamuelWeaponState, PlayerSamuelWeaponState];
};

export const SAMUEL_WEAPON_SKILLS: Record<
  SamuelWeaponSkillId,
  SamuelWeaponSkill
> = {
  escanorDeepCut: {
    weapon: "escanorAxe",
    cost: 25,
    cooldownMs: 7000,
    damage: 2.2,
    poses: ["escanorPreCut", "escanorCut"],
  },
  gladiusDagger: {
    weapon: "dianeHammer",
    cost: 20,
    cooldownMs: 8000,
    damage: 1.4,
    poses: ["dianePreSlam", "dianeSlam"],
  },
  avalanche: {
    weapon: "dianeHammer",
    cost: 35,
    cooldownMs: 14000,
    damage: 1.8,
    poses: ["dianePreThrow", "dianeThrow"],
  },
};

export const SAMUEL_WEAPON_SKILL_IDS: readonly SamuelWeaponSkillId[] = [
  "escanorDeepCut",
  "gladiusDagger",
  "avalanche",
];

export const SAMUEL_WEAPON_POSE_MS: Record<PlayerSamuelWeaponState, number> = {
  escanorPreCut: 360,
  escanorCut: 300,
  dianePreSlam: 300,
  dianeSlam: 300,
  // Mais longa: é o tempo de a pedra brotar e ser erguida.
  dianePreThrow: 600,
  dianeThrow: 360,
};

export const SamuelWeaponSkillConstants = {
  TICK_MS: 20,
  /** Centro e raio do corte: do corpo até a lâmina do machado. */
  CUT_CENTER_PX: 90,
  CUT_RADIUS_PX: 110,
  LANCE_SPEED_PX: 15,
  LANCE_HIT_PX: 26,
  /** Altura da lança, acima dos pés: o peito do inimigo. */
  LANCE_HEIGHT_PX: 60,
  /** Tempo cravada no peito; o sangramento e a lentidão duram o mesmo. */
  LANCE_STUCK_MS: 4000,
  /** Só some, sem acertar, se o alvo morrer no caminho. */
  LANCE_MAX_FLIGHT_MS: 2500,
  SLOW_SPEED: 0.45,
  SLOW_COOLDOWN: 1.6,
  SLOW_TIME_ID: "samurion:gladius",
  /** Avanço da avalanche por tick, para os dois lados da arena. */
  AVALANCHE_SPEED_PX: 13,
  AVALANCHE_ROCK_GAP_PX: 46,
  AVALANCHE_ROCK_MS: 700,
  /** Raio do golpe em cada inimigo alcançado: cobre só quem está ali. */
  AVALANCHE_HIT_RADIUS_PX: 12,
  LIFT_MS: 900,
  LIFT_HEIGHT_PX: 150,
} as const;

/**
 * Passiva do machado do Escanor: 25 pontos percentuais a menos na duração dos
 * efeitos negativos, por cima da tenacidade do personagem.
 */
export const ESCANOR_TENACITY_BONUS = 0.25;
/** Nem somando tudo o Samuel fica imune: status sempre dura algo. */
const MAX_TENACITY_REDUCTION = 0.9;

export function withWeaponTenacity(
  reduction: number,
  weapon: SamuelWeapon | null | undefined,
): number {
  if (weapon !== "escanorAxe") return reduction;
  return Math.min(MAX_TENACITY_REDUCTION, reduction + ESCANOR_TENACITY_BONUS);
}
