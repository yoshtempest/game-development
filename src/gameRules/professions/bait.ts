import type { BaitId } from "@/data/professions/baits";

/**
 * O que sai da terra fofa da barragem. As melhores iscas são raras porque
 * multiplicam a chance do Leviathan. Decisão para revisar: as issues não dizem
 * de onde a isca vem.
 */
export const BAIT_DIG_TABLE: readonly { id: BaitId; weight: number }[] = [
  { id: "bait_worm", weight: 45 },
  { id: "bait_bread", weight: 34 },
  { id: "bait_shrimp", weight: 15 },
  { id: "bait_glowing", weight: 5 },
  { id: "bait_abyssal", weight: 1 },
];

export function rollBaitDig(random: () => number = Math.random): BaitId {
  const total = BAIT_DIG_TABLE.reduce((sum, { weight }) => sum + weight, 0);
  let roll = random() * total;
  for (const { id, weight } of BAIT_DIG_TABLE) {
    roll -= weight;
    if (roll < 0) return id;
  }
  return "bait_worm";
}

/** Próxima isca do balde: percorre as que há na mochila e termina em nenhuma. */
export function getNextBait(
  current: BaitId | null,
  owned: readonly BaitId[],
): BaitId | null {
  if (current === null) return owned[0] ?? null;
  return owned[owned.indexOf(current) + 1] ?? null;
}
