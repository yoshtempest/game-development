/** Bolha explosiva do SrGuaxinim (#521). Distâncias em px da arena. */
export const AirBubbleConstants = {
  COOLDOWN_MS: 14_000,
  TICK_MS: 20,
  /** Lenta de propósito: dá tempo de escolher onde estourar. */
  SPEED_PX: 5,
  /** Altura do voo, na linha do peito do inimigo. */
  FLIGHT_HEIGHT_PX: 70,
  SPAWN_OFFSET_PX: 55,
  /** Distância do inimigo em que ela estoura sozinha. */
  HIT_PX: 40,
  /** Sem encostar em ninguém, estoura no fim da vida. */
  LIFETIME_MS: 5_000,
  EXPLOSION_RADIUS_PX: 170,
  EXPLOSION_MS: 400,
  DAMAGE_MULTIPLIER: 2.2,
} as const;
