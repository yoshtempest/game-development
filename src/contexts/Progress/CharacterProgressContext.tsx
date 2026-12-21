import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { CHARACTER_PROGRESS_KEY } from "@/data/storageKeys";
import { defaultProgress } from "@/data/characters/defaultProgress";
import {
  normalizeProgress,
  getXPToNextLevel as getXPToNextLevelUtil,
} from "@/utils/character/progress";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import { useSettings } from "@/hooks/settings/useSetting";
import { useQueuedSounds } from "@/hooks/audio/useQueuedSounds";

import type { CharacterProgressContextType } from "./types";
import { useCharacterProgressActions } from "./useCharacterProgressActions";

const CharacterProgressContext = createContext<CharacterProgressContextType | null>(
  null,
);
const STORAGE_KEY = CHARACTER_PROGRESS_KEY;

export function CharacterProgressProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [progress, setProgress] = useCompressedStorage(
    STORAGE_KEY,
    defaultProgress,
    normalizeProgress,
  );
  const { difficulty } = useSettings();
  const { playSound } = useSoundEffects();
  const { push, clear } = useQueuedSounds(playSound, progress);

  const actions = useCharacterProgressActions({
    setProgress,
    difficulty,
    clear,
    push,
  });

  const value = useMemo(
    () => ({
      progress,
      ...actions,
      getXPToNextLevel: getXPToNextLevelUtil,
    }),
    [progress, actions],
  );

  return (
    <CharacterProgressContext.Provider value={value}>
      {children}
    </CharacterProgressContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCharacterProgress() {
  const ctx = useContext(CharacterProgressContext);
  if (!ctx)
    throw new Error(
      "useCharacterProgress precisa do CharacterProgressProvider",
    );
  return ctx;
}
