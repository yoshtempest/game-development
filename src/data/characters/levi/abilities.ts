import type { ActiveAbility } from "@/utils/types/player/abilities";
import { domainBurstAbility } from "@/data/characters/abilityFactories";
import { mageSpellAbilities } from "@/data/characters/mage/abilities";

export const LEVI_ACTIVE_ABILITIES: ActiveAbility[] = [
  ...mageSpellAbilities(),
  domainBurstAbility("levi"),
];
