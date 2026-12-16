import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import type {
  TitlesData,
  TitleBonusMap,
} from "@/utils/types/player/titles";
import { TITLES, TITLE_IDS, type TitleId } from "@/data/titles";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useToast } from "@/contexts/ToastContext";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import { getDefaultData, normalizeData } from "@/utils/titles/storage";
import { TITLES_KEY } from "@/data/storageKeys";
import type { ElementType } from "@/utils/types/battle/element";

import type { TitleContextType } from "./titleTypes";
import {
  applyDefeat,
  applyKillIncrement,
  computeBonusMaps,
  getEquippedBonus,
  incrementTitles,
} from "./titleHelpers";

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
  const prevProgressRef = useRef(titlesData.progress);

  /**
   * Dif do progresso renderizado: é o único lugar que enxerga a transição
   * nível anterior → nível novo (unlock em level 1, upgrade em level > 1).
   * Dispara som e toast uma vez por tick, mesmo com vários títulos subindo.
   */
  useEffect(() => {
    const prev = prevProgressRef.current;
    const curr = titlesData.progress;
    let leveledUp = false;
    for (const id of TITLE_IDS) {
      const prevLevel = prev[id]?.level ?? 0;
      const currLevel = curr[id]?.level ?? 0;
      if (currLevel <= prevLevel) continue;

      const def = TITLES[id];
      showToast({
        icon: def.icon,
        text:
          currLevel === 1
            ? `Título ${def.name} desbloqueado!`
            : `Título ${def.name} evoluiu para Nv.${currLevel}!`,
      });
      leveledUp = true;
    }
    if (leveledUp) playSound("unlockedTitle");
    prevProgressRef.current = curr;
  }, [titlesData.progress, playSound, showToast]);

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

  const incrementKillCounter = useCallback(
    (npcType: string, npcClass: string) => {
      setTitlesData((prev) => applyKillIncrement(prev, npcType, npcClass));
    },
    [setTitlesData],
  );

  const handleDefeat = useCallback(() => {
    setTitlesData((prev) => applyDefeat(prev));
  }, [setTitlesData]);

  const incrementBlockCounter = useCallback(() => {
    setTitlesData((prev) => incrementTitles(prev, "blockCount", 1));
  }, [setTitlesData]);

  const incrementDamageTaken = useCallback(
    (amount: number) => {
      setTitlesData((prev) => incrementTitles(prev, "damageTaken", amount));
    },
    [setTitlesData],
  );

  const incrementDamageDealt = useCallback(
    (amount: number) => {
      setTitlesData((prev) => incrementTitles(prev, "damageDealt", amount));
    },
    [setTitlesData],
  );

  const incrementDodgeCounter = useCallback(() => {
    setTitlesData((prev) => incrementTitles(prev, "dodgeCount", 1));
  }, [setTitlesData]);

  const incrementPetDropCounter = useCallback(() => {
    setTitlesData((prev) => incrementTitles(prev, "petDrop", 1));
  }, [setTitlesData]);

  const incrementAlfaKillCounter = useCallback(() => {
    setTitlesData((prev) => incrementTitles(prev, "killAlfa", 1));
  }, [setTitlesData]);

  const equipTitle = useCallback(
    (id: TitleId) => {
      setTitlesData((prev) => {
        if ((prev.progress[id]?.level ?? 0) === 0) return prev;
        return { ...prev, equippedId: prev.equippedId === id ? null : id };
      });
    },
    [setTitlesData],
  );

  const unequipTitle = useCallback(() => {
    setTitlesData((prev) => ({ ...prev, equippedId: null }));
  }, [setTitlesData]);

  const value = useMemo(
    () => ({
      titlesData,
      getBonus,
      getElementDamageBonus,
      getPetDropBonus,
      getAlfaSpawnBonus,
      incrementKillCounter,
      incrementBlockCounter,
      incrementDamageTaken,
      incrementDamageDealt,
      incrementDodgeCounter,
      incrementPetDropCounter,
      incrementAlfaKillCounter,
      handleDefeat,
      equipTitle,
      unequipTitle,
    }),
    [
      titlesData,
      getBonus,
      getElementDamageBonus,
      getPetDropBonus,
      getAlfaSpawnBonus,
      incrementKillCounter,
      incrementBlockCounter,
      incrementDamageTaken,
      incrementDamageDealt,
      incrementDodgeCounter,
      incrementPetDropCounter,
      incrementAlfaKillCounter,
      handleDefeat,
      equipTitle,
      unequipTitle,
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
