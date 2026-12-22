import { TWO_THOUSAND_MS } from "@/data/ms";

/** Tempo segurando até a carga ficar completa (aura cheia, forja do yvel). */
export const CHARGE_TIME = TWO_THOUSAND_MS;

/**
 * Energia devolvida enquanto o jogador carrega (#737). Mesmo ritmo da carga de
 * Ki do Ematron: +1 a cada 100ms.
 */
export const CHARGE_ENERGY_TICK_MS = 100;
export const CHARGE_ENERGY_PER_TICK = 1;

export type ChargeParticle = {
  id: number;
  size: number;
  opacity: number;
  life: number;
  maxLife: number;
  offsetX: number;
  offsetY: number;
};
