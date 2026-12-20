import type { PetPettingOutcome } from "@/contexts/Progress/PetProgressContext";
import { PET_STAR_MAX } from "@/data/characters/pets/petProgress";
import type { PetEntry } from "@/hooks/menu/pets/menu/types";

export const PETTING_MESSAGES: Record<PetPettingOutcome, string> = {
  affinityUp: "Seu pet gostou do carinho! +1 afinidade",
  maxAffinity: "Seu pet já te adora ao máximo!",
  dailyLimit: "Seu pet já recebeu carinho hoje. Volte amanhã!",
};

/** Maior estrela com pelo menos 2 cópias (fusível), ou 0 se nenhuma. */
export function highestEligibleStarFor(entry: PetEntry): number {
  for (let s = PET_STAR_MAX - 1; s >= 1; s--) {
    if ((entry.qtyByStar[s - 1] ?? 0) >= 2) return s;
  }
  return 0;
}

export function canFusePet(entry: PetEntry, evolutionLocked: boolean): boolean {
  return !evolutionLocked && highestEligibleStarFor(entry) > 0;
}

export function ownedPetQtyByStar(entry: PetEntry, star: number): number {
  return entry.qtyByStar[star - 1] ?? 0;
}
