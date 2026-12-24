import type { SlotIndex } from "@/services/save/slotManager";
import {
  isSlotUsed,
  ALL_SAVE_SLOTS,
  clearSlot,
  getActiveSlot,
  setActiveSlot,
  slotKeyFor,
} from "@/services/save/slotManager";
import { getPlayTimeForSlot, loadGameForSlot } from "@/services/save/saveService";
import type { CharactersProgress } from "@/data/characters/defaultProgress";
import { CHARACTER_PROGRESS_KEY } from "@/data/storageKeys";
import { storage } from "@/services/save/storageService";
import type { SaveItem } from "@/services/save/saveItem";
import { formatTime } from "@/utils/formatDuration";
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

/**
 * Começa um jogo num slot vazio. O reload é obrigatório: o app aberto ainda
 * tem o estado do slot antigo na memória e o gravaria no novo.
 */
export function startNewGame(slot: SlotIndex) {
  if (isSlotUsed(slot)) return;
  setActiveSlot(slot);
  clearSlot(slot);
  sessionStorage.setItem("saveSwitchTarget", "/firstCutscene");
  window.location.replace(import.meta.env.BASE_URL);
}

/** "Save 1 · Hall · Nv. 12 · 3h 20m", para o menu inicial. */
export function getSlotSummary(slot: SlotIndex): string {
  const save = loadGameForSlot(slot);
  const progress = storage.loadCompressed<CharactersProgress>(
    slotKeyFor(slot, CHARACTER_PROGRESS_KEY),
  );
  const level = save && progress?.[save.character as CharacterId]?.level;
  const playTime = getPlayTimeForSlot(slot);
  return [
    `Save ${slot + 1}`,
    save?.lastRoute ? getSceneLabel(save.lastRoute) : "Sem progresso",
    level ? `Nv. ${level}` : null,
    playTime > 0 ? formatTime(playTime) : null,
  ]
    .filter(Boolean)
    .join(" · ");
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
