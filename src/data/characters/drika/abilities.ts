import type { ActiveAbility } from "@/utils/types/player/abilities";
import {
  createActiveAbility,
  domainBurstAbility,
  sigiloAbility,
} from "@/data/characters/abilityFactories";

export const DRIKA_ACTIVE_ABILITIES: ActiveAbility[] = [
  domainBurstAbility("drika"),
  sigiloAbility(),
  createActiveAbility({
    id: "throwScythe",
    name: "Arremessar Foice",
    description:
      "Com a Foice: arremessa a spinScythe em ida e volta (2,5s) causando dano em área a cada giro. Consome 1 a 5 Almas (segure para fortificar até 2x).",
    damageType: "physical",
  }),
  createActiveAbility({
    id: "bloodBurst",
    name: "Explosão de Sangue",
    description:
      "Golpes com a Faca deixam poças de sangue no chão; detona todas as poças com qualquer arma causando dano mágico em área. Consome 1 a 5 Almas.",
    damageType: "magical",
  }),
  createActiveAbility({
    id: "divineBullet",
    name: "Bala Divina",
    description:
      "Com a Pistola: dispara uma bala de energia divina que atravessa os inimigos e cura Drika com base no dano causado. Consome 1 a 5 Almas.",
    damageType: "magical",
  }),
  createActiveAbility({
    id: "swordsPrison",
    name: "Prisão de Espadas",
    description:
      "Com a Pistola: dispara uma bala explosiva que invoca 3 espadas de luz ao redor do alvo, prendendo-o no lugar. Consome 1 a 5 Almas.",
    damageType: "magical",
  }),
];
