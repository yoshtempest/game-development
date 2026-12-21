import { BabidiPortalConstants } from "@/legacy/babidiPortals/constants";
import type { BabidiPortal } from "@/legacy/babidiPortals/types";
import type { BattleManaApi } from "@/contexts/Battle/BattleManaContext";
import type { PlaySound } from "@/utils/types/audio";
import type { RefObject } from "react";

/** Custo de abertura e disponibilidade da habilidade de portais neste tick. */
export function getPortalUsage(
  battleManaRef: RefObject<BattleManaApi | null>,
  portalCount: number,
  guardUsable: boolean,
) {
  const maxMana = battleManaRef.current?.playerMaxMana ?? 0;
  const portalCost = Math.ceil(maxMana * BabidiPortalConstants.COST_RATIO);
  const hasEnergy = (battleManaRef.current?.playerMana ?? 0) >= portalCost;
  const full = portalCount >= BabidiPortalConstants.MAX_PORTALS;
  return {
    portalCost,
    full,
    usable: full || (guardUsable && hasEnergy),
  };
}

type UndoParams = {
  portalsRef: RefObject<BabidiPortal[]>;
  disarmedRef: RefObject<Set<string>>;
  battleManaRef: RefObject<BattleManaApi | null>;
  playSoundRef: RefObject<PlaySound>;
  commitPortals: (next: BabidiPortal[]) => void;
  lastPlacedIndex: (list: BabidiPortal[]) => number;
};

/** Desfaz o último portal fincado, devolvendo a mana paga e tocando o som. */
export function createUndoLastPortal({
  portalsRef,
  disarmedRef,
  battleManaRef,
  playSoundRef,
  commitPortals,
  lastPlacedIndex,
}: UndoParams): () => void {
  return function undoLast() {
    const list = portalsRef.current;
    const index = lastPlacedIndex(list);
    if (index < 0) return;

    const removed = list[index];
    if (!removed) return;

    commitPortals(list.filter((_, i) => i !== index));
    disarmedRef.current?.clear();
    if (removed.cost > 0) battleManaRef.current?.restoreMana(removed.cost);
    playSoundRef.current("closeMenu");
  };
}
