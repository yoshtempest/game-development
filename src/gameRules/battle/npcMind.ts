import { clampX } from "@/gameRules/movement/clampX";
import type { NpcMind } from "@/utils/types/battle/npcControl";

/** Passo por tick do NPC em fuga: mais rápido que a perseguição normal. */
const FEAR_STEP_PX = 3;
const CONFUSED_MISS_CHANCE = 0.5;

/** Estado mental em vigor, ou `null` se já venceu. */
export function getNpcMind(
  mind: NpcMind | null | undefined,
  now: number,
): NpcMind["kind"] | null {
  return mind && mind.until > now ? mind.kind : null;
}

/** Posição do NPC com medo neste tick: para longe do jogador. */
export function getFearX(npcX: number, playerX: number, speed: number): number {
  const away = npcX >= playerX ? 1 : -1;
  return clampX(npcX + away * FEAR_STEP_PX * speed);
}

export function rollConfusedMiss(
  mind: NpcMind | null | undefined,
  now: number,
  random: () => number,
): boolean {
  return getNpcMind(mind, now) === "confuse" && random() < CONFUSED_MISS_CHANCE;
}
