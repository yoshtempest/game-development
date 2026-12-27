import { ONE_THOUSAND_MS, TWO_THOUSAND_MS } from "@/data/ms";

/** Expansão de Domínio do SrGuaxinim. Distâncias em px da arena. */
export const KartDomainConstants = {
  TICK_MS: 30,
  /** Custo em Energia espiritual. */
  ENERGY_COST: 50,
  /** Fundo piscando com o `expansion.webp`. Mesma duração de `.flash` no CSS. */
  BLINK_MS: ONE_THOUSAND_MS,
  /** Quando o `expansion.webp` sai de cena e o fundo fica em tons de cinza. */
  FLASH_MS: TWO_THOUSAND_MS,
  /** Duração total, com a abertura. */
  DOMAIN_MS: 12_000,
  SPAWN_EVERY_MS: 300,
  /** Avanço por tick: a mesma velocidade do Carrinho-Bomba. */
  SPEED_PX: 18,
  /** Distância do inimigo em que o carrinho para e começa a piscar. */
  STOP_PX: 45,
  /** Espaço mínimo entre dois carrinhos parados. */
  GAP_PX: 50,
  FUSE_MS: 500,
  EXPLOSION_MS: 400,
  EXPLOSION_RADIUS_PX: 110,
  /** Vezes o ataque básico, por carrinho. */
  DAMAGE_MULTIPLIER: 0.5,
} as const;
