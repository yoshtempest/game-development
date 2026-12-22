import type { ActiveAbility } from "@/utils/types/player/abilities";
import { domainBurstAbility } from "@/data/characters/abilityFactories";
import { mageSpellAbilities } from "@/data/characters/mage/abilities";

export const CAMYKAZE_ACTIVE_ABILITIES: ActiveAbility[] = [
  ...mageSpellAbilities(),
  domainBurstAbility("camyKaze"),
];
