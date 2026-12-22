/**
 * Geometria do laser dos olhos do Machine Gama (#713, #832). Mora em
 * `gameRules/` porque o hook que causa o dano e o componente que desenha o
 * feixe precisam da mesma conta.
 *
 * Os olhos ficam bem acima da cabeça de quem está no chão, então um feixe
 * horizontal passaria por cima de todos: ele sai inclinado, mirando o inimigo
 * mais próximo à frente, e termina no chão ou na borda do mapa.
 */
import {
  BabidiDomainConstants,
  BabidiMachineGamaLaserConstants,
} from "@/data/characters/babidi";
import { PLAYER_SPRITE_DIVISOR } from "@/data/grid";
import { ProjectileConstants } from "@/data/projectile";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import { getViewportSize } from "@/utils/viewport";

export type MachineGamaLaserBeam = {
  /** x do centro do Machine Gama: quem está atrás dele não é atingido. */
  shooterX: number;
  /** Olhos do Machine Gama: o feixe sempre nasce neles. */
  fromX: number;
  fromY: number;
  /** Ponto do chão ou da borda do mapa onde o feixe termina. */
  toX: number;
  toY: number;
  facing: "left" | "right";
  phase: "starting" | "active" | "ending";
};

type Point = { x: number; y: number };
type Shooter = Point & { battleDirection: Direction };
type Line = Omit<MachineGamaLaserBeam, "phase">;

/**
 * Tamanhos em unidades lógicas da arena. O sprite é medido em pixels de tela e
 * as posições não, então cada eixo volta pela sua escala.
 */
function getLogicalSizes(playerSize: number) {
  const viewport = getViewportSize();
  const sprite = playerSize / PLAYER_SPRITE_DIVISOR;
  const toLogicalX = ProjectileConstants.MAP_WIDTH / viewport.width;
  const toLogicalY = ProjectileConstants.MAP_HEIGHT / viewport.height;
  const gama = sprite * BabidiDomainConstants.MACHINE_GAMA_SCALE;
  return {
    bodyHeight: sprite * toLogicalY,
    eyeHeight:
      gama * BabidiMachineGamaLaserConstants.EYE_HEIGHT_RATIO * toLogicalY,
    eyeForward:
      gama * BabidiMachineGamaLaserConstants.EYE_FORWARD_RATIO * toLogicalX,
  };
}

export function getMachineGamaLaserLine(
  shooter: Shooter,
  playerSize: number,
  enemies: readonly Point[],
): Line {
  const { MIN_AIM_DISTANCE } = BabidiMachineGamaLaserConstants;
  const { MAP_WIDTH } = ProjectileConstants;
  const { bodyHeight, eyeHeight, eyeForward } = getLogicalSizes(playerSize);
  const facing = shooter.battleDirection === "left" ? "left" : "right";
  const dir = facing === "left" ? -1 : 1;
  const groundY = BATTLE_SPAWN.player.y;

  const fromX = Math.min(
    MAP_WIDTH,
    Math.max(0, shooter.x + dir * eyeForward),
  );
  const fromY = shooter.y - eyeHeight;
  const toEdge = dir === 1 ? MAP_WIDTH - fromX : fromX;

  const target = enemies
    .filter((enemy) => (enemy.x - shooter.x) * dir > 0)
    .reduce<Point | null>(
      (near, enemy) =>
        near && Math.abs(near.x - shooter.x) <= Math.abs(enemy.x - shooter.x)
          ? near
          : enemy,
      null,
    );
  // Sem ninguém à frente, desce até a altura de um corpo no fim da arena.
  const aimDistance = Math.max(
    MIN_AIM_DISTANCE,
    target ? (target.x - fromX) * dir : toEdge,
  );
  const aimY = (target?.y ?? groundY) - bodyHeight / 2;
  const slope = (aimY - fromY) / aimDistance;
  const reach =
    slope > 0 ? Math.min(toEdge, (groundY - fromY) / slope) : toEdge;

  return {
    shooterX: shooter.x,
    fromX,
    fromY,
    toX: fromX + dir * reach,
    toY: fromY + slope * reach,
    facing,
  };
}

/** O corpo do alvo (dos pés à cabeça) cruza a faixa do feixe. */
export function isInMachineGamaLaser(
  target: Point,
  beam: Line,
  playerSize: number,
): boolean {
  const { BEAM_HEIGHT, MIN_AIM_DISTANCE, TARGET_HALF_WIDTH } =
    BabidiMachineGamaLaserConstants;
  const dir = beam.facing === "left" ? -1 : 1;
  if ((target.x - beam.shooterX) * dir < 0) return false;

  const reach = Math.abs(beam.toX - beam.fromX);
  // Colado no Machine Gama, o alvo fica atrás dos olhos: vale o ponto mínimo
  // da mira, que é para onde o feixe aponta nesse caso.
  const distance = Math.max(
    MIN_AIM_DISTANCE,
    (target.x - beam.fromX) * dir,
  );
  const near = Math.max(0, distance - TARGET_HALF_WIDTH);
  const far = Math.min(reach, distance + TARGET_HALF_WIDTH);
  if (near > far) return false;

  const slope = reach === 0 ? 0 : (beam.toY - beam.fromY) / reach;
  const nearY = beam.fromY + slope * near;
  const farY = beam.fromY + slope * far;
  const half = BEAM_HEIGHT / 2;
  const targetTop = target.y - getLogicalSizes(playerSize).bodyHeight;
  return (
    target.y >= Math.min(nearY, farY) - half &&
    targetTop <= Math.max(nearY, farY) + half
  );
}
