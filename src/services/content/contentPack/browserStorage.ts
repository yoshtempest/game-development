import type { ContentStorageEstimate } from "./types";

/** Quanto a origem inteira ocupa; `null` se o browser não expõe a API. */
export async function estimateStorage(): Promise<ContentStorageEstimate | null> {
  if (typeof navigator === "undefined" || !navigator.storage?.estimate) {
    return null;
  }
  const { usage = 0, quota = 0 } = await navigator.storage.estimate();
  return { usage, quota };
}

/** Pede persistência antes do primeiro download. */
export async function requestPersistentStorage(): Promise<void> {
  if (typeof navigator === "undefined" || !navigator.storage?.persist) return;
  try {
    await navigator.storage.persist();
  } catch {
    return;
  }
}
