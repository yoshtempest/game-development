import type { ActiveAbility } from "@/utils/types/player/abilities";
import { createActiveAbility } from "@/data/characters/abilityFactories";
import {
  MAGE_ELEMENTS,
  MAGE_ELEMENT_LABELS,
} from "@/data/characters/mage/elements";
import {
  ARCANE_MISSILE,
  MAGE_SPELL_KITS,
  type MageSpell,
} from "@/data/characters/mage/spells";
import { SPELL_LEVEL_MS } from "@/data/characters/mage/spellLevels";

/** Nível que libera a 1ª, 2ª, 3ª… magia de cada kit. */
const KIT_UNLOCK_LEVELS = [1, 5, 10, 15, 20] as const;

function toAbility(
  spell: MageSpell,
  unlockedAtLevel: number,
  requires?: string,
): ActiveAbility {
  return createActiveAbility({
    id: spell.id,
    name: spell.name,
    description: spell.description,
    cost: spell.cost,
    cooldownMs:
      spell.shape.kind === "channelHeal" ? undefined : SPELL_LEVEL_MS,
    damageType: spell.damage > 0 ? "magical" : undefined,
    unlockedAtLevel,
    requires,
  });
}

/**
 * Magias como habilidades ativas dos magos. O nível é por posição no kit e não
 * na lista inteira: senão só o primeiro elemento teria magia no nível 1.
 */
export function mageSpellAbilities(): ActiveAbility[] {
  return [
    toAbility(ARCANE_MISSILE, 1),
    ...MAGE_ELEMENTS.flatMap((element) =>
      MAGE_SPELL_KITS[element].map((spell, index) =>
        toAbility(
          spell,
          KIT_UNLOCK_LEVELS[index] ?? 20,
          `elemento ${MAGE_ELEMENT_LABELS[element]}`,
        ),
      ),
    ),
  ];
}
