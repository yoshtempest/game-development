import type { ActiveAbility } from "@/utils/types/player/abilities";
import { BabidiBombDropConstants } from "@/data/characters/babidi";
import { BLINK_ENERGY_COST, CURSED_ENERGY_HEAL_RATIO, PURPLE_SPHERE_ENERGY_PERCENT, RED_SPHERE_ENERGY_PERCENT } from "@/gameRules/battle/cursedEnergy";

import { createActiveAbility } from "../base";


/** Blink do Natsuki: teleporte curto, some enquanto O Abençoado está ativo. */
export function blinkAbility(): ActiveAbility {
  return createActiveAbility({
    id: "blink",
    name: "Blink",
    description: "Teleporte curto à frente.",
    cost: BLINK_ENERGY_COST,
    requires:
      "substitui a conversão de energia enquanto O Abençoado estiver ativo",
  });
}


/** Conversão de Energia do Natsuki: energia amaldiçoada vira vida. */
export function cursedEnergyConversionAbility(): ActiveAbility {
  return createActiveAbility({
    id: "cursedEnergyConversion",
    name: "Conversão de Energia",
    description: `Converte energia amaldiçoada em vida (${CURSED_ENERGY_HEAL_RATIO} de energia por 1 de HP).`,
    requires: "some enquanto O Abençoado estiver ativo",
  });
}


/** Esfera Azul: controlável, puxa inimigos e drena energia em campo. */
export function blueSphereAbility(): ActiveAbility {
  return createActiveAbility({
    id: "blueSphere",
    name: "Esfera Azul",
    description:
      "Invoca a esfera azul controlável: ela atrai os inimigos e causa dano mágico contínuo, consumindo energia amaldiçoada enquanto está em campo. Aperte de novo para parar a esfera e, mais uma vez, para dissipá-la.",
    damageType: "magical",
  });
}


/** Esfera Vermelha: arremesso que empurra os inimigos. */
export function redSphereAbility(): ActiveAbility {
  return createActiveAbility({
    id: "redSphere",
    name: "Esfera Vermelha",
    description: `Invoca e arremessa a esfera vermelha nos inimigos, causando dano mágico e empurrando-os. Custa ${RED_SPHERE_ENERGY_PERCENT}% da energia amaldiçoada máxima.`,
    damageType: "magical",
  });
}


/**
 * Esfera Roxa: fusão das esferas azul/vermelha (arraste um botão sobre o outro).
 * Não tem botão próprio, mas existe no registro para o funil de dano e o menu de
 * Status lerem a mesma `damageType`.
 */
export function purpleSphereAbility(): ActiveAbility {
  return createActiveAbility({
    id: "purpleSphere",
    name: "Esfera Roxa",
    description: `Fusão das esferas azul e vermelha: atravessa todos os inimigos no caminho (2x o dano da esfera vermelha), destrói projéteis e é indestrutível. Custa ${PURPLE_SPHERE_ENERGY_PERCENT}% da energia amaldiçoada máxima.`,
    damageType: "magical",
  });
}


/**
 * Energia Dimensional do Babidi: um portal aéreo abre acima do inimigo
 * principal e uma bomba cai de lá, explodindo no alvo. A mecânica antiga de
 * dois portais + teletransporte está arquivada em `src/legacy/babidiPortals`.
 */
export function dimensionalPortalAbility(): ActiveAbility {
  return createActiveAbility({
    id: "dimensionalPortal",
    name: "Energia Dimensional",
    description: `Abre um portal aéreo sobre o inimigo principal e derruba uma bomba que explode no alvo, causando ${BabidiBombDropConstants.DAMAGE_MULTIPLIER}x o dano básico. Custa ${BabidiBombDropConstants.COST_RATIO * 100}% da energia máxima e tem ${BabidiBombDropConstants.COOLDOWN_MS / 1000}s de recarga.`,
    cooldownMs: BabidiBombDropConstants.COOLDOWN_MS,
    damageType: "magical",
  });
}
