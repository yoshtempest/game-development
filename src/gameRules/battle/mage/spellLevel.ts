import { getFusionCostMultiplier } from "@/data/characters/mage/elements";
import type { MageSpell, SpellShape } from "@/data/characters/mage/spells";
import {
  MAX_SPELL_LEVEL,
  SPELL_LEVELS,
  type SpellLevel,
} from "@/data/characters/mage/spellLevels";

/** Níveis cheios acumulados; 0 = ainda não dá para usar. */
export function getSpellLevel(
  chargedMs: number,
  levelMs: number,
): 0 | SpellLevel {
  const level = Math.floor(chargedMs / levelMs);
  return Math.min(MAX_SPELL_LEVEL, Math.max(0, level)) as 0 | SpellLevel;
}

function scaleShape(
  shape: SpellShape,
  level: SpellLevel,
): SpellShape {
  const { size, damage } = SPELL_LEVELS[level];
  switch (shape.kind) {
    case "projectile":
      // Magia que cresce em quantidade não cresce em tamanho.
      return shape.countByLevel
        ? { ...shape, count: shape.countByLevel[level - 1] }
        : { ...shape, size: shape.size * size };
    case "wave":
      return { ...shape, size: shape.size * size };
    case "eruption":
    case "strike":
    case "melee":
      return { ...shape, radius: shape.radius * size };
    case "turret":
      return {
        ...shape,
        radius: shape.radius * size,
        durationMs: shape.durationMs * size,
      };
    case "freezeAll":
    case "prison":
    case "haste":
    case "wall":
    case "blind":
      return { ...shape, durationMs: shape.durationMs * size };
    case "shove":
      return { ...shape, distance: shape.distance * size };
    case "armor":
      return { ...shape, shieldRatio: shape.shieldRatio * damage };
    case "channelHeal":
    case "captureSoul":
    case "necromancy":
      return shape;
  }
}

/** A força da magia no nível de carga atual; o preço sai de `getSpellCost`. */
export function scaleSpell(spell: MageSpell, level: SpellLevel): MageSpell {
  const stats = SPELL_LEVELS[level];
  return {
    ...spell,
    damage: spell.damage * stats.damage,
    shape: scaleShape(spell.shape, level),
  };
}

/** Mana de um uso, já com o nível de carga e a fusão de elementos. */
export function getSpellCost(
  spell: MageSpell,
  level: SpellLevel,
  elementCount: number,
): number {
  // Cura não acumula nível: o preço dela é por pulso.
  const levelCost =
    spell.shape.kind === "channelHeal" ? 1 : SPELL_LEVELS[level].cost;
  return Math.round(
    spell.cost * levelCost * getFusionCostMultiplier(elementCount),
  );
}
