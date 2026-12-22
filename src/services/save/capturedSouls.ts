import { CAPTURED_SOULS_KEY } from "@/data/storageKeys";
import { isNpcType, type NpcType } from "@/data/npc";
import { slotKey } from "@/services/save/slotManager";
import { loadCompressed, saveCompressed } from "@/services/save/storageService";

/** Almas capturadas pelos magos, da mais antiga para a mais recente. */
export function loadCapturedSouls(): NpcType[] {
  const saved = loadCompressed<unknown>(slotKey(CAPTURED_SOULS_KEY));
  return Array.isArray(saved) ? saved.filter(isNpcType) : [];
}

/** Guarda a alma como a mais recente, sem repetir. */
export function saveCapturedSoul(npcType: NpcType): void {
  const others = loadCapturedSouls().filter((type) => type !== npcType);
  saveCompressed(slotKey(CAPTURED_SOULS_KEY), [...others, npcType]);
}
