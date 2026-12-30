import type { RouteStep } from "./types";
import { npcPath } from "@/utils/paths";

export const FOOD_PLATE_SPOIL_MS = 60_000; // 1 minuto
export const RAPARIGA_CHECK_INTERVAL_MS = 2_000; // 5 segundos
export const RAPARIGA_SPAWN_CHANCE = 1; // 5%
export const RAPARIGA_EAT_DURATION_MS = 60_000; // 1 minuto
export const STEP_MS = 300; // Igual ao Janderson
export const TURN_MS = 300;

type Point = { x: number; y: number };

/** Monta a rota quadriculada até o prato (estilo Janderson), eixo a eixo. */
export function buildRaparigaRoute(start: Point, plate: Point): RouteStep[] {
  const route: RouteStep[] = [];
  const dx = plate.x - start.x;
  const dy = plate.y - start.y;

  const pushLine = (
    fromX: number,
    fromY: number,
    to: number,
    axis: "x" | "y",
    facing: RouteStep["facing"],
    flipX: boolean,
  ) => {
    const from = axis === "x" ? fromX : fromY;
    const delta = to - from;
    const steps = Math.floor(Math.abs(delta));
    const dir = delta > 0 ? 1 : -1;
    for (let i = 1; i <= steps; i++) {
      const gridX = axis === "x" ? fromX + i * dir : fromX;
      const gridY = axis === "y" ? fromY + i * dir : fromY;
      route.push({ gridX, gridY, ms: STEP_MS, facing, flipX });
    }
  };

  if (Math.abs(dx) > Math.abs(dy)) {
    // Movimento horizontal primeiro
    if (dx > 0) {
      route.push({ gridX: start.x, gridY: start.y, ms: TURN_MS, facing: "right", flipX: true });
      pushLine(start.x, start.y, plate.x, "x", "right", false);
    } else {
      route.push({ gridX: start.x, gridY: start.y, ms: TURN_MS, facing: "left", flipX: false });
      pushLine(start.x, start.y, plate.x, "x", "left", true);
    }
    // Depois vertical
    if (dy > 0) {
      route.push({ gridX: plate.x, gridY: start.y, ms: TURN_MS, facing: "down", flipX: false });
      pushLine(plate.x, start.y, plate.y, "y", "down", false);
    } else if (dy < 0) {
      route.push({ gridX: plate.x, gridY: start.y, ms: TURN_MS, facing: "up", flipX: false });
      pushLine(plate.x, start.y, plate.y, "y", "up", false);
    }
  } else {
    // Movimento vertical primeiro
    if (dy > 0) {
      route.push({ gridX: start.x, gridY: start.y, ms: TURN_MS, facing: "down", flipX: false });
      pushLine(start.x, start.y, plate.y, "y", "down", false);
    } else if (dy < 0) {
      route.push({ gridX: start.x, gridY: start.y, ms: TURN_MS, facing: "up", flipX: false });
      pushLine(start.x, start.y, plate.y, "y", "up", false);
    }
    // Depois horizontal
    if (dx > 0) {
      route.push({ gridX: start.x, gridY: plate.y, ms: TURN_MS, facing: "right", flipX: true });
      pushLine(start.x, plate.y, plate.x, "x", "right", true);
    } else if (dx < 0) {
      route.push({ gridX: start.x, gridY: plate.y, ms: TURN_MS, facing: "left", flipX: false });
      pushLine(start.x, plate.y, plate.x, "x", "left", false);
    }
  }

  return route;
}

/** Rota simples de saída: volta em linha reta para fora da tela pela esquerda. */
export function buildLeaveRoute(currentX: number, currentY: number): RouteStep[] {
  const leaveRoute: RouteStep[] = [];
  for (let x = Math.floor(currentX); x >= -2; x--) {
    leaveRoute.push({ gridX: x, gridY: currentY, ms: STEP_MS, facing: "left", flipX: false });
  }
  return leaveRoute;
}

/** Sprite da Rapariga conforme direção e se está em movimento. */
export function getRaparigaWalkSprite(
  facing: RouteStep["facing"],
  isMoving: boolean,
): string {
  const spriteBase =
    facing === "left" || facing === "right"
      ? isMoving
        ? "movingRight"
        : "right"
      : isMoving
        ? "movingUp"
        : "up";
  return npcPath(`/rapariga/follow/${spriteBase}.webp`);
}
