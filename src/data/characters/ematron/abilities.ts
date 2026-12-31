import type { ActiveAbility } from "@/utils/types/player/abilities";
import {
  createActiveAbility,
  hakaiAbility,
} from "@/data/characters/abilityFactories";
import {
  EMATRON_CLONE_MAX_COST,
  EMATRON_KAMEHAMEHA_CHARGING_MS,
  GENKI_DAMA_INITIAL_COST,
  GENKI_DAMA_MAX_DAMAGE_MULTIPLIER,
} from ".";
import { KaiokenConstants, SsjConstants } from "./forms";

export const EMATRON_ACTIVE_ABILITIES: ActiveAbility[] = [
  createActiveAbility({
    id: "clone",
    name: "Instância",
    description: `Segure para criar a cópia fantasma e mova pela arena; solte para teleportar até ela. O custo é proporcional à distância percorrida, até ${EMATRON_CLONE_MAX_COST} de Ki.`,
  }),
  createActiveAbility({
    id: "genkiDama",
    name: "Genki Dama",
    description: `Segure para flutuar e reunir energia na esfera (cresce a cada segundo); solte para arremessar. Custa ${GENKI_DAMA_INITIAL_COST} de Ki na largada mais dreno contínuo. Dano máximo: ${GENKI_DAMA_MAX_DAMAGE_MULTIPLIER}x o ataque básico.`,
    damageType: "magical",
  }),
  createActiveAbility({
    id: "kamehameha",
    name: "Kamehameha",
    description: `Carregue por ${EMATRON_KAMEHAMEHA_CHARGING_MS / 1000}s no sprite de carga e o feixe dispara: o efeito causa dano mágico contínuo e empurra o inimigo por 2s. O personagem fica travado durante a carga e o disparo.`,
    damageType: "magical",
  }),
  createActiveAbility({
    id: "ssj",
    name: "Super Saiyajin",
    description:
      "Evolui 1 forma por ativação consumindo 100% do Ki (Nv 15: SSJ1, Nv 30: SSJ2, Nv 50: SSJ3, Nv 70: SSJ4, Nv 100: Instinto Superior). Cada forma multiplica os status em 1,5x e reduz o custo de Ki pela metade.",
    cooldownMs: SsjConstants.COOLDOWN_MS,
  }),
  createActiveAbility({
    id: "kaioken",
    name: "Kaioken",
    description: `Liga e desliga à vontade: o dano é multiplicado por ${KaiokenConstants.DAMAGE} e a defesa cai pela metade. Soma com o Super Saiyajin.`,
  }),
  hakaiAbility("ematron"),
];
