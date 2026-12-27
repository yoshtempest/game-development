/** Stray Cat: bolhas que saem da barriga da Killer Queen. Px da arena. */
export const StrayCatConstants = {
  COOLDOWN_MS: 16_000,
  /** Custo em Energia espiritual. */
  ENERGY_COST: 25,
  TICK_MS: 20,
  BUBBLES: 3,
  FIRST_BUBBLE_MS: 120,
  BUBBLE_INTERVAL_MS: 260,
  /**
   * Barriga da Killer Queen nos sprites dele, a partir do pé do jogador: ela
   * vem à frente parado e andando, e atrás correndo e no ar.
   */
  BELLY_HEIGHT_PX: 80,
  BELLY_FRONT_PX: 31,
  BELLY_BEHIND_PX: -20,
  SPEED_PX: 7,
  HIT_PX: 40,
  /** Sem encostar em ninguém, estoura no fim da vida. */
  LIFETIME_MS: 5_000,
  /** Altura do voo, na linha do peito do inimigo. */
  FLIGHT_HEIGHT_PX: 70,
  /** Contido de propósito: são três estouros. */
  EXPLOSION_RADIUS_PX: 120,
  EXPLOSION_MS: 400,
  /** Por bolha. */
  DAMAGE_MULTIPLIER: 1,
} as const;
