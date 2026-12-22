export type CombatServiceConfig = {
  superEffectiveMultiplier?: number;
  notVeryEffectiveMultiplier?: number;
  /** Constante de saturação da fórmula de sorte. */
  luckK?: number;
  /**
   * Normaliza o multiplicador elemental pelo número de pares avaliados.
   *
   * `true` (padrão) usa média geométrica: uma criatura com duas colunas fortes
   * bate `1.5^0.5 ≈ 1.22` em vez de `2.25`, e uma com duas fracas cai para
   * `0.71` em vez de `0.25`. `false` volta ao produto cru, que é o comportamento
   * histórico do jogo (multi-tipagem vira explosão numérica).
   */
  normalizeTypingMultiplier?: boolean;
};

export type ResolvedCombatConfig = {
  superEffectiveMultiplier: number;
  notVeryEffectiveMultiplier: number;
  luckK: number;
  normalizeTypingMultiplier: boolean;
};

/** Aplica os defaults históricos do combate sobre a config parcial. */
export function resolveCombatConfig(
  config: CombatServiceConfig = {},
): ResolvedCombatConfig {
  return {
    superEffectiveMultiplier: config.superEffectiveMultiplier ?? 1.5,
    notVeryEffectiveMultiplier: config.notVeryEffectiveMultiplier ?? 0.5,
    luckK: config.luckK ?? 199,
    normalizeTypingMultiplier: config.normalizeTypingMultiplier ?? true,
  };
}
