import type { SlotIndex } from "@/services/save/slotManager";
import { isSlotUsed, ALL_SAVE_SLOTS, getActiveSlot } from "@/services/save/slotManager";
import { loadGameForSlot } from "@/services/save/saveService";
import type { SaveItem } from "@/services/save/saveItem";
import { getSceneLabel } from "@/utils/sceneImages";

/**
 * Route to resume after activating `slot`, mirroring the guards from
 * Home's continue flow. Returns null when the slot has no valid scene to
 * resume into (the boot flow falls back to /home).
 */
export function resumeRouteForSlot(slot: SlotIndex): string | null {
  const lastRoute = loadGameForSlot(slot)?.lastRoute;
  if (
    !lastRoute ||
    lastRoute === "/home" ||
    lastRoute === "/combatTutorial" ||
    lastRoute.startsWith("/replay") ||
    lastRoute.includes("battle")
  ) {
    return null;
  }
  return lastRoute;
}

/** Monta a lista de slots exibida na aba "saves". */
export function buildSaveItems(activeSlot: SlotIndex): SaveItem[] {
  const list: SaveItem[] = [];
  for (const slot of ALL_SAVE_SLOTS) {
    if (isSlotUsed(slot)) {
      const save = loadGameForSlot(slot);
      const sceneLabel = save?.lastRoute ? getSceneLabel(save.lastRoute) : "Sem progresso";
      const isActive = slot === activeSlot;
      list.push({
        key: `slot-${slot}`,
        label: `Save ${slot + 1}: ${sceneLabel}${isActive ? " (Ativo)" : ""}`,
        slot,
      });
    } else {
      list.push({ key: `slot-${slot}`, label: `Save ${slot + 1}: Vazio`, slot });
    }
  }
  return list;
}

export function getActiveSlotIndex(): SlotIndex {
  return getActiveSlot();
}
