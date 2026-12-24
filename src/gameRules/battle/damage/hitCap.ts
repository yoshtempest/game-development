/**
 * Teto de um golpe só contra o jogador. Morrer em dois golpes sem aviso não é
 * dificuldade, é surpresa: o teto garante ao menos três erros por vida, em
 * qualquer nível ou dificuldade. Execuções roteirizadas e PvP ficam de fora.
 */
export const MAX_HIT_HP_RATIO = 0.35;

export function capHitDamage(damage: number, playerMaxHp: number): number {
  return Math.min(damage, Math.max(1, Math.round(playerMaxHp * MAX_HIT_HP_RATIO)));
}
