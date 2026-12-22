import { BERSERKER_ARMOR_DURATION_MS } from "@/data/characters/samurion/berserker";
import {
  GRAN_REY_CERO_COOLDOWN_MS,
  GRAN_REY_CERO_DAMAGE_RATIO,
  GRAN_REY_CERO_REIRYOKU_COST,
} from "@/data/characters/marshadow/granReyCero";
import { ONE_THOUSAND_MS } from "@/data/ms";

/**
 * Habilidades do Samuel com a espada do Guts na mão. Distâncias em px da
 * arena; `damage` é vezes o ataque básico.
 */
export type GutsSkillId = "airSlash" | "gutsDash" | "gutsThrust";

export const GUTS_SKILL_IDS: readonly GutsSkillId[] = [
  "airSlash",
  "gutsDash",
  "gutsThrust",
];

/** Custo (stamina), recarga e dano de cada habilidade. */
export const GUTS_SKILLS: Record<
  GutsSkillId,
  { cost: number; cooldownMs: number; damage: number }
> = {
  // O corte é o do Gran Rey Cero, então os números vêm de lá: rebalancear um
  // rebalanceia o outro. O dano é por instância.
  airSlash: {
    cost: GRAN_REY_CERO_REIRYOKU_COST,
    cooldownMs: GRAN_REY_CERO_COOLDOWN_MS,
    damage: GRAN_REY_CERO_DAMAGE_RATIO,
  },
  gutsDash: { cost: 20, cooldownMs: 6000, damage: 1.2 },
  gutsThrust: { cost: 15, cooldownMs: 4000, damage: 1.5 },
};

/** Duração de cada pose, em ms. */
export const GUTS_POSE_MS: Record<PlayerGutsState, number> = {
  gutsSlashOne: 210,
  gutsSlashTwo: 240,
  gutsPreDash: 210,
  // Mesma duração de `.gutsVanish` no CSS do sprite.
  gutsVanish: 300,
  gutsDash: 300,
  gutsPreThrust: 210,
  gutsThrust: 300,
  gutsOpeningDomain: ONE_THOUSAND_MS,
};

export const GutsConstants = {
  TICK_MS: 30,
  /** Avanço por tick enquanto o sprite escurece, antes de sumir. */
  DASH_LUNGE_PX: 6,
  /** Distância atrás do inimigo em que ele reaparece. */
  DASH_BEHIND_PX: 60,
  DASH_CRIT_MULTIPLIER: 1.5,
  /** O dash acerta só o alvo: o raio cobre apenas quem está no mesmo ponto. */
  DASH_HIT_RADIUS_PX: 10,
  /** Centro e raio da estocada: do corpo até a ponta da espada. */
  THRUST_CENTER_PX: 80,
  THRUST_RADIUS_PX: 90,
  SLASH_WIDTH_PX: 200,
  /** Altura do corte, acima dos pés. */
  SLASH_HEIGHT_PX: 55,
  /** O domínio cobre a abertura e a Armadura de Berserker inteira. */
  DOMAIN_MS: GUTS_POSE_MS.gutsOpeningDomain + BERSERKER_ARMOR_DURATION_MS,
  /**
   * Validade de cada renovação de sangramento e confusão. Curta de propósito:
   * os efeitos param junto com o domínio, e quem é invocado no meio também pega.
   */
  STATUS_GRACE_MS: 300,
} as const;
