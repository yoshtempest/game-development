import { FIVE_THOUSAND_MS, ONE_THOUSAND_MS } from "@/data/ms";

/**
 * Fúria e Armadura de Berserker do Samuel com a espada do Guts (issue #385).
 */

export const BERSERKER_FURY_MAX = 100;

/** Fúria por golpe acertado e por golpe recebido (apanhar enfurece mais). */
export const BERSERKER_FURY_PER_HIT_DEALT = 4;
export const BERSERKER_FURY_PER_HIT_TAKEN = 8;

/**
 * Bônus de dano e armadura com a barra quase cheia. Cresce em linha reta com a
 * fúria: a barra já vale alguma coisa antes de a armadura fechar.
 */
export const BERSERKER_FURY_MAX_BONUS = 0.5;

/** Ataque, defesa e velocidade enquanto a armadura está fechada. */
export const BERSERKER_ARMOR_MULTIPLIER = 3;

export const BERSERKER_ARMOR_DURATION_MS = FIVE_THOUSAND_MS * 3;
export const BERSERKER_TICK_MS = 100;

/** Tempo em tela do close da transformação. Não congela a batalha. */
export const BERSERKER_CUT_IN_MS = ONE_THOUSAND_MS;

/** Multiplicador de dano e armadura para uma fúria ainda carregando. */
export function getFuryMultiplier(fury: number): number {
  const ratio = Math.min(1, Math.max(0, fury / BERSERKER_FURY_MAX));
  return 1 + ratio * BERSERKER_FURY_MAX_BONUS;
}
