import { BabidiDomainConstants } from "@/data/characters/babidi";
import { PLAYER_SPRITE_DIVISOR } from "@/data/grid";

/** Altura da cabeça do Machine Gama, como fração da altura do sprite. */
const HEAD_HEIGHT_RATIO = 0.85;

/** Ponto da cabeça do Machine Gama, de onde os mísseis saem (issue #705). */
export function getMachineGamaHead(
  gama: { x: number; y: number },
  playerSize: number,
): { x: number; y: number } {
  const height =
    (playerSize / PLAYER_SPRITE_DIVISOR) *
    BabidiDomainConstants.MACHINE_GAMA_SCALE;
  return { x: gama.x, y: gama.y - height * HEAD_HEIGHT_RATIO };
}
