import { FIVE_HUNDRED_MS, ONE_THOUSAND_MS } from "@/data/ms";

/**
 * Expansão de Domínio do Samuel com o machado do Escanor. Tempos em ms, cada
 * um contado a partir do fim do anterior.
 */
export const EscanorDomainConstants = {
  TICK_MS: 30,
  /** Pose de invocação: o mesmo tempo que o fundo leva para se formar. */
  OPENING_MS: ONE_THOUSAND_MS,
  /** O sol nasce acima dele. */
  SUN_GROW_MS: 600,
  SUN_HOLD_MS: 300,
  /** Pose de sentença antes de o sol sair do lugar. */
  SENTENCE_MS: 300,
  SUN_FLIGHT_MS: 900,
  /** Mesma duração de `.flash` no CSS do sol. */
  FLASH_MS: FIVE_HUNDRED_MS,
  /** Cinzas em cena antes de a batalha seguir (inclui o clarão). */
  ASHES_MS: 1600,
  /** Altura do sol, em alturas do jogador. */
  SUN_PLAYER_RATIO: 5,
  TIME_ID: "escanorDomain",
} as const;
