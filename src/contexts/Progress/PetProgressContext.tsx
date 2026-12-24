import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { PET_AFFINITY_KEY, PET_PROGRESS_KEY } from "@/data/storageKeys";
import type { PetsProgress } from "@/data/characters/pets/petProgress";
import {
  PET_DEFAULT_PROGRESS,
  normalizePetProgress,
} from "@/data/characters/pets/petProgress";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import { useQueuedSounds } from "@/hooks/audio/useQueuedSounds";
import {
  PET_AFFINITY_DEFAULT_ENTRY,
  normalizePetAffinity,
  type PetAffinityEntry,
  type PetsAffinity,
} from "@/data/characters/pets/petAffinity";
import {
  usePetProgressActions,
  type PetPettingOutcome,
} from "./usePetProgressActions";

export type { PetPettingOutcome };

type ContextType = {
  petProgress: PetsProgress;
  getPetProgress: (
    petId: string,
    stars?: number,
  ) => { level: number; xp: number };
  addPetXP: (petId: string, stars: number, amount: number) => void;
  resetPetProgress: (petId: string, stars: number) => void;
  petAffinity: PetsAffinity;
  getPetAffinity: (petId: string) => PetAffinityEntry;
  /**
   * Faz carinho no pet (#74/#418). A decisão (limite diário, teto) é tomada
   * sobre o estado atual, fora do updater, para o retorno ser síncrono e o
   * updater continuar puro.
   */
  petPet: (petId: string) => PetPettingOutcome;
  /** Fecha uma conversa: +1 ou -1 estrela, conforme a resposta (#418). */
  talkToPet: (petId: string, affinity: 1 | -1) => void;
  /** Conta uma vitória com o pet equipado para a afinidade. */
  registerPetBattleWin: (petId: string) => void;
};

const PetProgressContext = createContext<ContextType | null>(null);
const STORAGE_KEY = PET_PROGRESS_KEY;

export function PetProgressProvider({ children }: { children: ReactNode }) {
  const [petProgress, setPetProgress] = useCompressedStorage(
    STORAGE_KEY,
    {},
    normalizePetProgress,
  );

  const { playSound } = useSoundEffects();

  const { push, clear } = useQueuedSounds(playSound, petProgress);

  const getPetProgress = useCallback(
    (petId: string, stars: number = 1) => {
      return petProgress[petId]?.[stars] ?? PET_DEFAULT_PROGRESS;
    },
    [petProgress],
  );

  const [petAffinity, setPetAffinity] = useCompressedStorage<PetsAffinity>(
    PET_AFFINITY_KEY,
    {},
    normalizePetAffinity,
  );

  const getPetAffinity = useCallback(
    (petId: string) => petAffinity[petId] ?? PET_AFFINITY_DEFAULT_ENTRY,
    [petAffinity],
  );

  const actions = usePetProgressActions({
    setPetProgress,
    clearSounds: clear,
    pushLevelUp: push,
    petAffinity,
    setPetAffinity,
  });

  const value = useMemo(
    () => ({
      petProgress,
      getPetProgress,
      petAffinity,
      getPetAffinity,
      ...actions,
    }),
    [petProgress, getPetProgress, petAffinity, getPetAffinity, actions],
  );

  return (
    <PetProgressContext.Provider value={value}>
      {children}
    </PetProgressContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePetProgress() {
  const ctx = useContext(PetProgressContext);
  if (!ctx) throw new Error("usePetProgress precisa do PetProgressProvider");
  return ctx;
}
