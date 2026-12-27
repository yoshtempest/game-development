import type { ActiveAbility } from "@/utils/types/player/abilities";
import {
  createActiveAbility,
  killerQueenAbility,
} from "@/data/characters/abilityFactories";
import { DOMAIN_EXPANSIONS } from "@/data/characters/domainExpansions";
import { BombKartConstants } from "./bombKart";
import { KartDomainConstants } from "./kartDomain";
import { StrayCatConstants } from "./strayCat";

export const SR_GUAXINIM_ACTIVE_ABILITIES: ActiveAbility[] = [
  killerQueenAbility(),
  createActiveAbility({
    id: "bombKart",
    name: "Carrinho-Bomba",
    description: `Solta um carrinho que corre pelo chão e explode no primeiro inimigo que alcança, causando ${BombKartConstants.DAMAGE_MULTIPLIER}x o ataque básico em área. Custa ${BombKartConstants.ENERGY_COST} de Energia espiritual. Cooldown de ${BombKartConstants.COOLDOWN_MS / 1000}s.`,
    cost: BombKartConstants.ENERGY_COST,
    cooldownMs: BombKartConstants.COOLDOWN_MS,
  }),
  createActiveAbility({
    id: "strayCat",
    name: "Stray Cat",
    description: `A Killer Queen solta ${StrayCatConstants.BUBBLES} bolhas da barriga, que vão até os inimigos e explodem ao encostar. Cada uma causa ${StrayCatConstants.DAMAGE_MULTIPLIER}x o ataque básico em área. Custa ${StrayCatConstants.ENERGY_COST} de Energia espiritual. Cooldown de ${StrayCatConstants.COOLDOWN_MS / 1000}s.`,
    cost: StrayCatConstants.ENERGY_COST,
    cooldownMs: StrayCatConstants.COOLDOWN_MS,
  }),
  createActiveAbility({
    id: "kartDomain",
    name: DOMAIN_EXPANSIONS.srGuaxinim.name,
    description: DOMAIN_EXPANSIONS.srGuaxinim.description,
    cost: KartDomainConstants.ENERGY_COST,
  }),
];
