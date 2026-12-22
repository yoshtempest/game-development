import {
  YVEL_SPRITE_FILES,
  getYvelSprite,
} from "@/data/characters/yvel/yvelSprites";
import { playerPath } from "@/utils/paths/player/playerPath";

/**
 * O Yvel tem um único kit de sprites, sem arma na mão: a arma muda só a pose
 * do golpe e do bloqueio, e é desenhada por cima pelo `YvelWeaponLayer`.
 */
export function resolveYvelSprite(
  character: string,
  state: PlayerState,
  weapon?: string,
): string | null {
  if (character !== "yvel") return null;
  const file = YVEL_SPRITE_FILES[getYvelSprite(state, weapon)];
  return playerPath(`/yvel/inFight/${file}.webp`);
}
