import {
  KaiokenConstants,
  SSJ_STAGES,
  SsjConstants,
  type SsjStage,
} from "@/data/characters/ematron/forms";

/** Formas ligadas. Elas acumulam: cada forma SSJ aplica 1,5x e Kaioken dobra o dano / corta defesa pela metade. */
export type EmatronForms = {
  ssj: boolean;
  ssjStage: SsjStage;
  kaioken: boolean;
};

export const NO_EMATRON_FORMS: EmatronForms = {
  ssj: false,
  ssjStage: 0,
  kaioken: false,
};

/** Maior estágio SSJ desbloqueado para o nível atual do Ematron (#936). */
export function getMaxSsjStage(level: number): SsjStage {
  let max: SsjStage = 0;
  for (const entry of SSJ_STAGES) {
    if (level >= entry.minLevel) {
      max = entry.stage;
    }
  }
  return max;
}

/** Próximo estágio SSJ alcançável (+1 por vez), ou `null` se já estiver no teto do nível. */
export function getNextSsjStage(
  currentStage: SsjStage,
  level: number,
): SsjStage | null {
  const maxStage = getMaxSsjStage(level);
  if (currentStage >= maxStage) return null;
  return (currentStage + 1) as SsjStage;
}

/** Rótulo curto da forma SSJ atual (ex.: `"SSJ1"` .. `"UI"`). */
export function getSsjStageLabel(stage: SsjStage): string | null {
  if (stage === 0) return null;
  return SSJ_STAGES.find((entry) => entry.stage === stage)?.label ?? null;
}

/** Multiplicador acumulado das formas SSJ (1,5^estágio). */
export function getSsjStatMultiplier(forms: Pick<EmatronForms, "ssj" | "ssjStage">): number {
  const stage = forms.ssjStage > 0 ? forms.ssjStage : forms.ssj ? 1 : 0;
  return Math.pow(SsjConstants.STAT_MULTIPLIER, stage);
}

export function getFormDamage(forms: EmatronForms): number {
  return (
    getSsjStatMultiplier(forms) * (forms.kaioken ? KaiokenConstants.DAMAGE : 1)
  );
}

export function getFormArmor(forms: EmatronForms): number {
  return (
    getSsjStatMultiplier(forms) * (forms.kaioken ? KaiokenConstants.ARMOR : 1)
  );
}

export function getFormSpeed(forms: EmatronForms): number {
  return Math.min(SsjConstants.MAX_SPEED, getSsjStatMultiplier(forms));
}

/**
 * Ki cobrado de verdade. A Genki Dama drena de 1 em 1: a metade que sobra vai
 * para a próxima cobrança em vez de sumir no arredondamento.
 */
export function getFormKiCost(
  amount: number,
  { ssj, ssjStage }: EmatronForms,
  carry: number,
): { cost: number; carry: number } {
  if (!ssj && ssjStage === 0) return { cost: amount, carry };
  const due = amount * SsjConstants.KI_COST + carry;
  const cost = Math.floor(due);
  return { cost, carry: due - cost };
}
