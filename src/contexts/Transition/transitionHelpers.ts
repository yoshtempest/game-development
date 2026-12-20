import type { To } from "react-router";

export const BLIND_DURATION = 220;
export const BLIND_STAGGER = 8;
export const DEFAULT_BLIND_COUNT = 40;
export const BATTLE_BLIND_COUNT = 160;

export function isBattleRoute(to: To): boolean {
  if (typeof to === "number") return false;
  if (typeof to === "string") return to.includes("battle");
  return to.pathname?.includes("battle") ?? false;
}

export function getTransitionDuration(blindCount: number): number {
  return BLIND_DURATION + (blindCount - 1) * BLIND_STAGGER;
}

export type TransitionPhase = "idle" | "cover" | "reveal";
