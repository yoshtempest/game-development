import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

import { useBattleNavbar } from "@/contexts/Battle/BattleNavbarContext";
import {
  DEFAULT_MAGE_ELEMENTS,
  MAX_MAGE_ELEMENTS,
  type MageElement,
} from "@/data/characters/mage/elements";

export type MageElementsApi = {
  /** Elementos em uso; o primeiro é o principal. Nunca vazio. */
  elements: readonly MageElement[];
  selectorOpen: boolean;
  openSelector: () => void;
  /** Troca os elementos em uso e fecha o seletor. */
  confirm: (elements: readonly MageElement[]) => void;
  closeSelector: () => void;
};

/**
 * Elementos que o mago está usando (issue #726). O seletor pausa a batalha do
 * mesmo jeito que o arsenal do Yvel: escolher não custa tempo de luta.
 */
export function useMageElements(
  battleEndedRef: RefObject<boolean>,
): MageElementsApi {
  const { openSelectorPause, closeSelectorPause } = useBattleNavbar();
  const [elements, setElements] = useState<readonly MageElement[]>(
    DEFAULT_MAGE_ELEMENTS,
  );
  const [selectorOpen, setSelectorOpen] = useState(false);
  const openRef = useRef(false);

  const openSelector = useCallback(() => {
    if (openRef.current || battleEndedRef.current) return;
    openRef.current = true;
    setSelectorOpen(true);
    openSelectorPause();
  }, [battleEndedRef, openSelectorPause]);

  const closeSelector = useCallback(() => {
    if (!openRef.current) return;
    openRef.current = false;
    setSelectorOpen(false);
    closeSelectorPause();
  }, [closeSelectorPause]);

  const confirm = useCallback(
    (next: readonly MageElement[]) => {
      if (next.length === 0) return;
      setElements(next.slice(0, MAX_MAGE_ELEMENTS));
      closeSelector();
    },
    [closeSelector],
  );

  // Sair da batalha com o seletor aberto não pode deixar a pausa presa.
  useEffect(() => {
    return () => {
      if (!openRef.current) return;
      openRef.current = false;
      closeSelectorPause();
    };
  }, [closeSelectorPause]);

  return { elements, selectorOpen, openSelector, confirm, closeSelector };
}
