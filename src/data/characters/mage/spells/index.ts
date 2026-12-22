import type { MageElement } from "@/data/characters/mage/elements";
import type { MageSpell } from "./types";
import { PYRUS_SPELLS } from "./pyrus";
import { AQUOS_SPELLS } from "./aquos";
import { RAIKOU_SPELLS } from "./raikou";
import { DARKUS_SPELLS } from "./darkus";
import { SUBTERRA_SPELLS } from "./subterra";
import { VENTUS_SPELLS } from "./ventus";
import { CRYO_SPELLS } from "./cryo";
import { HAOS_SPELLS } from "./haos";
import { NATURA_SPELLS } from "./natura";

export type { MageSpell, SpellShape } from "./types";

/** Tempo até a mesma magia poder ser usada de novo. */
export const MAGE_SPELL_COOLDOWN_MS = 5000;

/**
 * Kit de magias de cada elemento (issues #727 e #728).
 *
 * Decisão para revisar: as issues não trazem custo, dano nem duração (exceto a
 * Cura), então os números são ponto de partida do balanceamento.
 */
export const MAGE_SPELL_KITS: Record<MageElement, readonly MageSpell[]> = {
  Pyrus: PYRUS_SPELLS,
  Aquos: AQUOS_SPELLS,
  Electricus: RAIKOU_SPELLS,
  Darkus: DARKUS_SPELLS,
  Subterra: SUBTERRA_SPELLS,
  Ventus: VENTUS_SPELLS,
  Cryo: CRYO_SPELLS,
  Haos: HAOS_SPELLS,
  Natura: NATURA_SPELLS,
};

/** Magia sem elemento: fica disponível com qualquer kit. */
export const ARCANE_MISSILE: MageSpell = {
  id: "arcaneMissile",
  name: "Míssil Arcano",
  description: "Míssil de mana que persegue o inimigo mais próximo.",
  cost: 8,
  damage: 0.9,
  shape: { kind: "projectile", speed: 15, size: 40, homing: true },
};

/** Magias à mão com os elementos escolhidos: o kit é o do elemento principal. */
export function getMageSpells(
  elements: readonly MageElement[],
): readonly MageSpell[] {
  const main = elements[0];
  return main ? [ARCANE_MISSILE, ...MAGE_SPELL_KITS[main]] : [ARCANE_MISSILE];
}
