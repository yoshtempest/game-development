import { SFX_KEY } from "@/data/storageKeys";

/** Volume de SFX lido do localStorage, com fallback para 50. */
export function readSfxVolume(): number {
  try {
    const raw = localStorage.getItem(SFX_KEY);
    return raw !== null ? Number(raw) : 50;
  } catch {
    return 50;
  }
}
