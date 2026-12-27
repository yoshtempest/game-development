/** Carrinho-bomba do SrGuaxinim (#722). Distâncias em px da arena. */
export const BombKartConstants = {
  COOLDOWN_MS: 12_000,
  /** Custo em Energia espiritual. */
  ENERGY_COST: 20,
  TICK_MS: 20,
  SPEED_PX: 12,
  /** Distância à frente do SrGuaxinim em que o carrinho aparece. */
  SPAWN_OFFSET_PX: 60,
  /** Distância horizontal que conta como batida. */
  HIT_PX: 45,
  /** Acima disto o inimigo está no ar e o carrinho passa por baixo. */
  HIT_HEIGHT_PX: 120,
  EXPLOSION_RADIUS_PX: 160,
  EXPLOSION_MS: 400,
  DAMAGE_MULTIPLIER: 2,
} as const;
