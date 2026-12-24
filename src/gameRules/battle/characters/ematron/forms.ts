import {
  KaiokenConstants,
  SsjConstants,
} from "@/data/characters/ematron/forms";

/** Formas ligadas. Elas acumulam: Kaioken dentro do Super Saiyajin é 2,5x. */
export type EmatronForms = { ssj: boolean; kaioken: boolean };

export const NO_EMATRON_FORMS: EmatronForms = { ssj: false, kaioken: false };

export function getFormDamage({ ssj, kaioken }: EmatronForms): number {
  return (
    (ssj ? SsjConstants.DAMAGE : 1) * (kaioken ? KaiokenConstants.DAMAGE : 1)
  );
}

export function getFormArmor({ kaioken }: EmatronForms): number {
  return kaioken ? KaiokenConstants.ARMOR : 1;
}

export function getFormSpeed({ ssj }: EmatronForms): number {
  return ssj ? SsjConstants.SPEED : 1;
}

/**
 * Ki cobrado de verdade. A Genki Dama drena de 1 em 1: a metade que sobra vai
 * para a próxima cobrança em vez de sumir no arredondamento.
 */
export function getFormKiCost(
  amount: number,
  { ssj }: EmatronForms,
  carry: number,
): { cost: number; carry: number } {
  if (!ssj) return { cost: amount, carry };
  const due = amount * SsjConstants.KI_COST + carry;
  const cost = Math.floor(due);
  return { cost, carry: due - cost };
}
