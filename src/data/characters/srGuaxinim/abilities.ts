import type { ActiveAbility } from "@/utils/types/player/abilities";
import {
  createActiveAbility,
  killerQueenAbility,
} from "@/data/characters/abilityFactories";
import { DOMAIN_EXPANSIONS } from "@/data/characters/domainExpansions";
import { AirBubbleConstants } from "./airBubble";
import { BombKartConstants } from "./bombKart";
import { StrayCatConstants } from "./strayCat";

export const SR_GUAXINIM_ACTIVE_ABILITIES: ActiveAbility[] = [
  killerQueenAbility(),
  createActiveAbility({
    id: "bombKart",
    name: "Carrinho-Bomba",
    description: `Solta um carrinho que corre pelo chão e explode no primeiro inimigo que alcança, causando ${BombKartConstants.DAMAGE_MULTIPLIER}x o ataque básico em área. Cooldown de ${BombKartConstants.COOLDOWN_MS / 1000}s.`,
    cooldownMs: BombKartConstants.COOLDOWN_MS,
  }),
  createActiveAbility({
    id: "airBubble",
    name: "Bolha Explosiva",
    description: `Solta uma bolha de ar que flutua devagar até o inimigo mais próximo e explode ao encostar, causando ${AirBubbleConstants.DAMAGE_MULTIPLIER}x o ataque básico em área. Aperte de novo para estourar na hora. Cooldown de ${AirBubbleConstants.COOLDOWN_MS / 1000}s.`,
    cooldownMs: AirBubbleConstants.COOLDOWN_MS,
  }),
  createActiveAbility({
    id: "strayCat",
    name: "Stray Cat",
    description: `A Killer Queen solta ${StrayCatConstants.BUBBLES} bolhas da barriga, que vão até os inimigos e explodem ao encostar. Cada uma causa ${StrayCatConstants.DAMAGE_MULTIPLIER}x o ataque básico em área. Cooldown de ${StrayCatConstants.COOLDOWN_MS / 1000}s.`,
    cooldownMs: StrayCatConstants.COOLDOWN_MS,
  }),
  createActiveAbility({
    id: "kartDomain",
    name: DOMAIN_EXPANSIONS.srGuaxinim.name,
    description: DOMAIN_EXPANSIONS.srGuaxinim.description,
  }),
];
