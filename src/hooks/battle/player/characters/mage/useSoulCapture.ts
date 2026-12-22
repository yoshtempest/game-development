import { useCallback, useEffect, useState } from "react";

import { CAPTURABLE_CLASSES } from "@/data/characters/mage/constants";
import { getNpcPhaseCount, isNpcType, type NpcType } from "@/data/npc";
import {
  loadCapturedSouls,
  saveCapturedSoul,
} from "@/services/save/capturedSouls";

type Props = {
  npcType: string;
  npcClass: NPCClass;
  npcHP: number;
  npcPhase: number;
  enabled: boolean;
};

export type SoulCapture = {
  marked: boolean;
  mark: () => void;
  /** Por que não dá para marcar agora. */
  markBlock?: string;
  /** Monstro que a Necromancia invoca. */
  soul: NpcType | undefined;
  /** Já invocou nesta batalha (só uma vez). */
  used: boolean;
  spend: () => void;
};

/**
 * Almas do mago Darkus (issue #728): marca o inimigo principal e, quando ele
 * cai na última fase, a alma fica guardada no save para a Necromancia.
 */
export function useSoulCapture({
  npcType,
  npcClass,
  npcHP,
  npcPhase,
  enabled,
}: Props): SoulCapture {
  const [marked, setMarked] = useState(false);
  const [used, setUsed] = useState(false);
  // Lida uma vez: a alma capturada nesta luta só serve da próxima em diante.
  const [soul] = useState(() => loadCapturedSouls().at(-1));

  const defeated =
    npcHP <= 0 && npcPhase >= getNpcPhaseCount(npcType, npcClass);

  useEffect(() => {
    if (!marked || !defeated || !isNpcType(npcType)) return;
    saveCapturedSoul(npcType);
  }, [defeated, marked, npcType]);

  const markBlock = !enabled
    ? "Não há alma para capturar nesta luta."
    : !CAPTURABLE_CLASSES.has(npcClass)
      ? "Só dá para capturar almas até a classe épica."
      : marked
        ? "Esta alma já está marcada."
        : undefined;

  return {
    marked,
    mark: useCallback(() => setMarked(true), []),
    markBlock,
    soul,
    used,
    spend: useCallback(() => setUsed(true), []),
  };
}
