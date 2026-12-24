/**
 * Custo de perder. Sem ele a derrota não pesava nada, enquanto vencer já
 * custava fome. O teto existe para uma sequência de tentativas num chefe não
 * esvaziar a carteira de quem está justamente aprendendo a luta.
 */
export const DEFEAT_HUNGER_COST = 5;

const COIN_LOSS_RATIO = 0.05;
const COIN_LOSS_MAX = 200;

export function getDefeatCoinLoss(coins: number): number {
  return Math.min(COIN_LOSS_MAX, Math.max(0, Math.floor(coins * COIN_LOSS_RATIO)));
}
