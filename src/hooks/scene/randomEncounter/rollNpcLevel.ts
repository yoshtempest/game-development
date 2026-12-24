import { raiseEncounterRange } from "@/gameRules/npc/scaledLevel";

export function rollNpcLevel(
  range: readonly [number, number] | undefined,
  playerLevel: number,
): number | undefined {
  if (!range) return undefined;
  const [min, max] = raiseEncounterRange(range, playerLevel);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
