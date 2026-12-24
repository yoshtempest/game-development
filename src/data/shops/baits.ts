import type { BaitId } from "@/data/professions/baits";

/**
 * Preço das iscas do Jax, em kwanzas (issue #138). Sobe com a qualidade: a
 * abissal custa mais que a recompensa de uma lenda, para não virar rotina.
 */
export const BAIT_PRICES = {
  bait_bread: 8,
  bait_worm: 12,
  bait_shrimp: 30,
  bait_glowing: 70,
  bait_abyssal: 160,
} as const satisfies Record<BaitId, number>;
