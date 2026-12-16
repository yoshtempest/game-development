import { clampX } from "@/gameRules/movement/clampX";
import type { BattleLootBag, LootBagContents } from "@/utils/types/battle/loot";

export const TICK_MS = 20;
export const PLAYER_PICKUP_RADIUS = 70;
export const PET_BAG_REACH = 45;
export const PET_FETCH_SPEED = 250;
export const BAG_MARGIN = 40;
export const PICKUP_DELAY_MS = 900;
export const DROP_DURATION_MS = 800;
export const DROP_ARC_HEIGHT = 80;

export function speedStep(speed: number, tickMs: number): number {
  return speed / (1000 / tickMs);
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function toInitialBag(
  bag: ReturnType<typeof import("@/gameRules/battle/loot/buildLootBags").placeLootBags>[number],
  spawnX: number,
  spawnY: number,
  now: number,
): BattleLootBag {
  const targetX = clampX(bag.targetX, BAG_MARGIN);
  const targetY = Math.max(BAG_MARGIN, bag.targetY);
  return {
    ...bag,
    targetX,
    targetY,
    x: spawnX,
    y: spawnY,
    dropStartAt: now,
    dropDuration: DROP_DURATION_MS,
  };
}

export function isDropAnimating(bag: BattleLootBag, now: number): boolean {
  return now - bag.dropStartAt < bag.dropDuration;
}

export function stepDropAnimation(bag: BattleLootBag, now: number): BattleLootBag {
  const elapsed = now - bag.dropStartAt;
  if (elapsed >= bag.dropDuration) {
    return { ...bag, x: bag.targetX, y: bag.targetY };
  }
  const t = elapsed / bag.dropDuration;
  const eased = easeOutCubic(t);
  return {
    ...bag,
    x: bag.dropStartX + (bag.targetX - bag.dropStartX) * eased,
    y:
      bag.dropStartY +
      (bag.targetY - bag.dropStartY) * eased -
      DROP_ARC_HEIGHT * Math.sin(Math.PI * t),
  };
}

export function isWithinPickupRadius(
  bag: { x: number; y: number },
  px: number,
  py: number,
): boolean {
  return Math.hypot(bag.x - px, bag.y - py) <= PLAYER_PICKUP_RADIUS;
}

export function getNearestOpenBag(
  bags: BattleLootBag[],
  petX: number,
  petY: number,
): BattleLootBag | undefined {
  const candidates = bags.filter((b) => b.state === "open");
  return candidates.reduce<BattleLootBag | undefined>((best, b) => {
    if (!best) return b;
    return Math.hypot(b.x - petX, b.y - petY) < Math.hypot(best.x - petX, best.y - petY)
      ? b
      : best;
  }, undefined);
}

export type { LootBagContents };
