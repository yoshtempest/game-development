/** Super Saiyajin do Ematron (#247): potencializa tudo por tempo limitado. */
export const SsjConstants = {
  DURATION_MS: 20_000,
  COOLDOWN_MS: 60_000,
  /** Trava curta para a transformação ser vista. */
  RELEASE_LOCK_MS: 600,
  KI_COST: 0.5,
  SPEED: 1.5,
  DAMAGE: 1.25,
} as const;

/** Kaioken do Ematron (#247): liga e desliga à vontade, trocando defesa por dano. */
export const KaiokenConstants = {
  DAMAGE: 2,
  ARMOR: 0.5,
  /** Só evita o toque duplo desligar no mesmo gesto. */
  TOGGLE_COOLDOWN_MS: 500,
} as const;
