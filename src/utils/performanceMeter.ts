import { createExternalStore } from "@/utils/createExternalStore";
import { PERFORMANCE_METER_KEY } from "@/data/storageKeys";

function readMeter(): boolean {
  return localStorage.getItem(PERFORMANCE_METER_KEY) === "true";
}

/** Medidor de desempenho visível na batalha (Config → Batalha). */
export const performanceMeterStore = createExternalStore(readMeter);

export function togglePerformanceMeter() {
  localStorage.setItem(PERFORMANCE_METER_KEY, String(!readMeter()));
  performanceMeterStore.emitChange();
}
