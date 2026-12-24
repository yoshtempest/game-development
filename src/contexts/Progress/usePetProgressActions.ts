import {
  useCallback,
  useMemo,
  type Dispatch,
  type SetStateAction,
} from "react";

import type { PetsProgress } from "@/data/characters/pets/petProgress";
import { PET_DEFAULT_PROGRESS } from "@/data/characters/pets/petProgress";
import { getPetClass } from "@/utils/character/petProgress";
import {
  PET_AFFINITY_DEFAULT_ENTRY,
  type PetsAffinity,
} from "@/data/characters/pets/petAffinity";
import {
  applyBattleWin,
  applyPetting,
  getLocalDateKey,
} from "@/gameRules/pets/affinity";
import { applyPetTalk } from "@/gameRules/pets/talk";
import { applyPetXP } from "./petProgressHelpers";

/** Resultado de `petPet`, para o menu escolher a mensagem e o som. */
export type PetPettingOutcome = "affinityUp" | "maxAffinity" | "dailyLimit";

type Params = {
  setPetProgress: Dispatch<SetStateAction<PetsProgress>>;
  clearSounds: () => void;
  pushLevelUp: (sound: "levelUp") => void;
  petAffinity: PetsAffinity;
  setPetAffinity: Dispatch<SetStateAction<PetsAffinity>>;
};

/** Mutações de XP, reset e afinidade dos pets (fora do provider). */
export function usePetProgressActions({
  setPetProgress,
  clearSounds,
  pushLevelUp,
  petAffinity,
  setPetAffinity,
}: Params) {
  const addPetXP = useCallback(
    (petId: string, stars: number, amount: number) => {
      if (amount <= 0) return;

      setPetProgress((prev) => {
        clearSounds();

        const current = prev[petId]?.[stars] ?? PET_DEFAULT_PROGRESS;
        const next = applyPetXP(current, amount, getPetClass(petId), () =>
          pushLevelUp("levelUp"),
        );

        return {
          ...prev,
          [petId]: {
            ...prev[petId],
            [stars]: next,
          },
        };
      });
    },
    [setPetProgress, clearSounds, pushLevelUp],
  );

  const resetPetProgress = useCallback(
    (petId: string, stars: number) => {
      setPetProgress((prev) => {
        const byStar = { ...prev[petId] };
        delete byStar[stars];
        return { ...prev, [petId]: byStar };
      });
    },
    [setPetProgress],
  );

  const petPet = useCallback(
    (petId: string): PetPettingOutcome => {
      const current = petAffinity[petId] ?? PET_AFFINITY_DEFAULT_ENTRY;
      const result = applyPetting(current, getLocalDateKey());
      if (!result.ok) return "dailyLimit";
      setPetAffinity((prev) => ({ ...prev, [petId]: result.entry }));
      return result.entry.value > current.value ? "affinityUp" : "maxAffinity";
    },
    [petAffinity, setPetAffinity],
  );

  const talkToPet = useCallback(
    (petId: string, affinity: 1 | -1) => {
      setPetAffinity((prev) => ({
        ...prev,
        [petId]: applyPetTalk(
          prev[petId] ?? PET_AFFINITY_DEFAULT_ENTRY,
          affinity,
          getLocalDateKey(),
        ),
      }));
    },
    [setPetAffinity],
  );

  const registerPetBattleWin = useCallback(
    (petId: string) => {
      setPetAffinity((prev) => ({
        ...prev,
        [petId]: applyBattleWin(prev[petId] ?? PET_AFFINITY_DEFAULT_ENTRY),
      }));
    },
    [setPetAffinity],
  );

  return useMemo(
    () => ({ addPetXP, resetPetProgress, petPet, talkToPet, registerPetBattleWin }),
    [addPetXP, resetPetProgress, petPet, talkToPet, registerPetBattleWin],
  );
}
