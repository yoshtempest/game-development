import type { ActiveAbility } from "@/utils/types/player/abilities";
import {
  createActiveAbility,
  weaponSwitchAbility,
  unlimitedBladeWorksAbility,
} from "@/data/characters/abilityFactories";
import { YvelThrowConstants } from "./throwWeapon";

export const YVEL_ACTIVE_ABILITIES: ActiveAbility[] = [
  weaponSwitchAbility(),
  unlimitedBladeWorksAbility(),
  createActiveAbility({
    id: "throwWeapon",
    name: "Arremessar Arma",
    description: `Arremessa a arma que está segurando, causando ${YvelThrowConstants.DAMAGE_MULTIPLIER}x o ataque básico. Depois ele luta com socos até copiar a arma do inimigo com "Trocar Arma". Cooldown de ${YvelThrowConstants.COOLDOWN_MS / 1000}s.`,
    cooldownMs: YvelThrowConstants.COOLDOWN_MS,
  }),
];
