import type { ActiveAbility } from "@/utils/types/player/abilities";
import {
  createActiveAbility,
  killerQueenAbility,
  domainBurstAbility,
} from "@/data/characters/abilityFactories";
import { BombKartConstants } from "./bombKart";

export const SR_GUAXINIM_ACTIVE_ABILITIES: ActiveAbility[] = [
  killerQueenAbility(),
  createActiveAbility({
    id: "bombKart",
    name: "Carrinho-Bomba",
    description: `Solta um carrinho que corre pelo chão e explode no primeiro inimigo que alcança, causando ${BombKartConstants.DAMAGE_MULTIPLIER}x o ataque básico em área. Cooldown de ${BombKartConstants.COOLDOWN_MS / 1000}s.`,
    cooldownMs: BombKartConstants.COOLDOWN_MS,
  }),
  domainBurstAbility("srGuaxinim"),
];
