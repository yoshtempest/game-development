/**
 * Geometria do laser dos olhos do Machine Gama (#713). Mora em `gameRules/`
 * porque o hook que causa o dano e o componente que desenha o feixe precisam
 * da mesma conta.
 */
import { BabidiMachineGamaLaserConstants } from "@/data/characters/babidi";
import { PLAYER_SPRITE_DIVISOR } from "@/data/grid";
import { ProjectileConstants } from "@/data/projectile";

export type MachineGamaLaserBeam = {
  /** x do Machine Gama: o feixe sempre nasce nele. */
  fromX: number;
  /** Borda do mapa na direção em que ele mira. */
  toX: number;
  /** y do centro do feixe (altura dos olhos). */
  y: number;
  facing: "left" | "right";
  phase: "starting" | "active" | "ending";
};

type Shooter = { x: number; y: number; battleDirection: Direction };

export function getMachineGamaLaserLine(
  shooter: Shooter,
  playerSize: number,
): Omit<MachineGamaLaserBeam, "phase"> {
  const spriteHeight = playerSize / PLAYER_SPRITE_DIVISOR;
  return {
    fromX: shooter.x,
    toX: shooter.battleDirection === "left" ? 0 : ProjectileConstants.MAP_WIDTH,
    y:
      shooter.y -
      spriteHeight * BabidiMachineGamaLaserConstants.EYE_HEIGHT_RATIO,
    facing: shooter.battleDirection === "left" ? "left" : "right",
  };
}

/** O corpo do alvo (dos pés à cabeça) cruza a faixa do feixe. */
export function isInMachineGamaLaser(
  target: { x: number; y: number },
  beam: Omit<MachineGamaLaserBeam, "phase">,
  playerSize: number,
): boolean {
  const half = BabidiMachineGamaLaserConstants.BEAM_HEIGHT / 2;
  const targetTop = target.y - playerSize / PLAYER_SPRITE_DIVISOR;
  return (
    target.x >= Math.min(beam.fromX, beam.toX) &&
    target.x <= Math.max(beam.fromX, beam.toX) &&
    target.y >= beam.y - half &&
    targetTop <= beam.y + half
  );
}
