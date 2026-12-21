import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import type {
  TitlesData,
  TitleBonusMap,
} from "@/utils/types/player/titles";
import { TITLES_KEY } from "@/data/storageKeys";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useToast } from "@/contexts/ToastContext";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import { getDefaultData, normalizeData } from "@/utils/titles/storage";
import type { ElementType } from "@/utils/types/battle/element";

import type { TitleContextType } from "./titleTypes";
import {
  computeBonusMaps,
  getEquippedBonus,
} from "./titleHelpers";
import {
  useTitleActions,
  useTitleNotifications,
} from "./useTitleActions";

const TitleContext = createContext<TitleContextType | null>(null);

export function TitleProvider({ children }: { children: ReactNode }) {
  // Progresso de títulos sobe a cada hit; sem o debounce do hook a escrita
  // comprimida rodava no mesmo cadência do combate.
  const [titlesData, setTitlesData] = useCompressedStorage<TitlesData>(
    TITLES_KEY,
    getDefaultData(),
    normalizeData,
  );

  const { playSound } = useSoundEffects();
  const { showToast } = useToast();

  useTitleNotifications(titlesData.progress, playSound, showToast);

  /**
   * Bônus agregados por condição, pré-calculados quando o progresso muda.
   * Antes, cada getter percorria todos os títulos a cada chamada (em
   * batalha, por hit).
   */
  const bonusMaps = useMemo(
    () => computeBonusMaps(titlesData.progress),
    [titlesData.progress],
  );

  const getBonus = useCallback((): TitleBonusMap => {
    return getEquippedBonus(titlesData.equippedId, titlesData.progress);
  }, [titlesData.equippedId, titlesData.progress]);

  const getElementDamageBonus = useCallback(
    (npcElementTypes: readonly ElementType[]): number => {
      let totalBonus = 0;
      for (const element of npcElementTypes) {
        totalBonus += bonusMaps.byElement.get(element) ?? 0;
      }
      return 1 + totalBonus / 100;
    },
    [bonusMaps],
  );

  const getPetDropBonus = useCallback((): number => {
    return 1 + bonusMaps.petDrop / 100;
  }, [bonusMaps]);

  const getAlfaSpawnBonus = useCallback((): number => {
    return 1 + bonusMaps.alfaSpawn / 100;
  }, [bonusMaps]);

  const actions = useTitleActions(setTitlesData);

  const value = useMemo(
    () => ({
      titlesData,
      getBonus,
      getElementDamageBonus,
      getPetDropBonus,
      getAlfaSpawnBonus,
      ...actions,
    }),
    [
      titlesData,
      getBonus,
      getElementDamageBonus,
      getPetDropBonus,
      getAlfaSpawnBonus,
      actions,
    ],
  );

  return (
    <TitleContext.Provider value={value}>{children}</TitleContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTitles() {
  const ctx = useContext(TitleContext);
  if (!ctx) throw new Error("useTitles precisa do TitleProvider");
  return ctx;
}
