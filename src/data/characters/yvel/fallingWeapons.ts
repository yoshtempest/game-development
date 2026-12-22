/**
 * Chuva de armas do Unlimited Blade Works (issue #660). Distâncias em px da
 * arena. Decisão para revisar: a issue não traz números.
 */
export const YvelFallingWeaponsConstants = {
  TICK_MS: 30,
  SPAWN_EVERY_MS: 900,
  FALL_PX: 7,
  /** Acima do topo visível: a arma entra em cena caindo. */
  START_Y: -80,
  /** Distância horizontal até o Yvel em que dá para agarrar a arma. */
  REACH_PX: 110,
  /** Altura acima dos pés do Yvel que o braço alcança. */
  REACH_HEIGHT_PX: 260,
  /** Quanto a arma fica cravada no chão antes de sumir. */
  GROUND_MS: 1500,
  /** Altura do centro da arma cravada, acima do chão. */
  GROUND_OFFSET_PX: 30,
} as const;
