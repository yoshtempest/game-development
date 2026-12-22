import type { WeaponPlacement } from "@/data/characters/yvel/weaponPlacements";
import {
  YVEL_SPRITE_FILES,
  type YvelSprite,
} from "@/data/characters/yvel/yvelSprites";
import type { YvelWeapon } from "@/data/characters/yvel/yvelWeapons";
import { getYvelWeaponPlacement } from "@/services/yvel/placementOverrides";

function formatPlacement(placement: WeaponPlacement): string {
  const { x, y, rotation, scale, behind } = placement;
  return `{ x: ${x}, y: ${y}, rotation: ${rotation}, scale: ${scale}${behind ? ", behind: true" : ""} }`;
}

/**
 * Conteúdo de `weaponPlacements/<arma>.ts` com os ajustes em vigor: colar no
 * arquivo torna o ajuste permanente para todos os jogadores.
 */
export function formatWeaponPlacements(weapon: YvelWeapon): string {
  const sprites = Object.keys(YVEL_SPRITE_FILES) as YvelSprite[];
  return sprites
    .map((sprite) => {
      const pieces = getYvelWeaponPlacement(weapon, sprite);
      return `  ${sprite}: [${pieces.map(formatPlacement).join(", ")}],`;
    })
    .join("\n");
}
