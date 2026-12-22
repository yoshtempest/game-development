import type { ActiveAbility } from "@/utils/types/player/abilities";
import {
  stackExplosionAbility,
  domainBurstAbility,
  laricellIceWallAbility,
  laricellSmokeBombAbility,
  laricellVampireFormAbility,
  laricellBiteAbility,
} from "@/data/characters/abilityFactories";

export const LARICELL_ACTIVE_ABILITIES: ActiveAbility[] = [
  stackExplosionAbility(),
  laricellIceWallAbility(),
  laricellSmokeBombAbility(),
  laricellVampireFormAbility(),
  laricellBiteAbility(),
  domainBurstAbility("laricell"),
];
