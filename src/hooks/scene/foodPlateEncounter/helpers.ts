import type { AdoptionCat, RouteStep } from "./types";
import { npcPath } from "@/utils/paths";

export const ADOPTION_CAT_STEPS = 4;

const ADOPTION_CAT_CONFIGS = [
  { id: "schrodinger", startDx: -4, startDy: -2, endDx: -1.6, endDy: -0.9 },
  { id: "boots", startDx: 4, startDy: -2, endDx: 1.6, endDy: -0.9 },
  { id: "garfield", startDx: -4, startDy: 2, endDx: -1.6, endDy: 1 },
  { id: "tom", startDx: 4, startDy: 2, endDx: 1.6, endDy: 1 },
  { id: "meowth", startDx: 0, startDy: 3.5, endDx: 0, endDy: 1.5 },
] as const;

function clampGrid(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

/** Posição dos gatos na etapa `step` (0..ADOPTION_CAT_STEPS) da animação de adoção. */
export function buildAdoptionCatsAtStep(
  center: Point,
  step: number,
): AdoptionCat[] {
  const t = Math.max(0, Math.min(1, step / ADOPTION_CAT_STEPS));
  return ADOPTION_CAT_CONFIGS.map((cat) => {
    const startX = clampGrid(center.x + cat.startDx, 0.5, 16);
    const startY = clampGrid(center.y + cat.startDy, 1.5, 11.5);
    const endX = clampGrid(center.x + cat.endDx, 1, 15.5);
    const endY = clampGrid(center.y + cat.endDy, 2, 11);
    const gridX = startX + (endX - startX) * t;
    const gridY = startY + (endY - startY) * t;
    return {
      id: `rapariga-cat-${cat.id}`,
      src: npcPath(`/rapariga/cats/${cat.id}.webp`),
      gridX,
      gridY,
      flipX: endX < startX,
    };
  });
}

export const FOOD_PLATE_SPOIL_MS = 60_000; // 1 minuto
export const RAPARIGA_CHECK_INTERVAL_MS = 2_000; // 5 segundos
export const RAPARIGA_SPAWN_CHANCE = 0.05; // 5%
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
