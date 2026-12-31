export const DRIKA_MAX_SOULS = 5;

/** Intervalo (ms) por alma extra enquanto o jogador segura o botão da habilidade. */
export const DRIKA_HOLD_STEP_MS = 450;

/**
 * Multiplicadores de efetividade por quantidade de almas consumidas (#925):
 * 1 alma = base (1.0), 2 = +20%, 3 = +40%, 4 = +75%, 5 = dobro (2.0).
 */
const SOUL_MULTIPLIERS: Record<number, number> = {
  1: 1,
  2: 1.2,
  3: 1.4,
  4: 1.75,
  5: 2,
};

export function getSoulDamageMultiplier(soulsSpent: number): number {
  const clamped = Math.max(1, Math.min(DRIKA_MAX_SOULS, Math.floor(soulsSpent)));
  return SOUL_MULTIPLIERS[clamped] ?? 1;
}

/**
 * Chance de Drika adquirir uma alma ao acertar um inimigo (#925):
 * - Normal: 20% (50% no crítico)
 * - ThrowScythe: 2% por instância de dano (20% no crítico)
 */
export function getSoulGainChance(params: {
  isCrit: boolean;
  isThrowScythe?: boolean;
}): number {
  if (params.isThrowScythe) {
    return params.isCrit ? 0.2 : 0.02;
  }
  return params.isCrit ? 0.5 : 0.2;
}

/**
 * Calcula quantas almas serão consumidas ao segurar uma habilidade por `holdMs`.
 * Começa em 1 alma e soma +1 a cada `DRIKA_HOLD_STEP_MS`, limitado às almas disponíveis.
 */
export function getHoldSoulsToConsume(
  holdMs: number,
  availableSouls: number,
): number {
  if (availableSouls <= 0) return 0;
  const extra = Math.floor(Math.max(0, holdMs) / DRIKA_HOLD_STEP_MS);
  return Math.max(1, Math.min(DRIKA_MAX_SOULS, availableSouls, 1 + extra));
}

/** Habilidade fortificada por maior consumo de almas dispara backgroundOfReforcedEnergy.webp (#926). */
export function isSoulReinforced(soulsSpent: number): boolean {
  return soulsSpent > 1;
}
