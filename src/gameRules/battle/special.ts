/**
 * Carga da Expansão de Domínio.
 *
 * O deliciômetro virou a barra desta habilidade: o special saiu do recurso e
 * ganhou cooldown próprio, e a barra agora só cresce (ataque básico +1, uso de
 * habilidade +5 e 1% da barra por 1% de HP perdido) até as 40 cargas, que a
 * Expansão consome por inteiro. O valor é fixo para todo mundo — o antigo
 * getMaxSpecial variava por classe (fracote 7, default 9) e personagem
 * (srGuaxinim 1.5x).
 */
export const DOMAIN_EXPANSION_MAX_CHARGES = 40;

/**
 * Carga que o uso de uma habilidade ativa rende à barra (ver
 * `gainAbilityCharge`). O ataque básico continua em +1 (`gainSpecial`).
 */
export const ABILITY_CHARGE_GAIN = 5;

export function getMaxSpecial() {
  return DOMAIN_EXPANSION_MAX_CHARGES;
}

/**
 * +1 de carga — ataque básico (e golpes especiais de summon/dash/parry).
 *
 * Também é o ganho de habilidade utilitária: a que não tem como causar dano e
 * pode ser usada de forma contínua (blink do natsuki no modo O Abençoado,
 * teleporte da Instância do ematron). Com os +5 de `gainAbilityCharge` elas
 * viravam um jeito de encher a Expansão de Domínio sem lutar.
 */
export function gainSpecial(current: number, max: number) {
  return Math.min(current + 1, max);
}

/**
 * +5 de carga — uso de uma habilidade ativa (botão na tela). Habilidade
 * utilitária (sem dano, uso contínuo) rende só +1 via `gainSpecial`.
 */
export function gainAbilityCharge(current: number, max: number, times = 1) {
  return Math.min(current + ABILITY_CHARGE_GAIN * times, max);
}

/**
 * 1% do HP máximo perdido rende 1% da barra. A parcela é fracionária — com 40
 * cargas, 1% de vida vale 0,4 carga — e se soma ao que o jogador já ganhou
 * causando dano. Curar devolve HP, não carga: a barra continua só crescendo.
 *
 * O chamador informa o HP perdido desde o último estado observado, não o HP
 * faltante, para que a mesma regra valha tanto para um golpe quanto para vários
 * ticks acumulados entre renders.
 */
export function gainDeliciaFromHpLoss(
  current: number,
  max: number,
  lostHp: number,
  maxHp: number,
) {
  if (maxHp <= 0 || lostHp <= 0) return current;
  return Math.min(current + (lostHp / maxHp) * max, max);
}
