import type { ActiveAbility } from "@/utils/types/player/abilities";
import {
  createActiveAbility,
  killerQueenAbility,
} from "@/data/characters/abilityFactories";
import { DOMAIN_EXPANSIONS } from "@/data/characters/domainExpansions";
import { BombKartConstants } from "./bombKart";

export const SR_GUAXINIM_ACTIVE_ABILITIES: ActiveAbility[] = [
  killerQueenAbility(),
  createActiveAbility({
    id: "bombKart",
    name: "Carrinho-Bomba",
    description: `Solta um carrinho que corre pelo chão e explode no primeiro inimigo que alcança, causando ${BombKartConstants.DAMAGE_MULTIPLIER}x o ataque básico em área. Cooldown de ${BombKartConstants.COOLDOWN_MS / 1000}s.`,
    cooldownMs: BombKartConstants.COOLDOWN_MS,
  }),
  createActiveAbility({
    id: "kartDomain",
    name: DOMAIN_EXPANSIONS.srGuaxinim.name,
    description: DOMAIN_EXPANSIONS.srGuaxinim.description,
  }),
];
